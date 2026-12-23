/* CTTSHOP – Trang Tài khoản & Đơn hàng của tôi (kết nối Backend Express + JWT + PostgreSQL) */
import {
  getToken,
  getMe,
  updateMe,
  changePassword,
  updateSecurityPrefs,
  addAddress,
  setDefaultAddress,
  deleteAddress,
  removeWishlist,
  logout
} from '../../Service/UserService.js';
import {
  getMyOrders,
  cancelMyOrder,
  addShipperComment,
  deleteShipperComment
} from '../../Service/OrderService.js';

(function () {
  'use strict';

  const SHIPPER_CATEGORY_LABELS = {
    update: 'Cập nhật giao hàng',
    delay: 'Trễ hẹn / Đổi lịch',
    unreachable: 'Không liên lạc được khách',
    issue: 'Sự cố hàng hóa / Địa chỉ',
    completed: 'Báo cáo hoàn tất'
  };

  const SECTION_LABELS = {
    orders: 'Tài khoản & Đơn hàng',
    profile: 'Thông tin cá nhân',
    addresses: 'Sổ địa chỉ',
    wishlist: 'Sản phẩm yêu thích',
    security: 'Bảo mật & đăng nhập'
  };

  const STATUS_META = {
    shipping: { label: 'Đang giao', className: 'order-status--shipping', step: 3 },
    in_transit: { label: 'Đang giao', className: 'order-status--shipping', step: 3 },
    delivered: { label: 'Đã giao', className: 'order-status--delivered', step: 4 },
    processing: { label: 'Đang xử lý', className: 'order-status--processing', step: 2 },
    pending: { label: 'Đang xử lý', className: 'order-status--processing', step: 2 },
    cancelled: { label: 'Đã hủy', className: 'order-status--cancelled', step: 0 }
  };

  const state = {
    activeSection: 'orders',
    statusFilter: 'all',
    orders: [],
    profile: null,
    addresses: [],
    wishlist: [],
    security: { twoFactor: true, orderAlerts: true, promoEmails: false },
    shipperIdentity: { shipperName: '', shipperCode: '' }
  };

  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function money(n) {
    return `${(Number(n) || 0).toLocaleString('vi-VN')}₫`;
  }

  function slug(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/"/g, '')
      .replace(/\+/g, ' plus')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function detailUrl(item) {
    return `./productdetail.html?id=${encodeURIComponent(item.slug || slug(item.name))}`;
  }

  function formatDateTimeVi(iso) {
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      return `${dd}/${mm}/${d.getFullYear()} · ${hh}:${mi}`;
    } catch {
      return '';
    }
  }

  function getInitials(fullName) {
    const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'CT';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  function showToast(msg) {
    const el = $('accountToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function updateHeaderCartBadge() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const totalQty = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    document.querySelectorAll('#cartCount, .cart-count').forEach((el) => {
      el.textContent = totalQty;
    });
  }

  function addItemsToCart(items) {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    items.forEach((prod) => {
      const existing = cart.find((c) =>
        prod.variantId ? c.variantId === prod.variantId : c.name === prod.name
      );
      const addQty = Number(prod.qty) || 1;
      if (existing) {
        existing.qty = (Number(existing.qty) || 1) + addQty;
      } else {
        cart.push({
          productId: prod.productId || null,
          variantId: prod.variantId || null,
          slug: prod.slug || slug(prod.name),
          name: prod.name,
          colorName: prod.colorName || '',
          variantLabel: prod.variantLabel || '',
          spec: prod.spec || '',
          price: Number(prod.price) || 0,
          oldPrice: prod.oldPrice || null,
          img: prod.img || '',
          stock: prod.stock || 5,
          qty: addQty,
          source: prod.source || 'account'
        });
      }
    });
    localStorage.setItem('cart', JSON.stringify(cart));
    updateHeaderCartBadge();
  }

  function renderLoginRequired() {
    const layout = document.querySelector('.account-layout');
    if (!layout) return;
    layout.innerHTML = `
      <div class="account-empty" style="grid-column:1/-1;width:100%;max-width:560px;margin:24px auto;">
        <i data-lucide="lock"></i>
        <h3>Vui lòng đăng nhập để xem tài khoản &amp; đơn hàng</h3>
        <p>Đăng nhập để quản lý đơn hàng, sổ địa chỉ, danh sách yêu thích và bảo mật tài khoản CTTSHOP.</p>
        <a href="./Login.html?redirect=/Frontend/Pages/my-account.html" class="account-btn-primary">Đăng nhập ngay</a>
      </div>`;
    refreshIcons();
  }

  function renderSidebarProfile() {
    if (!state.profile) return;
    if ($('sidebarAvatar')) $('sidebarAvatar').textContent = getInitials(state.profile.fullName);
    if ($('sidebarName')) $('sidebarName').textContent = state.profile.fullName;
    if ($('sidebarEmail')) $('sidebarEmail').textContent = state.profile.email;
  }

  function orderProductHtml(item) {
    const qty = Number(item.qty) || 1;
    const url = detailUrl(item);
    return (
      '<div class="purchased-product">' +
      `  <a href="${url}" class="product-thumb">` +
      `    <img src="${esc(item.img)}" alt="${esc(item.name)}" loading="lazy" />` +
      '  </a>' +
      '  <div class="purchase-info">' +
      `    <a href="${url}" class="purchase-info__name">${esc(item.name)}</a>` +
      `    <span class="purchase-info__meta">${esc(item.spec || 'Chính hãng CTTSHOP')}</span>` +
      `    <span class="purchase-info__meta">Số lượng: ${qty} · ${money(item.price)}</span>` +
      '  </div>' +
      '</div>'
    );
  }

  function orderCardHtml(order) {
    const meta = STATUS_META[order.status] || STATUS_META.processing;
    const totalQty = (order.items || []).reduce((s, it) => s + (Number(it.qty) || 1), 0);
    const gridClass = (order.items || []).length === 1 ? 'ordered-products ordered-products--single' : 'ordered-products';
    const primaryBtnText = order.status === 'shipping' || order.status === 'processing' ? 'Theo dõi' : 'Chi tiết';
    const secondaryLinkText = order.status === 'delivered' ? 'Mua lại' : 'Xem chi tiết';
    const secondaryAction = order.status === 'delivered' ? 'reorder' : 'detail';
    const shipperNotes = order.shipperComments || [];
    const hasUrgentNote = shipperNotes.some((c) => c.priority === 'urgent' && c.adminStatus !== 'acknowledged');
    const shipperPillLabel = shipperNotes.length > 0 ? `${shipperNotes.length} ghi chú Shipper` : 'Ghi chú Shipper';

    return (
      `<article class="order-card" data-order-code="${esc(order.code)}">` +
      '  <div class="order-meta">' +
      '    <div class="order-number">' +
      `      <span class="order-number__code">Đơn hàng ${esc(order.code)}</span>` +
      `      <span class="order-number__date">Đặt ngày ${esc(order.dateLabel)} · ${totalQty} sản phẩm</span>` +
      '    </div>' +
      '    <div class="order-total">' +
      '      <span class="order-total__label">Tổng thanh toán</span>' +
      `      <span class="order-total__value">${money(order.total)}</span>` +
      '    </div>' +
      `    <span class="order-status ${meta.className}">${esc(meta.label)}</span>` +
      '  </div>' +
      '  <div class="account-divider"></div>' +
      `  <div class="${gridClass}">` +
      (order.items || []).map(orderProductHtml).join('') +
      '  </div>' +
      '  <div class="order-footer">' +
      `    <p class="order-footer__note">${esc(order.statusNote || meta.label)}</p>` +
      `    <button type="button" class="order-shipper-pill${hasUrgentNote ? ' order-shipper-pill--urgent' : ''}" data-order-action="shipper-notes" data-code="${esc(order.code)}" title="Xem và gửi ghi chú từ Shipper tới Admin">` +
      '      <i data-lucide="truck"></i>' +
      `      <span>${shipperPillLabel}</span>` +
      '    </button>' +
      `    <button type="button" class="order-footer__link" data-order-action="${secondaryAction}" data-code="${esc(order.code)}">${secondaryLinkText}</button>` +
      `    <button type="button" class="account-action-btn" data-order-action="detail" data-code="${esc(order.code)}">` +
      '      <i data-lucide="arrow-right"></i>' +
      `      <span>${primaryBtnText}</span>` +
      '    </button>' +
      '  </div>' +
      '</article>'
    );
  }

  function renderOrders() {
    const container = $('ordersList');
    if (!container) return;

    const filtered = state.orders.filter((order) => {
      if (state.statusFilter === 'all') return true;
      return order.status === state.statusFilter;
    });

    if (filtered.length === 0) {
      container.innerHTML =
        '<div class="account-empty">' +
        '  <i data-lucide="package-open"></i>' +
        '  <h3>Chưa có đơn hàng nào ở trạng thái này</h3>' +
        '  <p>Bạn có thể chuyển bộ lọc sang "Tất cả" hoặc khám phá thêm các sản phẩm công nghệ mới nhất tại CTTSHOP.</p>' +
        '  <a href="./laptop.html" class="account-btn-primary">Khám phá sản phẩm</a>' +
        '</div>';
    } else {
      container.innerHTML = filtered.map(orderCardHtml).join('');
    }
    refreshIcons();
  }

  function shipperCommentItemHtml(comment) {
    const catLabel = SHIPPER_CATEGORY_LABELS[comment.category] || 'Cập nhật giao hàng';
    const isUrgent = comment.priority === 'urgent';
    const isAck = comment.adminStatus === 'acknowledged';
    const adminBadgeClass = isAck ? 'shipper-tag--acknowledged' : 'shipper-tag--pending';
    const adminBadgeText = isAck ? 'Admin đã tiếp nhận' : 'Chờ Admin xem';
    const timeLabel = formatDateTimeVi(comment.createdAt) || 'Vừa xong';

    return (
      `<article class="shipper-comment${isUrgent ? ' shipper-comment--urgent' : ''}">` +
      '  <div class="shipper-comment__top">' +
      '    <div class="shipper-comment__author">' +
      `      <span class="shipper-comment__avatar" aria-hidden="true">${esc(getInitials(comment.shipperName))}</span>` +
      `      <span class="shipper-comment__name">${esc(comment.shipperName)}` +
      (comment.shipperCode ? ` <span class="shipper-comment__code">(${esc(comment.shipperCode)})</span>` : '') +
      '      </span>' +
      '    </div>' +
      '    <div class="shipper-comment__badges">' +
      `      <span class="shipper-tag shipper-tag--category">${esc(catLabel)}</span>` +
      (isUrgent ? '<span class="shipper-tag shipper-tag--urgent">Khẩn cấp</span>' : '') +
      `      <span class="shipper-tag ${adminBadgeClass}">${adminBadgeText}</span>` +
      '    </div>' +
      '  </div>' +
      `  <p class="shipper-comment__message">${esc(comment.message)}</p>` +
      '  <div class="shipper-comment__foot">' +
      `    <span>Gửi tới Admin · ${esc(timeLabel)}</span>` +
      `    <button type="button" class="shipper-comment__delete" data-shipper-delete="${esc(comment.id)}" data-order-code="${esc(comment.orderCode)}">Xóa</button>` +
      '  </div>' +
      '</article>'
    );
  }

  function renderShipperCommentsList(order) {
    const comments = order.shipperComments || [];
    const listEl = $('shipperCommentsList');
    const countEl = $('shipperNotesCount');
    if (countEl) countEl.textContent = `${comments.length} ghi chú`;
    if (!listEl) return;
    listEl.innerHTML =
      comments.length === 0
        ? '<div class="shipper-notes__empty">Chưa có ghi chú nào từ shipper gửi đến Admin cho đơn hàng này.</div>'
        : comments.map(shipperCommentItemHtml).join('');
  }

  function shipperNotesSectionHtml(order) {
    const comments = order.shipperComments || [];
    const identity = state.shipperIdentity;
    const listHtml =
      comments.length === 0
        ? '<div class="shipper-notes__empty">Chưa có ghi chú nào từ shipper gửi đến Admin cho đơn hàng này.</div>'
        : comments.map(shipperCommentItemHtml).join('');

    return (
      '<section class="shipper-notes" id="shipperNotesSection" aria-label="Ghi chú từ Shipper gửi Admin">' +
      '  <div class="shipper-notes__head">' +
      '    <div>' +
      '      <h4 class="shipper-notes__title"><i data-lucide="truck"></i><span>Ghi chú Shipper gửi Admin</span></h4>' +
      `      <p class="shipper-notes__sub">Báo cáo tiến độ giao nhận hoặc sự cố phát sinh của đơn ${esc(order.code)} trực tiếp cho quản trị viên.</p>` +
      '    </div>' +
      `    <span class="shipper-notes__count" id="shipperNotesCount">${comments.length} ghi chú</span>` +
      '  </div>' +
      `  <div class="shipper-notes__list" id="shipperCommentsList">${listHtml}</div>` +
      `  <form class="shipper-note-form" id="shipperNoteForm" data-order-id="${order.id}" data-order-code="${esc(order.code)}" novalidate>` +
      '    <span class="shipper-note-form__heading">Gửi báo cáo / ghi chú mới đến Admin</span>' +
      '    <div class="form-grid-2">' +
      '      <div class="form-field"><label for="shipperNameInput">Tên shipper</label>' +
      `        <input type="text" id="shipperNameInput" value="${esc(identity.shipperName || '')}" placeholder="Ví dụ: Trần Quốc Huy" required /></div>` +
      '      <div class="form-field"><label for="shipperCodeInput">Mã shipper</label>' +
      `        <input type="text" id="shipperCodeInput" value="${esc(identity.shipperCode || '')}" placeholder="Ví dụ: SHP-042" /></div>` +
      '      <div class="form-field"><label for="shipperCategorySelect">Phân loại báo cáo</label>' +
      '        <select id="shipperCategorySelect">' +
      '          <option value="update">Cập nhật giao hàng</option><option value="delay">Trễ hẹn / Đổi lịch</option>' +
      '          <option value="unreachable">Không liên lạc được khách</option><option value="issue">Sự cố hàng hóa / Địa chỉ</option>' +
      '          <option value="completed">Báo cáo hoàn tất</option></select></div>' +
      '      <div class="form-field"><label for="shipperPrioritySelect">Mức độ ưu tiên</label>' +
      '        <select id="shipperPrioritySelect"><option value="normal">Bình thường</option><option value="urgent">Khẩn cấp (Cần Admin xử lý ngay)</option></select></div>' +
      '    </div>' +
      '    <div class="form-field"><label for="shipperMessageInput">Nội dung gửi Admin</label>' +
      '      <textarea id="shipperMessageInput" maxlength="500" placeholder="Nhập tình trạng giao hàng, lý do hẹn lại hoặc vấn đề cần Admin hỗ trợ..." required></textarea></div>' +
      '    <div class="shipper-note-form__bottom">' +
      '      <span class="shipper-note-form__hint" id="shipperCharCount">0 / 500 ký tự · Lưu trực tiếp vào PostgreSQL</span>' +
      '      <button type="submit" class="account-btn-primary"><i data-lucide="send"></i><span>Gửi đến Admin</span></button>' +
      '    </div>' +
      '  </form>' +
      '</section>'
    );
  }

  function openOrderModal(code, focusShipperNotes) {
    const order = state.orders.find((o) => o.code === code);
    if (!order) return;

    const meta = STATUS_META[order.status] || STATUS_META.processing;
    const modal = $('orderModal');
    if ($('orderModalTitle')) $('orderModalTitle').textContent = `Đơn hàng ${order.code}`;
    if ($('orderModalSubtitle')) {
      $('orderModalSubtitle').textContent = `Đặt ngày ${order.dateLabel} · Mã vận đơn: ${order.trackingCode || 'Đang cập nhật'}`;
    }

    const stepNames = ['Đã đặt hàng', 'Đã xác nhận', 'Đang vận chuyển', 'Đã giao hàng'];
    let trackerHtml = '';
    if (order.status === 'cancelled') {
      trackerHtml =
        '<div class="account-empty" style="padding:18px;border-style:solid;background:#FEF2F2;border-color:#FECACA;color:#991B1B;">' +
        '  <strong style="font-size:13px;">Đơn hàng này đã bị hủy</strong>' +
        '  <span style="font-size:12px;">Bạn vẫn có thể bấm "Mua lại đơn này" để thêm nhanh sản phẩm vào giỏ hàng.</span>' +
        '</div>';
    } else {
      trackerHtml =
        '<div class="tracking-steps">' +
        stepNames
          .map((label, idx) => {
            const stepIndex = idx + 1;
            const cls = stepIndex < meta.step ? 'done' : stepIndex === meta.step ? 'current' : '';
            const dotContent = stepIndex <= meta.step ? '<i data-lucide="check"></i>' : String(stepIndex);
            return `<div class="tracking-step ${cls}"><span class="tracking-step__dot">${dotContent}</span><span class="tracking-step__label">${label}</span></div>`;
          })
          .join('') +
        '</div>';
    }

    const canCancel = order.status === 'processing' || order.status === 'shipping';

    $('orderModalBody').innerHTML =
      trackerHtml +
      '<div class="modal-info-grid">' +
      `  <div class="modal-info-item"><span>Người nhận</span><strong>${esc(order.recipient)} · ${esc(order.phone)}</strong></div>` +
      `  <div class="modal-info-item"><span>Trạng thái</span><strong>${esc(meta.label)}</strong></div>` +
      `  <div class="modal-info-item"><span>Địa chỉ giao hàng</span><strong>${esc(order.address || 'Chưa cập nhật')}</strong></div>` +
      `  <div class="modal-info-item"><span>Thanh toán &amp; Vận chuyển</span><strong>${esc(order.paymentLabel)} (${order.paymentStatus === 'paid' ? 'Đã thanh toán' : order.paymentStatus === 'refunded' ? 'Đã hoàn tiền' : 'Chờ thanh toán'}) · ${esc(order.deliveryLabel)}</strong></div>` +
      '</div>' +
      `<div class="modal-items">${(order.items || []).map(orderProductHtml).join('')}</div>` +
      '<div class="modal-summary">' +
      `  <div class="modal-summary__row"><span>Tạm tính</span><span>${money(order.subtotal)}</span></div>` +
      `  <div class="modal-summary__row"><span>Phí vận chuyển</span><span>${order.shippingFee > 0 ? money(order.shippingFee) : 'Miễn phí'}</span></div>` +
      `  <div class="modal-summary__row modal-summary__row--total"><span>Tổng thanh toán</span><span>${money(order.total)}</span></div>` +
      '</div>' +
      shipperNotesSectionHtml(order) +
      '<div class="account-modal__footer">' +
      (canCancel
        ? `<button type="button" class="account-action-btn account-action-btn--danger" data-modal-cancel="${order.id}">Hủy đơn hàng</button>`
        : '') +
      `  <button type="button" class="account-btn-primary" data-modal-reorder="${esc(order.code)}">` +
      '    <i data-lucide="shopping-bag"></i><span>Mua lại đơn này</span>' +
      '  </button>' +
      '</div>';

    modal.hidden = false;
    refreshIcons();

    if (focusShipperNotes) {
      $('shipperNotesSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => $('shipperMessageInput')?.focus(), 180);
    }
  }

  function closeOrderModal() {
    if ($('orderModal')) $('orderModal').hidden = true;
  }

  function renderProfile() {
    if (!state.profile) return;
    const statsEl = $('accountStats');
    if (statsEl) {
      const shippingCount = state.orders.filter(
        (o) => o.status === 'shipping' || o.status === 'processing'
      ).length;
      statsEl.innerHTML =
        `<div class="stat-card"><span class="stat-card__label">Tổng đơn hàng</span><strong class="stat-card__value">${state.orders.length}</strong></div>` +
        `<div class="stat-card"><span class="stat-card__label">Đang vận chuyển / xử lý</span><strong class="stat-card__value">${shippingCount}</strong></div>` +
        `<div class="stat-card"><span class="stat-card__label">Sản phẩm yêu thích</span><strong class="stat-card__value">${state.wishlist.length}</strong></div>`;
    }

    if ($('profileName')) $('profileName').value = state.profile.fullName || '';
    if ($('profileEmail')) $('profileEmail').value = state.profile.email || '';
    if ($('profilePhone')) $('profilePhone').value = state.profile.phone || '';
    if ($('profileBirthday')) $('profileBirthday').value = state.profile.birthday || '';
    if ($('profileGender')) $('profileGender').value = state.profile.gender || 'Khác';
  }

  function renderAddresses() {
    const listEl = $('addressList');
    if (!listEl) return;

    if (state.addresses.length === 0) {
      listEl.innerHTML =
        '<div class="account-empty" style="grid-column:1/-1;">' +
        '  <i data-lucide="map-pin"></i>' +
        '  <h3>Chưa có địa chỉ giao hàng nào</h3>' +
        '  <p>Thêm địa chỉ nhận hàng để thanh toán nhanh chóng hơn trong các đơn tiếp theo.</p>' +
        '</div>';
      refreshIcons();
      return;
    }

    listEl.innerHTML = state.addresses
      .map(
        (addr) =>
          `<article class="address-card${addr.isDefault ? ' address-card--default' : ''}">` +
          '  <div class="address-card__top">' +
          `    <span class="address-card__label"><i data-lucide="map-pin"></i>${esc(addr.label)}</span>` +
          (addr.isDefault ? '<span class="order-status order-status--shipping">Mặc định</span>' : '') +
          '  </div>' +
          '  <div class="address-card__body">' +
          `    <span class="address-card__recipient">${esc(addr.recipient)} · ${esc(addr.phone)}</span>` +
          `    <span>${esc(addr.address)}</span>` +
          '  </div>' +
          '  <div class="address-card__actions">' +
          (!addr.isDefault
            ? `<button type="button" class="order-footer__link" data-addr-default="${addr.id}">Đặt làm mặc định</button>`
            : '<span style="font-size:11px;color:var(--muted);">Địa chỉ nhận hàng ưu tiên</span>') +
          `<button type="button" class="order-footer__link" style="color:var(--muted);margin-left:auto;" data-addr-delete="${addr.id}">Xóa</button>` +
          '  </div>' +
          '</article>'
      )
      .join('');
    refreshIcons();
  }

  function renderWishlist() {
    const gridEl = $('wishlistGrid');
    if (!gridEl) return;

    if (state.wishlist.length === 0) {
      gridEl.innerHTML =
        '<div class="account-empty" style="grid-column:1/-1;">' +
        '  <i data-lucide="heart"></i>' +
        '  <h3>Danh sách yêu thích đang trống</h3>' +
        '  <p>Lưu lại các mẫu laptop và điện thoại bạn quan tâm để dễ dàng so sánh và mua sau.</p>' +
        '  <a href="./smartphone.html" class="account-btn-primary">Khám phá điện thoại</a>' +
        '</div>';
      refreshIcons();
      return;
    }

    gridEl.innerHTML = state.wishlist
      .map((item, idx) => {
        const url = detailUrl(item);
        return (
          '<article class="wish-card">' +
          '  <div class="wish-card__top">' +
          `    <span class="order-status order-status--shipping">${esc(item.tag || 'Yêu thích')}</span>` +
          `    <button type="button" class="wish-card__remove" data-wish-remove="${item.productId}" aria-label="Bỏ khỏi yêu thích">` +
          '      <i data-lucide="trash-2"></i>' +
          '    </button>' +
          '  </div>' +
          `  <a href="${url}" class="wish-card__img"><img src="${esc(item.img)}" alt="${esc(item.name)}" loading="lazy" /></a>` +
          `  <a href="${url}" class="wish-card__name">${esc(item.name)}</a>` +
          `  <p class="wish-card__spec">${esc(item.spec)}</p>` +
          `  <div class="wish-card__price">${money(item.price)}${item.oldPrice ? `<del>${money(item.oldPrice)}</del>` : ''}</div>` +
          `  <button type="button" class="account-btn-primary" style="width:100%;" data-wish-add="${idx}">` +
          '    <i data-lucide="shopping-bag"></i><span>Thêm vào giỏ</span>' +
          '  </button>' +
          '</article>'
        );
      })
      .join('');
    refreshIcons();
  }

  function renderSecurity() {
    document.querySelectorAll('#securitySwitches input[data-pref]').forEach((input) => {
      const key = input.getAttribute('data-pref');
      input.checked = Boolean(state.security[key]);
    });
  }

  function switchSection(section) {
    if (!SECTION_LABELS[section]) section = 'orders';
    state.activeSection = section;

    document.querySelectorAll('.account-destination').forEach((btn) => {
      const active = btn.getAttribute('data-section') === section;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    document.querySelectorAll('.account-panel').forEach((panel) => {
      panel.hidden = panel.getAttribute('data-panel') !== section;
    });

    if ($('breadcrumbSection')) $('breadcrumbSection').textContent = SECTION_LABELS[section];

    if (section === 'profile') renderProfile();
    if (section === 'addresses') renderAddresses();
    if (section === 'wishlist') renderWishlist();
    if (section === 'security') renderSecurity();
    refreshIcons();
  }

  function bindEvents() {
    document.querySelectorAll('.account-destination').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.getAttribute('data-section')));
    });

    $('orderStatusFilter')?.addEventListener('change', (e) => {
      state.statusFilter = e.target.value;
      renderOrders();
    });

    document.addEventListener('click', async (e) => {
      const orderBtn = e.target.closest('[data-order-action]');
      if (orderBtn) {
        const action = orderBtn.getAttribute('data-order-action');
        const code = orderBtn.getAttribute('data-code');
        if (action === 'detail') openOrderModal(code, false);
        else if (action === 'shipper-notes') openOrderModal(code, true);
        else if (action === 'reorder') {
          const targetOrder = state.orders.find((o) => o.code === code);
          if (targetOrder) {
            addItemsToCart(targetOrder.items || []);
            showToast(`Đã thêm sản phẩm từ đơn ${code} vào giỏ hàng.`);
          }
        }
        return;
      }

      const delShipperBtn = e.target.closest('[data-shipper-delete]');
      if (delShipperBtn) {
        const commentId = delShipperBtn.getAttribute('data-shipper-delete');
        const orderCode = delShipperBtn.getAttribute('data-order-code');
        const order = state.orders.find((o) => o.code === orderCode);
        if (!order) return;
        try {
          await deleteShipperComment(order.id, commentId);
          order.shipperComments = (order.shipperComments || []).filter((c) => String(c.id) !== String(commentId));
          renderShipperCommentsList(order);
          renderOrders();
          showToast('Đã xóa ghi chú shipper.');
        } catch (err) {
          showToast(err.message);
        }
        return;
      }

      if (e.target.closest('[data-close-modal]')) {
        closeOrderModal();
        return;
      }

      const modalReorder = e.target.closest('[data-modal-reorder]');
      if (modalReorder) {
        const rCode = modalReorder.getAttribute('data-modal-reorder');
        const rOrder = state.orders.find((o) => o.code === rCode);
        if (rOrder) {
          addItemsToCart(rOrder.items || []);
          closeOrderModal();
          showToast(`Đã thêm sản phẩm từ đơn ${rCode} vào giỏ hàng.`);
        }
        return;
      }

      const modalCancel = e.target.closest('[data-modal-cancel]');
      if (modalCancel) {
        const orderId = modalCancel.getAttribute('data-modal-cancel');
        try {
          const updated = await cancelMyOrder(orderId);
          const idx = state.orders.findIndex((o) => String(o.id) === String(orderId));
          if (idx >= 0) state.orders[idx] = updated;
          renderOrders();
          renderProfile();
          closeOrderModal();
          showToast(`Đã hủy đơn hàng ${updated.code}.`);
        } catch (err) {
          showToast(err.message);
        }
        return;
      }

      const defaultAddrBtn = e.target.closest('[data-addr-default]');
      if (defaultAddrBtn) {
        try {
          state.addresses = await setDefaultAddress(defaultAddrBtn.getAttribute('data-addr-default'));
          renderAddresses();
          showToast('Đã cập nhật địa chỉ giao hàng mặc định.');
        } catch (err) {
          showToast(err.message);
        }
        return;
      }

      const delAddrBtn = e.target.closest('[data-addr-delete]');
      if (delAddrBtn) {
        try {
          state.addresses = await deleteAddress(delAddrBtn.getAttribute('data-addr-delete'));
          renderAddresses();
          showToast('Đã xóa địa chỉ khỏi sổ địa chỉ.');
        } catch (err) {
          showToast(err.message);
        }
        return;
      }

      const wishAdd = e.target.closest('[data-wish-add]');
      if (wishAdd) {
        const wItem = state.wishlist[parseInt(wishAdd.getAttribute('data-wish-add'), 10)];
        if (wItem) {
          addItemsToCart([wItem]);
          showToast(`Đã thêm ${wItem.name} vào giỏ hàng.`);
        }
        return;
      }

      const wishRemove = e.target.closest('[data-wish-remove]');
      if (wishRemove) {
        const productId = wishRemove.getAttribute('data-wish-remove');
        try {
          state.wishlist = await removeWishlist(productId);
          renderWishlist();
          renderProfile();
          showToast('Đã bỏ khỏi danh sách yêu thích.');
        } catch (err) {
          showToast(err.message);
        }
        return;
      }

      if (e.target.closest('[data-close-signout]')) {
        if ($('signOutModal')) $('signOutModal').hidden = true;
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'shipperMessageInput') {
        const counter = $('shipperCharCount');
        if (counter) counter.textContent = `${e.target.value.length} / 500 ký tự · Lưu trực tiếp vào PostgreSQL`;
      }
    });

    document.addEventListener('submit', async (e) => {
      const form = e.target;
      if (!form || form.id !== 'shipperNoteForm') return;
      e.preventDefault();

      const orderId = form.getAttribute('data-order-id');
      const orderCode = form.getAttribute('data-order-code');
      const shipperName = ($('shipperNameInput').value || '').trim();
      const shipperCode = ($('shipperCodeInput').value || '').trim();
      const category = $('shipperCategorySelect').value || 'update';
      const priority = $('shipperPrioritySelect').value || 'normal';
      const message = ($('shipperMessageInput').value || '').trim();

      if (!shipperName) {
        showToast('Vui lòng nhập tên shipper.');
        $('shipperNameInput').focus();
        return;
      }
      if (!message) {
        showToast('Vui lòng nhập nội dung ghi chú gửi đến Admin.');
        $('shipperMessageInput').focus();
        return;
      }

      try {
        const created = await addShipperComment(orderId, {
          shipperName,
          shipperCode,
          category,
          priority,
          message
        });
        state.shipperIdentity = { shipperName, shipperCode };
        const order = state.orders.find((o) => String(o.id) === String(orderId));
        if (order) {
          order.shipperComments = [created, ...(order.shipperComments || [])];
          renderShipperCommentsList(order);
        }
        $('shipperMessageInput').value = '';
        if ($('shipperCharCount')) $('shipperCharCount').textContent = '0 / 500 ký tự · Lưu trực tiếp vào PostgreSQL';
        renderOrders();
        refreshIcons();
        showToast(`Đã gửi ghi chú từ shipper tới Admin cho đơn ${orderCode}.`);
      } catch (err) {
        showToast(err.message);
      }
    });

    $('profileForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = ($('profileName').value || '').trim();
      const email = ($('profileEmail').value || '').trim();
      if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Vui lòng nhập đầy đủ họ tên và email hợp lệ.');
        return;
      }
      try {
        const res = await updateMe({
          fullName,
          email,
          phone: ($('profilePhone').value || '').trim(),
          birthday: $('profileBirthday').value || '',
          gender: $('profileGender').value || 'Khác'
        });
        state.profile = res.user;
        renderSidebarProfile();
        showToast('Đã lưu thông tin cá nhân của bạn.');
      } catch (err) {
        showToast(err.message);
      }
    });

    const toggleAddrBtn = $('toggleAddressFormBtn');
    const cancelAddrBtn = $('cancelAddressFormBtn');
    const addressForm = $('addressForm');
    if (toggleAddrBtn && addressForm) {
      toggleAddrBtn.addEventListener('click', () => {
        addressForm.hidden = !addressForm.hidden;
        if (!addressForm.hidden && $('addrRecipient') && !$('addrRecipient').value && state.profile) {
          $('addrRecipient').value = state.profile.fullName || '';
          $('addrPhone').value = state.profile.phone || '';
        }
      });
    }
    if (cancelAddrBtn && addressForm) {
      cancelAddrBtn.addEventListener('click', () => {
        addressForm.reset();
        addressForm.hidden = true;
      });
    }
    addressForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const label = ($('addrLabel').value || '').trim();
      const recipient = ($('addrRecipient').value || '').trim();
      const phone = ($('addrPhone').value || '').trim();
      const address = ($('addrFull').value || '').trim();
      const isDefault = $('addrDefault').checked;

      if (!label || !recipient || !phone || !address) {
        showToast('Vui lòng điền đầy đủ thông tin địa chỉ giao hàng.');
        return;
      }
      try {
        const created = await addAddress({ label, recipient, phone, address, isDefault });
        if (created.isDefault) state.addresses.forEach((a) => (a.isDefault = false));
        state.addresses.unshift(created);
        addressForm.reset();
        addressForm.hidden = true;
        renderAddresses();
        showToast('Đã thêm địa chỉ giao hàng mới.');
      } catch (err) {
        showToast(err.message);
      }
    });

    $('passwordForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const cur = $('currentPassword').value;
      const next = $('newPassword').value;
      const confirm = $('confirmNewPassword').value;

      if (!cur) return showToast('Vui lòng nhập mật khẩu hiện tại.');
      if (next.length < 8) return showToast('Mật khẩu mới cần có ít nhất 8 ký tự.');
      if (next !== confirm) return showToast('Mật khẩu xác nhận chưa khớp.');

      try {
        await changePassword({ currentPassword: cur, newPassword: next });
        $('passwordForm').reset();
        showToast('Đã cập nhật mật khẩu thành công (đã mã hóa Bcrypt).');
      } catch (err) {
        showToast(err.message);
      }
    });

    $('securitySwitches')?.addEventListener('change', async (e) => {
      const input = e.target;
      if (!input || !input.matches('input[data-pref]')) return;
      const key = input.getAttribute('data-pref');
      state.security[key] = input.checked;
      try {
        await updateSecurityPrefs({ [key]: input.checked });
        showToast('Đã cập nhật tùy chọn bảo mật.');
      } catch (err) {
        showToast(err.message);
      }
    });

    $('signOutBtn')?.addEventListener('click', () => {
      if ($('signOutModal')) {
        $('signOutModal').hidden = false;
        refreshIcons();
      }
    });

    $('confirmSignOutBtn')?.addEventListener('click', () => {
      logout();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeOrderModal();
        if ($('signOutModal')) $('signOutModal').hidden = true;
      }
    });
  }

  async function init() {
    updateHeaderCartBadge();
    if (!getToken()) {
      renderLoginRequired();
      return;
    }

    try {
      const [meData, ordersData] = await Promise.all([getMe(), getMyOrders()]);
      state.profile = meData.user;
      state.addresses = meData.addresses || [];
      state.wishlist = meData.wishlist || [];
      state.security = meData.user.securityPrefs || state.security;
      state.orders = ordersData || [];

      renderSidebarProfile();
      renderOrders();
      renderProfile();
      renderAddresses();
      renderWishlist();
      renderSecurity();
      bindEvents();

      const params = new URLSearchParams(window.location.search);
      const requestedTab = params.get('tab') || window.location.hash.replace('#', '');
      if (requestedTab && SECTION_LABELS[requestedTab]) {
        switchSection(requestedTab);
      }
      refreshIcons();
    } catch (err) {
      if (err.status === 401) {
        renderLoginRequired();
      } else {
        showToast(err.message);
      }
    }
  }

  init();
})();
