/* CTTSHOP Admin - Orders Management (Connected to PostgreSQL via /api/orders) */
import {
  listAdminOrders,
  bulkUpdateOrderStatus,
  bulkDeleteOrders,
  acknowledgeOrderNote
} from '../../Service/OrderService.js';
import { getStoredUser, getToken } from '../../Service/UserService.js';

(() => {
  'use strict';

  const PAGE_SIZE = 7;

  const ORDER_STATUS_META = {
    pending: { label: 'Chờ duyệt', badgeClass: 'info' },
    in_transit: { label: 'Đang trung chuyển', badgeClass: 'transit' },
    delivered: { label: 'Đã giao', badgeClass: 'success' },
    cancelled: { label: 'Đã hủy', badgeClass: 'danger' }
  };

  const PAYMENT_STATUS_META = {
    paid: { label: 'Đã thanh toán', badgeClass: 'success' },
    pending: { label: 'Chờ thanh toán', badgeClass: 'warning' },
    refunded: { label: 'Đã hoàn tiền', badgeClass: 'neutral' }
  };

  let orders = [];
  let activeTab = 'all';
  let searchQuery = '';
  let dateMonth = 'all';
  let exactDate = '';
  let paymentMethod = 'all';
  let currentPage = 1;
  let focusedOrderId = null;
  const checkedOrderIds = new Set();
  let detailModalOrderId = null;
  let pendingDeleteIds = [];

  const $ = (id) => document.getElementById(id);
  const money = (amount) => `${(Number(amount) || 0).toLocaleString('vi-VN')}₫`;

  const esc = (str) =>
    String(str == null ? '' : str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

  const calcOrderSubtotal = (order) =>
    (order.items || []).reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);

  const calcOrderTotal = (order) => Number(order.total) || calcOrderSubtotal(order) + (Number(order.shippingFee) || 0);

  const calcOrderQty = (order) =>
    (order.items || []).reduce((sum, item) => sum + (Number(item.qty) || 1), 0);

  const NOTE_CATEGORY_LABELS = {
    update: 'Thay đổi thông tin',
    delay: 'Hẹn lại giờ giao',
    unreachable: 'Cập nhật liên hệ',
    issue: 'Vấn đề đơn hàng / Địa chỉ',
    completed: 'Phản hồi sau nhận hàng'
  };

  function formatDateTimeVi(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  }

  function formatDateVi(isoDate) {
    if (!isoDate) return '—';
    const parts = String(isoDate).slice(0, 10).split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function showToast(message) {
    const container = $('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 2800);
  }

  function checkAdminAccess() {
    const token = getToken();
    const user = getStoredUser();
    if (!token || !user || user.role !== 'admin') {
      window.location.href = `/Frontend/Pages/Login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
      return false;
    }
    const nameEl = document.querySelector('.admin-user-name');
    if (nameEl) nameEl.textContent = user.fullName || 'Quản trị viên';
    return true;
  }

  async function loadOrders() {
    const tbody = $('ordersTableBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:30px;color:var(--text-muted);">Đang tải đơn hàng từ PostgreSQL...</td></tr>';
    }
    try {
      const res = await listAdminOrders();
      orders = res.items || [];
      if (!orders.some((o) => o.code === focusedOrderId)) {
        const firstPending = orders.find((o) => o.orderStatus === 'pending' || o.orderStatus === 'in_transit');
        focusedOrderId = firstPending ? firstPending.code : orders[0]?.code || null;
      }
      renderMetricsAndTabs();
      renderTable();
    } catch (err) {
      showToast(err.message || 'Không thể tải danh sách đơn hàng.');
    }
  }

  function getFilteredOrders() {
    return orders.filter((order) => {
      if (activeTab !== 'all' && order.orderStatus !== activeTab) return false;
      if (dateMonth !== 'all' && !String(order.date).startsWith(dateMonth)) return false;
      if (exactDate && String(order.date).slice(0, 10) !== exactDate) return false;
      if (paymentMethod !== 'all' && !String(order.paymentMethod).startsWith(paymentMethod)) return false;

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const productNames = (order.items || []).map((it) => it.name).join(' ');
        const haystack = `${order.code} ${productNames} ${order.customerName} ${order.email} ${order.phone}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function hasActiveFilters() {
    return Boolean(searchQuery || dateMonth !== 'all' || exactDate || paymentMethod !== 'all');
  }

  function renderMetricsAndTabs() {
    const counts = {
      all: orders.length,
      pending: orders.filter((o) => o.orderStatus === 'pending').length,
      in_transit: orders.filter((o) => o.orderStatus === 'in_transit').length,
      delivered: orders.filter((o) => o.orderStatus === 'delivered').length,
      cancelled: orders.filter((o) => o.orderStatus === 'cancelled').length
    };

    $('metricTotal').textContent = counts.all;
    $('metricPending').textContent = counts.pending;
    $('metricTransit').textContent = counts.in_transit;
    $('metricDelivered').textContent = counts.delivered;

    $('metricPendingSub').textContent =
      counts.pending > 0 ? `${counts.pending} đơn sẵn sàng đóng gói` : 'Đã xử lý hết đơn chờ duyệt';

    $('tabCountAll').textContent = counts.all;
    $('tabCountPending').textContent = counts.pending;
    $('tabCountTransit').textContent = counts.in_transit;
    $('tabCountDelivered').textContent = counts.delivered;
    $('tabCountCancelled').textContent = counts.cancelled;

    document.querySelectorAll('#orderTabs .tab-btn').forEach((btn) => {
      const isCurrent = btn.dataset.tab === activeTab;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
    });

    document.querySelectorAll('[data-metric-tab]').forEach((card) => {
      card.classList.toggle('is-selected-metric', card.dataset.metricTab === activeTab);
    });

    const resetBtn = $('resetFiltersBtn');
    if (resetBtn) resetBtn.hidden = !hasActiveFilters();
  }

  function renderProductsCell(items) {
    if (!items || items.length === 0) return '<span class="order-product-extra">—</span>';
    const first = items[0];
    const extraCount = items.length - 1;
    const extraHtml =
      extraCount > 0
        ? `<span class="order-product-extra">+ ${extraCount} sản phẩm khác (${items.slice(1).map((i) => esc(i.name)).join(', ')})</span>`
        : `<span class="order-product-extra">${esc(first.spec || `SL: ${first.qty}`)}${first.qty > 1 ? ` · ×${first.qty}` : ''}</span>`;

    return `
      <div class="order-products">
        <span class="order-product-main">${esc(first.name)}${first.qty > 1 && extraCount > 0 ? ` (×${first.qty})` : ''}</span>
        ${extraHtml}
      </div>`;
  }

  function renderTable() {
    const tbody = $('ordersTableBody');
    const summaryEl = $('paginationSummary');
    const selectAllEl = $('selectAllCheckbox');
    if (!tbody) return;

    const filtered = getFilteredOrders();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    if (pageItems.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align:center; padding: 38px 20px; color: var(--text-muted);">
            ${orders.length === 0 ? 'Chưa có dữ liệu đơn hàng nào trong cơ sở dữ liệu.' : 'Không tìm thấy đơn hàng phù hợp với bộ lọc hiện tại.'}
          </td>
        </tr>`;
    } else {
      tbody.innerHTML = pageItems
        .map((order) => {
          const payMeta = PAYMENT_STATUS_META[order.paymentStatus] || PAYMENT_STATUS_META.pending;
          const ordMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.pending;
          const isChecked = checkedOrderIds.has(order.code);
          const isSelected = order.code === focusedOrderId || isChecked;

          return `
            <tr class="${isSelected ? 'is-selected' : ''}" data-order-id="${esc(order.code)}">
              <td data-no-row-click>
                <input
                  type="checkbox"
                  class="checkbox-input row-checkbox"
                  data-check-id="${esc(order.code)}"
                  aria-label="Chọn đơn hàng ${esc(order.code)}"
                  ${isChecked ? 'checked' : ''}
                />
              </td>
              <td><span class="order-code">${esc(order.code)}</span></td>
              <td>${renderProductsCell(order.items)}</td>
              <td>
                <div class="customer-stack">
                  <span class="customer-name">${esc(order.customerName)}</span>
                  <span class="customer-email">${esc(order.email)}</span>
                  ${(() => {
                    const notes = order.shipperComments || [];
                    const hasPending = notes.some((n) => n.adminStatus !== 'acknowledged');
                    const totalNotes = notes.length + (order.addressNote ? 1 : 0);
                    if (totalNotes === 0) return '';
                    return `<span class="order-note-pill${hasPending ? ' order-note-pill--pending' : ''}"><i data-lucide="message-square"></i>${totalNotes} ghi chú</span>`;
                  })()}
                </div>
              </td>
              <td class="date-cell">${formatDateVi(order.date)}</td>
              <td class="amount-cell">${money(calcOrderTotal(order))}</td>
              <td>
                <div class="payment-stack">
                  <span class="status-badge ${payMeta.badgeClass}">${payMeta.label}</span>
                  <span class="payment-method-sub">${esc(order.paymentMethod)}</span>
                </div>
              </td>
              <td><span class="status-badge ${ordMeta.badgeClass}">${ordMeta.label}</span></td>
              <td data-no-row-click>
                <div class="row-actions">
                  <button class="icon-btn" type="button" title="Xem chi tiết &amp; thao tác" data-detail-id="${esc(order.code)}">
                    <i data-lucide="ellipsis"></i>
                  </button>
                  <button class="icon-btn icon-btn-delete" type="button" title="Xóa đơn hàng ${esc(order.code)}" data-delete-id="${esc(order.code)}">
                    <i data-lucide="trash-2"></i>
                  </button>
                </div>
              </td>
            </tr>`;
        })
        .join('');
    }

    if (summaryEl) {
      const from = filtered.length === 0 ? 0 : start + 1;
      const to = Math.min(start + PAGE_SIZE, filtered.length);
      summaryEl.textContent = `Hiển thị ${from}–${to} trong ${filtered.length} đơn hàng`;
    }

    if (selectAllEl) {
      const allPageChecked = pageItems.length > 0 && pageItems.every((o) => checkedOrderIds.has(o.code));
      selectAllEl.checked = allPageChecked;
      selectAllEl.indeterminate = !allPageChecked && pageItems.some((o) => checkedOrderIds.has(o.code));
    }

    renderPagination(totalPages);
    renderActionBar();
    if (window.lucide) window.lucide.createIcons();
  }

  function renderPagination(totalPages) {
    const controlsEl = $('pageControls');
    if (!controlsEl) return;

    const buttons = [];
    buttons.push(
      `<button class="page-btn" type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''} aria-label="Trang trước">‹</button>`
    );
    for (let i = 1; i <= totalPages; i++) {
      buttons.push(
        `<button class="page-btn ${i === currentPage ? 'is-active' : ''}" type="button" data-page="${i}">${i}</button>`
      );
    }
    buttons.push(
      `<button class="page-btn" type="button" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Trang sau">›</button>`
    );
    controlsEl.innerHTML = buttons.join('');
  }

  function getTargetOrders() {
    if (checkedOrderIds.size > 0) {
      return orders.filter((o) => checkedOrderIds.has(o.code));
    }
    const focused = orders.find((o) => o.code === focusedOrderId);
    return focused ? [focused] : [];
  }

  function renderActionBar() {
    const titleEl = $('selectedBarTitle');
    const metaEl = $('selectedBarMeta');
    const productsEl = $('selectedBarProducts');
    const deleteBtn = $('deleteOrdersBtn');
    const printBtn = $('printInvoiceBtn');
    const transitBtn = $('moveTransitBtn');
    const deliveredBtn = $('markDeliveredBtn');

    const targets = getTargetOrders();

    if (targets.length === 0) {
      titleEl.textContent = 'Chưa chọn đơn hàng nào';
      metaEl.textContent = 'Nhấn vào một dòng đơn hàng hoặc đánh dấu checkbox để in hóa đơn, xác nhận đã giao hoặc xóa dữ liệu.';
      productsEl.textContent = '';
      deleteBtn.disabled = true;
      deleteBtn.querySelector('span').textContent = 'Xóa đơn hàng';
      printBtn.disabled = true;
      transitBtn.hidden = true;
      deliveredBtn.disabled = true;
      return;
    }

    if (targets.length === 1) {
      const order = targets[0];
      const payMeta = PAYMENT_STATUS_META[order.paymentStatus] || PAYMENT_STATUS_META.pending;
      const ordMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.pending;
      const productList = (order.items || []).map((it) => `${it.name} (×${it.qty})`).join(' + ');

      titleEl.textContent = `Đơn đang chọn: ${order.code} · ${order.customerName}`;
      metaEl.textContent = `${calcOrderQty(order)} sản phẩm · ${payMeta.label} (${order.paymentMethod}) · ${order.deliveryMethod} · Ngày mua ${formatDateVi(order.date)} · ${ordMeta.label}`;
      productsEl.textContent = `Sản phẩm: ${productList} — Tổng: ${money(calcOrderTotal(order))}`;

      deleteBtn.disabled = false;
      deleteBtn.querySelector('span').textContent = 'Xóa đơn hàng';
      printBtn.disabled = false;
      transitBtn.hidden = order.orderStatus !== 'pending';
      deliveredBtn.disabled = order.orderStatus === 'delivered' || order.orderStatus === 'cancelled';
      deliveredBtn.querySelector('span').textContent =
        order.orderStatus === 'delivered' ? 'Đã giao hàng' : 'Xác nhận đã giao';
    } else {
      const totalSum = targets.reduce((s, o) => s + calcOrderTotal(o), 0);
      const hasPending = targets.some((o) => o.orderStatus === 'pending');
      const canDeliver = targets.some((o) => o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled');

      titleEl.textContent = `Đã chọn ${targets.length} đơn hàng`;
      metaEl.textContent = `Mã đơn: ${targets.map((o) => o.code).join(', ')}`;
      productsEl.textContent = `Tổng giá trị các đơn đã chọn: ${money(totalSum)}`;

      deleteBtn.disabled = false;
      deleteBtn.querySelector('span').textContent = `Xóa đơn hàng (${targets.length})`;
      printBtn.disabled = false;
      transitBtn.hidden = !hasPending;
      deliveredBtn.disabled = !canDeliver;
      deliveredBtn.querySelector('span').textContent = `Xác nhận đã giao (${targets.length})`;
    }
  }

  async function markOrdersStatus(targetCodes, nextStatus) {
    if (!targetCodes || targetCodes.length === 0) return;
    try {
      await bulkUpdateOrderStatus(targetCodes, nextStatus);
      const statusLabel = ORDER_STATUS_META[nextStatus]?.label || nextStatus;
      showToast(`Đã cập nhật ${targetCodes.length} đơn hàng sang trạng thái "${statusLabel}".`);
      await loadOrders();
    } catch (err) {
      showToast(err.message || 'Không thể cập nhật trạng thái đơn hàng.');
    }
  }

  function openDeleteModal(codes) {
    const validOrders = orders.filter((o) => codes.includes(o.code));
    const modal = $('deleteConfirmModal');
    if (validOrders.length === 0 || !modal) return;

    pendingDeleteIds = validOrders.map((o) => o.code);

    $('deleteModalTitle').textContent =
      validOrders.length === 1
        ? `Xóa đơn hàng ${validOrders[0].code}?`
        : `Xóa ${validOrders.length} đơn hàng đã chọn?`;

    $('deleteModalDesc').textContent =
      'Dữ liệu đơn hàng sẽ bị xóa vĩnh viễn khỏi PostgreSQL và không thể hoàn tác.';

    $('deleteModalList').innerHTML = validOrders
      .map((o) => `<div><strong>${esc(o.code)}</strong> · ${esc(o.customerName)} — ${money(calcOrderTotal(o))}</div>`)
      .join('');

    modal.classList.add('is-open');
    if (window.lucide) window.lucide.createIcons();
  }

  function closeDeleteModal() {
    $('deleteConfirmModal')?.classList.remove('is-open');
    pendingDeleteIds = [];
  }

  async function deleteOrders(codes) {
    if (!codes || codes.length === 0) return;
    try {
      await bulkDeleteOrders(codes);
      codes.forEach((c) => checkedOrderIds.delete(c));
      showToast(`Đã xóa vĩnh viễn ${codes.length} đơn hàng.`);
      await loadOrders();
    } catch (err) {
      showToast(err.message || 'Không thể xóa đơn hàng.');
    }
  }

  function openDetailModal(orderCode) {
    const order = orders.find((o) => o.code === orderCode);
    const modal = $('orderDetailModal');
    if (!order || !modal) return;

    detailModalOrderId = order.code;
    focusedOrderId = order.code;
    renderTable();

    const payMeta = PAYMENT_STATUS_META[order.paymentStatus] || PAYMENT_STATUS_META.pending;
    const ordMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.pending;

    $('detailModalTitle').textContent = `Chi tiết đơn hàng ${order.code}`;
    $('detailModalSubtitle').textContent = `Ngày mua ${formatDateVi(order.date)} · ${ordMeta.label}`;

    const rowsHtml = (order.items || [])
      .map(
        (it) => `
      <tr>
        <td><strong>${esc(it.name)}</strong><br><span style="color:var(--text-muted);font-size:11px;">${esc(it.spec || '')}</span></td>
        <td class="num">${it.qty}</td>
        <td class="num">${money(it.price)}</td>
        <td class="num"><strong>${money(it.price * it.qty)}</strong></td>
      </tr>`
      )
      .join('');

    const customerNotes = order.shipperComments || [];
    const notesHtml =
      customerNotes.length === 0
        ? '<div class="admin-notes-empty">Khách hàng chưa gửi thêm ghi chú nào cho đơn hàng này.</div>'
        : `<div class="admin-notes-list">${customerNotes
            .map((note) => {
              const catLabel = NOTE_CATEGORY_LABELS[note.category] || 'Ghi chú đơn hàng';
              const isAck = note.adminStatus === 'acknowledged';
              const isUrgent = note.priority === 'urgent';
              return `
                <article class="admin-note-card${isUrgent ? ' admin-note-card--urgent' : ''}">
                  <div class="admin-note-top">
                    <span class="admin-note-author">${esc(note.shipperName || order.customerName)}</span>
                    <div class="admin-note-badges">
                      <span class="status-badge info">${esc(catLabel)}</span>
                      ${isUrgent ? '<span class="status-badge warning">Cần gấp</span>' : ''}
                      <span class="status-badge ${isAck ? 'success' : 'warning'}">${isAck ? 'Đã tiếp nhận' : 'Chờ xử lý'}</span>
                    </div>
                  </div>
                  <p class="admin-note-message">${esc(note.message)}</p>
                  <div class="admin-note-foot">
                    <span>${esc(formatDateTimeVi(note.createdAt) || 'Vừa xong')}</span>
                    ${
                      isAck
                        ? ''
                        : `<button type="button" class="admin-note-ack-btn" data-ack-note-id="${esc(note.id)}" data-ack-order-code="${esc(order.code)}">Đánh dấu đã tiếp nhận</button>`
                    }
                  </div>
                </article>`;
            })
            .join('')}</div>`;

    $('detailModalBody').innerHTML = `
      <div class="detail-grid">
        <div class="detail-item"><span>Người mua</span><strong>${esc(order.customerName)}</strong></div>
        <div class="detail-item"><span>Liên hệ</span><strong>${esc(order.phone || '—')} · ${esc(order.email)}</strong></div>
        <div class="detail-item"><span>Địa chỉ giao hàng</span><strong>${esc(order.address || '—')}</strong></div>
        <div class="detail-item"><span>Ghi chú lúc đặt hàng</span><strong>${esc(order.addressNote || 'Không có')}</strong></div>
        <div class="detail-item"><span>Phương thức giao hàng</span><strong>${esc(order.deliveryMethod)} (${order.shippingFee > 0 ? money(order.shippingFee) : 'Miễn phí'})</strong></div>
        <div class="detail-item"><span>Hình thức &amp; trạng thái thanh toán</span><strong>${esc(order.paymentMethod)} · <span class="status-badge ${payMeta.badgeClass}">${payMeta.label}</span></strong></div>
        <div class="detail-item"><span>Trạng thái vận chuyển</span><strong><span class="status-badge ${ordMeta.badgeClass}">${ordMeta.label}</span></strong></div>
      </div>
      <div class="detail-products-title">Danh sách sản phẩm (${calcOrderQty(order)})</div>
      <table class="detail-products-table">
        <thead>
          <tr><th>Sản phẩm</th><th class="num">SL</th><th class="num">Đơn giá</th><th class="num">Thành tiền</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="detail-total-row">
        <span>Tổng giá trị đơn hàng (đã gồm VAT)</span>
        <span>${money(calcOrderTotal(order))}</span>
      </div>
      <div class="admin-notes-section">
        <div class="admin-notes-head">
          <span class="admin-notes-title"><i data-lucide="message-square"></i>Ghi chú của khách hàng về đơn hàng</span>
          <span class="admin-notes-count">${customerNotes.length} ghi chú</span>
        </div>
        ${notesHtml}
      </div>`;

    const cancelBtn = $('modalCancelOrderBtn');
    const advanceBtn = $('modalAdvanceStatusBtn');
    const advanceLabel = $('modalAdvanceLabel');

    cancelBtn.disabled = order.orderStatus === 'delivered' || order.orderStatus === 'cancelled';

    if (order.orderStatus === 'pending') {
      advanceBtn.disabled = false;
      advanceLabel.textContent = 'Duyệt & chuyển trung chuyển';
    } else if (order.orderStatus === 'in_transit') {
      advanceBtn.disabled = false;
      advanceLabel.textContent = 'Xác nhận đã giao';
    } else {
      advanceBtn.disabled = true;
      advanceLabel.textContent = ordMeta.label;
    }

    modal.classList.add('is-open');
    if (window.lucide) window.lucide.createIcons();
  }

  function closeDetailModal() {
    $('orderDetailModal')?.classList.remove('is-open');
    detailModalOrderId = null;
  }

  function openInvoiceModal(order) {
    const modal = $('invoiceModal');
    const sheet = $('invoiceSheet');
    if (!order || !modal || !sheet) return;

    const payMeta = PAYMENT_STATUS_META[order.paymentStatus] || PAYMENT_STATUS_META.pending;
    const ordMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.pending;
    const subtotal = calcOrderSubtotal(order);
    const total = calcOrderTotal(order);

    const rowsHtml = (order.items || [])
      .map(
        (it, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${esc(it.name)}</strong><br><span style="color:var(--text-muted);font-size:11px;">${esc(it.spec || '')}</span></td>
        <td class="num">${it.qty}</td>
        <td class="num">${money(it.price)}</td>
        <td class="num"><strong>${money(it.price * it.qty)}</strong></td>
      </tr>`
      )
      .join('');

    sheet.innerHTML = `
      <div class="invoice-top">
        <div>
          <div class="invoice-brand">CTTSHOP</div>
          <div class="invoice-brand-sub">Hệ thống bán lẻ Laptop &amp; Smartphone chính hãng</div>
          <div class="invoice-brand-sub">Hotline: 1800 6868 · support@cttshop.vn</div>
        </div>
        <div class="invoice-meta">
          <strong>HÓA ĐƠN BÁN HÀNG</strong>
          <div>Mã đơn: <b>${esc(order.code)}</b></div>
          <div>Ngày mua: ${formatDateVi(order.date)}</div>
          <div>Trạng thái: ${ordMeta.label}</div>
        </div>
      </div>
      <div class="invoice-parties">
        <div>
          <h4>Thông tin khách hàng</h4>
          <p><strong>${esc(order.customerName)}</strong><br>SĐT: ${esc(order.phone || '—')}<br>Email: ${esc(order.email || '—')}<br>Địa chỉ: ${esc(order.address || '—')}</p>
        </div>
        <div>
          <h4>Thanh toán &amp; Vận chuyển</h4>
          <p>Hình thức thanh toán: <strong>${esc(order.paymentMethod)}</strong><br>Trạng thái thanh toán: <strong>${payMeta.label}</strong><br>Giao hàng: ${esc(order.deliveryMethod)}</p>
        </div>
      </div>
      <table class="detail-products-table">
        <thead><tr><th style="width: 36px;">#</th><th>Tên sản phẩm</th><th class="num">SL</th><th class="num">Đơn giá</th><th class="num">Thành tiền</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="invoice-summary-box">
        <div class="invoice-summary-line"><span>Tạm tính</span><span>${money(subtotal)}</span></div>
        <div class="invoice-summary-line"><span>Phí vận chuyển</span><span>${order.shippingFee > 0 ? money(order.shippingFee) : 'Miễn phí'}</span></div>
        <div class="invoice-summary-line"><span>Thuế VAT</span><span>Đã bao gồm</span></div>
        <div class="invoice-summary-line grand"><span>Tổng thanh toán</span><span>${money(total)}</span></div>
      </div>
      <div class="invoice-footer-note">
        <span>Cảm ơn quý khách đã mua sắm tại CTTSHOP!</span>
        <span>Hóa đơn được tạo từ CTTSHOP Admin</span>
      </div>`;

    modal.classList.add('is-open');
    if (window.lucide) window.lucide.createIcons();
  }

  function closeInvoiceModal() {
    $('invoiceModal')?.classList.remove('is-open');
  }

  function exportOrdersCsv() {
    const list = getFilteredOrders();
    if (list.length === 0) {
      showToast('Không có đơn hàng nào để xuất.');
      return;
    }

    const headers = ['Mã đơn hàng', 'Sản phẩm', 'Người mua', 'Email', 'Ngày mua', 'Giá tiền (VND)', 'Hình thức thanh toán', 'Trạng thái thanh toán', 'Trạng thái vận chuyển'];
    const csvRows = [headers.join(',')];

    list.forEach((o) => {
      const products = (o.items || []).map((it) => `${it.name} (x${it.qty})`).join(' | ');
      const cols = [
        o.code,
        products,
        o.customerName,
        o.email,
        formatDateVi(o.date),
        calcOrderTotal(o),
        o.paymentMethod,
        PAYMENT_STATUS_META[o.paymentStatus]?.label || o.paymentStatus,
        ORDER_STATUS_META[o.orderStatus]?.label || o.orderStatus
      ].map((v) => `"${String(v).replace(/"/g, '""')}"`);
      csvRows.push(cols.join(','));
    });

    const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cttshop-don-hang-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${list.length} đơn hàng ra file CSV.`);
  }

  function bindEvents() {
    $('orderTabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      activeTab = btn.dataset.tab;
      currentPage = 1;
      renderMetricsAndTabs();
      renderTable();
    });

    document.querySelectorAll('[data-metric-tab]').forEach((card) => {
      const activate = () => {
        activeTab = card.dataset.metricTab;
        currentPage = 1;
        renderMetricsAndTabs();
        renderTable();
      };
      card.addEventListener('click', activate);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });

    $('orderSearchInput')?.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      currentPage = 1;
      renderMetricsAndTabs();
      renderTable();
    });

    $('dateMonthFilter')?.addEventListener('change', (e) => {
      dateMonth = e.target.value;
      if (dateMonth !== 'all') {
        exactDate = '';
        if ($('exactDateFilter')) $('exactDateFilter').value = '';
      }
      currentPage = 1;
      renderMetricsAndTabs();
      renderTable();
    });

    $('exactDateFilter')?.addEventListener('change', (e) => {
      exactDate = e.target.value;
      if (exactDate) {
        dateMonth = 'all';
        if ($('dateMonthFilter')) $('dateMonthFilter').value = 'all';
      }
      currentPage = 1;
      renderMetricsAndTabs();
      renderTable();
    });

    $('paymentMethodFilter')?.addEventListener('change', (e) => {
      paymentMethod = e.target.value;
      currentPage = 1;
      renderMetricsAndTabs();
      renderTable();
    });

    $('resetFiltersBtn')?.addEventListener('click', () => {
      searchQuery = '';
      dateMonth = 'all';
      exactDate = '';
      paymentMethod = 'all';
      if ($('orderSearchInput')) $('orderSearchInput').value = '';
      if ($('dateMonthFilter')) $('dateMonthFilter').value = 'all';
      if ($('exactDateFilter')) $('exactDateFilter').value = '';
      if ($('paymentMethodFilter')) $('paymentMethodFilter').value = 'all';
      currentPage = 1;
      renderMetricsAndTabs();
      renderTable();
    });

    $('selectAllCheckbox')?.addEventListener('change', (e) => {
      const filtered = getFilteredOrders();
      const start = (currentPage - 1) * PAGE_SIZE;
      const pageItems = filtered.slice(start, start + PAGE_SIZE);
      pageItems.forEach((order) => {
        if (e.target.checked) checkedOrderIds.add(order.code);
        else checkedOrderIds.delete(order.code);
      });
      renderTable();
    });

    $('ordersTableBody')?.addEventListener('click', (e) => {
      const deleteBtn = e.target.closest('[data-delete-id]');
      if (deleteBtn) {
        openDeleteModal([deleteBtn.dataset.deleteId]);
        return;
      }

      const detailBtn = e.target.closest('[data-detail-id]');
      if (detailBtn) {
        openDetailModal(detailBtn.dataset.detailId);
        return;
      }

      const checkbox = e.target.closest('[data-check-id]');
      if (checkbox) {
        const code = checkbox.dataset.checkId;
        if (checkbox.checked) checkedOrderIds.add(code);
        else checkedOrderIds.delete(code);
        focusedOrderId = code;
        renderTable();
        return;
      }

      if (e.target.closest('[data-no-row-click]')) return;

      const row = e.target.closest('tr[data-order-id]');
      if (row) {
        focusedOrderId = row.dataset.orderId;
        checkedOrderIds.clear();
        renderTable();
      }
    });

    $('pageControls')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      currentPage = Number(btn.dataset.page);
      renderTable();
    });

    $('deleteOrdersBtn')?.addEventListener('click', () => {
      const codes = getTargetOrders().map((o) => o.code);
      if (codes.length > 0) openDeleteModal(codes);
    });

    $('printInvoiceBtn')?.addEventListener('click', () => {
      const targets = getTargetOrders();
      if (targets.length > 0) openInvoiceModal(targets[0]);
    });

    $('moveTransitBtn')?.addEventListener('click', () => {
      const codes = getTargetOrders()
        .filter((o) => o.orderStatus === 'pending')
        .map((o) => o.code);
      markOrdersStatus(codes, 'in_transit');
    });

    $('markDeliveredBtn')?.addEventListener('click', async () => {
      const codes = getTargetOrders()
        .filter((o) => o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled')
        .map((o) => o.code);
      await markOrdersStatus(codes, 'delivered');
      checkedOrderIds.clear();
      renderTable();
    });

    $('exportOrdersBtn')?.addEventListener('click', exportOrdersCsv);

    $('detailModalBody')?.addEventListener('click', async (e) => {
      const ackBtn = e.target.closest('[data-ack-note-id]');
      if (!ackBtn) return;
      const noteId = ackBtn.getAttribute('data-ack-note-id');
      const orderCode = ackBtn.getAttribute('data-ack-order-code');
      ackBtn.disabled = true;
      try {
        await acknowledgeOrderNote(orderCode, noteId);
        const order = orders.find((o) => o.code === orderCode);
        if (order && Array.isArray(order.shipperComments)) {
          const targetNote = order.shipperComments.find((n) => String(n.id) === String(noteId));
          if (targetNote) targetNote.adminStatus = 'acknowledged';
        }
        openDetailModal(orderCode);
        showToast('Đã đánh dấu tiếp nhận ghi chú của khách hàng.');
      } catch (err) {
        ackBtn.disabled = false;
        showToast(err.message || 'Không thể cập nhật trạng thái ghi chú.');
      }
    });

    $('closeDetailModalBtn')?.addEventListener('click', closeDetailModal);
    $('orderDetailModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'orderDetailModal') closeDetailModal();
    });

    $('modalPrintBtn')?.addEventListener('click', () => {
      const order = orders.find((o) => o.code === detailModalOrderId);
      closeDetailModal();
      if (order) openInvoiceModal(order);
    });

    $('modalAdvanceStatusBtn')?.addEventListener('click', async () => {
      const order = orders.find((o) => o.code === detailModalOrderId);
      if (!order) return;
      const next = order.orderStatus === 'pending' ? 'in_transit' : 'delivered';
      closeDetailModal();
      await markOrdersStatus([order.code], next);
    });

    $('modalCancelOrderBtn')?.addEventListener('click', async () => {
      const order = orders.find((o) => o.code === detailModalOrderId);
      if (!order) return;
      closeDetailModal();
      await markOrdersStatus([order.code], 'cancelled');
    });

    $('modalDeleteOrderBtn')?.addEventListener('click', () => {
      const code = detailModalOrderId;
      closeDetailModal();
      if (code) openDeleteModal([code]);
    });

    $('closeDeleteModalBtn')?.addEventListener('click', closeDeleteModal);
    $('cancelDeleteBtn')?.addEventListener('click', closeDeleteModal);
    $('deleteConfirmModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'deleteConfirmModal') closeDeleteModal();
    });
    $('confirmDeleteBtn')?.addEventListener('click', async () => {
      const codes = [...pendingDeleteIds];
      closeDeleteModal();
      await deleteOrders(codes);
    });

    $('closeInvoiceModalBtn')?.addEventListener('click', closeInvoiceModal);
    $('cancelInvoiceBtn')?.addEventListener('click', closeInvoiceModal);
    $('invoiceModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'invoiceModal') closeInvoiceModal();
    });
    $('confirmPrintBtn')?.addEventListener('click', () => window.print());

    $('mobileMenuBtn')?.addEventListener('click', () => $('adminSidebar')?.classList.toggle('is-open'));

    $('notificationBtn')?.addEventListener('click', () => {
      const pendingCount = orders.filter((o) => o.orderStatus === 'pending').length;
      showToast(`Hiện có ${pendingCount} đơn hàng đang chờ duyệt.`);
    });

    document.querySelectorAll('[data-placeholder-nav]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        showToast(`Mục "${link.dataset.placeholderNav}" đang được phát triển.`);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDetailModal();
        closeInvoiceModal();
        closeDeleteModal();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!checkAdminAccess()) return;
    bindEvents();
    await loadOrders();
  });
})();
