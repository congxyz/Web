/* CTTSHOP Admin - Orders Management (ES6)
 * - Thống kê tổng đơn hàng + 3 trạng thái: Chờ duyệt, Đang trung chuyển, Đã giao (+ tab Đơn đã hủy)
 * - Tìm kiếm theo mã đơn, tên sản phẩm, tên người mua, email; lọc theo ngày/tháng/năm & hình thức thanh toán
 * - Tự động đồng bộ thêm đơn hàng mới nhất từ trang checkout (localStorage 'lastOrder')
 * - Hành động Admin: Xem chi tiết, In hóa đơn, Chuyển trung chuyển, Xác nhận đã giao, Hủy đơn, Xuất CSV
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'cttshop_admin_orders_v1';
  const PAGE_SIZE = 7;

  // Dữ liệu đơn hàng mẫu sát với danh mục CTTSHOP (giá VNĐ)
  const SEED_ORDERS = [
    {
      id: '#CTT-10482',
      customerName: 'Nguyễn Minh Anh',
      email: 'minhanh.nguyen@gmail.com',
      phone: '0912 345 678',
      address: 'Số 18 Nguyễn Văn Cừ, Phường Bồ Đề, Thành phố Hà Nội',
      date: '2026-12-16',
      deliveryMethod: 'Giao hàng hỏa tốc',
      shippingFee: 50000,
      paymentMethod: 'Thẻ Visa / Mastercard',
      paymentStatus: 'paid',
      orderStatus: 'pending',
      items: [
        { name: 'MacBook Air 13" M4', spec: '16GB RAM · 256GB SSD', qty: 1, price: 27990000 },
        { name: 'iPhone 17 Pro', spec: '256GB · Cam vũ trụ', qty: 1, price: 31990000 }
      ]
    },
    {
      id: '#CTT-10481',
      customerName: 'Trần Hoàng Nam',
      email: 'hoangnam.tran@gmail.com',
      phone: '0987 654 321',
      address: 'Số 45 Lê Lợi, Phường Sài Gòn, Thành phố Hồ Chí Minh',
      date: '2026-12-15',
      deliveryMethod: 'Giao hàng tiêu chuẩn',
      shippingFee: 0,
      paymentMethod: 'Tài khoản ngân hàng',
      paymentStatus: 'paid',
      orderStatus: 'in_transit',
      items: [
        { name: 'Dell XPS 13', spec: 'Core Ultra 7 · 16GB · 512GB SSD', qty: 1, price: 32990000 }
      ]
    },
    {
      id: '#CTT-10480',
      customerName: 'Lê Thu Hà',
      email: 'thuha.le@gmail.com',
      phone: '0904 221 889',
      address: 'Số 102 Bạch Đằng, Phường Hải Châu, Thành phố Đà Nẵng',
      date: '2026-12-14',
      deliveryMethod: 'Giao hàng tiêu chuẩn',
      shippingFee: 0,
      paymentMethod: 'Ví PayPal',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
      items: [
        { name: 'ASUS Zenbook 14 OLED', spec: 'Core Ultra 5 · 16GB · 512GB SSD', qty: 1, price: 22990000 }
      ]
    },
    {
      id: '#CTT-10479',
      customerName: 'Phạm Quốc Bảo',
      email: 'quocbao.pham@gmail.com',
      phone: '0938 119 450',
      address: 'Số 22 Cầu Giấy, Phường Cầu Giấy, Thành phố Hà Nội',
      date: '2026-12-13',
      deliveryMethod: 'Giao hàng hỏa tốc',
      shippingFee: 50000,
      paymentMethod: 'Thanh toán khi nhận hàng (COD)',
      paymentStatus: 'pending',
      orderStatus: 'pending',
      items: [
        { name: 'Samsung Galaxy S26 Ultra', spec: '12GB/256GB · Tím cobalt', qty: 1, price: 30600000 }
      ]
    },
    {
      id: '#CTT-10478',
      customerName: 'Vũ Khánh Linh',
      email: 'khanhlinh.vu@gmail.com',
      phone: '0918 776 302',
      address: 'Số 88 Võ Văn Ngân, Phường Thủ Đức, Thành phố Hồ Chí Minh',
      date: '2026-12-11',
      deliveryMethod: 'Giao hàng tiêu chuẩn',
      shippingFee: 0,
      paymentMethod: 'Thẻ Visa / Mastercard',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
      items: [
        { name: 'MacBook Pro 14"', spec: 'M3 Pro · 18GB RAM · 512GB SSD', qty: 1, price: 45990000 }
      ]
    },
    {
      id: '#CTT-10477',
      customerName: 'Đỗ Đức Mạnh',
      email: 'ducmanh.do@gmail.com',
      phone: '0971 334 908',
      address: 'Số 14 Trần Phú, Phường Ngô Quyền, Thành phố Hải Phòng',
      date: '2026-12-10',
      deliveryMethod: 'Giao hàng tiêu chuẩn',
      shippingFee: 0,
      paymentMethod: 'Tài khoản ngân hàng',
      paymentStatus: 'refunded',
      orderStatus: 'cancelled',
      items: [
        { name: 'Xiaomi 17 Ultra', spec: '16GB/512GB · Xanh lá', qty: 1, price: 29890000 }
      ]
    },
    {
      id: '#CTT-10476',
      customerName: 'Ngô Phương Thảo',
      email: 'phuongthao.ngo@gmail.com',
      phone: '0909 552 411',
      address: 'Số 71 Đường 30/4, Phường Ninh Kiều, Thành phố Cần Thơ',
      date: '2026-12-08',
      deliveryMethod: 'Giao hàng tiêu chuẩn',
      shippingFee: 0,
      paymentMethod: 'Ví PayPal',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
      items: [
        { name: 'HP Spectre x360 14"', spec: 'Core Ultra 7 · 16GB · 1TB SSD', qty: 1, price: 37990000 }
      ]
    },
    {
      id: '#CTT-10475',
      customerName: 'Bùi Tuấn Kiệt',
      email: 'tuankiet.bui@gmail.com',
      phone: '0963 820 114',
      address: 'Số 9 Vạn Hạnh, Phường Việt Hưng, Thành phố Hà Nội',
      date: '2026-12-05',
      deliveryMethod: 'Giao hàng hỏa tốc',
      shippingFee: 50000,
      paymentMethod: 'Thanh toán khi nhận hàng (COD)',
      paymentStatus: 'pending',
      orderStatus: 'in_transit',
      items: [
        { name: 'ASUS ROG Zephyrus G14', spec: 'Ryzen 9 · 32GB · RTX 4070', qty: 1, price: 39990000 }
      ]
    },
    {
      id: '#CTT-10474',
      customerName: 'Hoàng Gia Huy',
      email: 'giahuy.hoang@gmail.com',
      phone: '0945 618 220',
      address: 'Số 30 Lê Lợi, Phường Thuận Hóa, Thành phố Huế',
      date: '2026-11-28',
      deliveryMethod: 'Giao hàng tiêu chuẩn',
      shippingFee: 0,
      paymentMethod: 'Thẻ Visa / Mastercard',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
      items: [
        { name: 'Lenovo ThinkPad X1 Carbon', spec: 'Core Ultra 7 · 32GB · 1TB SSD', qty: 1, price: 44990000 }
      ]
    },
    {
      id: '#CTT-10473',
      customerName: 'Đặng Hải Yến',
      email: 'haiyen.dang@gmail.com',
      phone: '0932 410 777',
      address: 'Số 120 Xã Đàn, Phường Đống Đa, Thành phố Hà Nội',
      date: '2026-11-21',
      deliveryMethod: 'Giao hàng tiêu chuẩn',
      shippingFee: 0,
      paymentMethod: 'Tài khoản ngân hàng',
      paymentStatus: 'paid',
      orderStatus: 'in_transit',
      items: [
        { name: 'iPhone 17 Pro Max', spec: '256GB · Cam vũ trụ', qty: 1, price: 34990000 },
        { name: 'HP Pavilion 15', spec: 'Core 5 · 16GB · 512GB SSD', qty: 1, price: 15990000 }
      ]
    },
    {
      id: '#CTT-10472',
      customerName: 'Trương Minh Quân',
      email: 'minhquan.truong@gmail.com',
      phone: '0911 903 245',
      address: 'Số 54 Nguyễn Thị Minh Khai, Phường Bến Thành, Thành phố Hồ Chí Minh',
      date: '2026-11-15',
      deliveryMethod: 'Giao hàng tiêu chuẩn',
      shippingFee: 0,
      paymentMethod: 'Thanh toán khi nhận hàng (COD)',
      paymentStatus: 'refunded',
      orderStatus: 'cancelled',
      items: [
        { name: 'Samsung Galaxy Book4 Pro', spec: 'Core Ultra 7 · 16GB · 512GB SSD', qty: 1, price: 25990000 }
      ]
    },
    {
      id: '#CTT-10471',
      customerName: 'Phan Ngọc Diệp',
      email: 'ngocdiep.phan@gmail.com',
      phone: '0984 512 639',
      address: 'Số 16 Cổ Linh, Phường Long Biên, Thành phố Hà Nội',
      date: '2026-10-25',
      deliveryMethod: 'Giao hàng tiêu chuẩn',
      shippingFee: 0,
      paymentMethod: 'Thẻ Visa / Mastercard',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
      items: [
        { name: 'MacBook Pro 16"', spec: 'M3 Max · 36GB RAM · 1TB SSD', qty: 1, price: 74990000 }
      ]
    }
  ];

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

  // ---------- Trạng thái trang ----------
  let orders = [];
  let activeTab = 'all';
  let searchQuery = '';
  let dateMonth = 'all';
  let exactDate = '';
  let paymentMethod = 'all';
  let currentPage = 1;
  let focusedOrderId = null;
  let checkedOrderIds = new Set();
  let detailModalOrderId = null;
  let pendingDeleteIds = [];

  // ---------- Tiện ích ----------
  const $ = (id) => document.getElementById(id);

  const money = (amount) => `${(Number(amount) || 0).toLocaleString('vi-VN')}₫`;

  const esc = (str) =>
    String(str == null ? '' : str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

  const calcOrderSubtotal = (order) =>
    (order.items || []).reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);

  const calcOrderTotal = (order) => calcOrderSubtotal(order) + (Number(order.shippingFee) || 0);

  const calcOrderQty = (order) =>
    (order.items || []).reduce((sum, item) => sum + (Number(item.qty) || 1), 0);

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

  // ---------- Tải & đồng bộ dữ liệu đơn hàng ----------
  function mapCheckoutOrder(raw) {
    if (!raw || !raw.code) return null;
    let methodLabel = 'Thanh toán khi nhận hàng (COD)';
    if (raw.payment === 'card') {
      methodLabel = raw.cardSubMethod === 'paypal' ? 'Ví PayPal' : 'Thẻ Visa / Mastercard';
    } else if (raw.payment === 'bank') {
      methodLabel = 'Tài khoản ngân hàng';
    }

    return {
      id: raw.code,
      customerName: raw.fullName || 'Khách hàng CTTSHOP',
      email: raw.email || '',
      phone: raw.phone || '',
      address: raw.fullAddress || '',
      date: (raw.createdAt || new Date().toISOString()).slice(0, 10),
      deliveryMethod: raw.delivery === 'express' ? 'Giao hàng hỏa tốc' : 'Giao hàng tiêu chuẩn',
      shippingFee: Number(raw.shippingFee) || 0,
      paymentMethod: methodLabel,
      paymentStatus: raw.payment === 'cod' ? 'pending' : 'paid',
      orderStatus: 'pending',
      items: Array.isArray(raw.items) && raw.items.length > 0
        ? raw.items.map((it) => ({
            name: it.name,
            spec: it.spec || '',
            qty: Number(it.qty) || 1,
            price: Number(it.price) || 0
          }))
        : [{ name: 'Sản phẩm CTTSHOP', spec: '', qty: 1, price: Number(raw.subtotal) || 0 }]
    };
  }

  function loadOrders() {
    let saved = null;
    try {
      const rawSaved = localStorage.getItem(STORAGE_KEY);
      if (rawSaved) saved = JSON.parse(rawSaved);
    } catch {
      saved = null;
    }

    orders = Array.isArray(saved)
      ? saved
      : SEED_ORDERS.map((o) => ({ ...o, items: o.items.map((it) => ({ ...it })) }));

    // Đồng bộ thêm đơn hàng vừa đặt ở trang checkout.html nếu chưa có
    try {
      const rawLast = localStorage.getItem('lastOrder');
      if (rawLast) {
        const mapped = mapCheckoutOrder(JSON.parse(rawLast));
        if (mapped && !orders.some((o) => o.id === mapped.id)) {
          orders.unshift(mapped);
          saveOrders();
        }
      }
    } catch {
      // Bỏ qua nếu dữ liệu localStorage không hợp lệ
    }

    const firstPending = orders.find((o) => o.orderStatus === 'pending' || o.orderStatus === 'in_transit');
    focusedOrderId = firstPending ? firstPending.id : (orders[0]?.id || null);
  }

  function saveOrders() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  // ---------- Lọc dữ liệu ----------
  function getFilteredOrders() {
    return orders.filter((order) => {
      if (activeTab !== 'all' && order.orderStatus !== activeTab) return false;
      if (dateMonth !== 'all' && !String(order.date).startsWith(dateMonth)) return false;
      if (exactDate && String(order.date).slice(0, 10) !== exactDate) return false;
      if (paymentMethod !== 'all' && order.paymentMethod !== paymentMethod) return false;

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const productNames = (order.items || []).map((it) => it.name).join(' ');
        const haystack = `${order.id} ${productNames} ${order.customerName} ${order.email} ${order.phone}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function hasActiveFilters() {
    return Boolean(searchQuery || dateMonth !== 'all' || exactDate || paymentMethod !== 'all');
  }

  // ---------- Render 4 thẻ thống kê & đếm 5 tab ----------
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

    $('metricPendingSub').textContent = counts.pending > 0
      ? `${counts.pending} đơn sẵn sàng đóng gói`
      : 'Đã xử lý hết đơn chờ duyệt';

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

  // ---------- Render bảng đơn hàng ----------
  function renderProductsCell(items) {
    if (!items || items.length === 0) return '<span class="order-product-extra">—</span>';
    const first = items[0];
    const extraCount = items.length - 1;
    const extraHtml = extraCount > 0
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
      const restoreHtml = orders.length === 0
        ? '<br><button type="button" class="btn btn-outline empty-restore-btn" id="restoreSeedOrdersBtn"><i data-lucide="rotate-ccw"></i><span>Khôi phục dữ liệu mẫu</span></button>'
        : '';
      tbody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align:center; padding: 38px 20px; color: var(--text-muted);">
            ${orders.length === 0 ? 'Chưa có dữ liệu đơn hàng nào.' : 'Không tìm thấy đơn hàng phù hợp với bộ lọc hiện tại.'}
            ${restoreHtml}
          </td>
        </tr>`;
    } else {
      tbody.innerHTML = pageItems.map((order) => {
        const payMeta = PAYMENT_STATUS_META[order.paymentStatus] || PAYMENT_STATUS_META.pending;
        const ordMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.pending;
        const isChecked = checkedOrderIds.has(order.id);
        const isSelected = order.id === focusedOrderId || isChecked;

        return `
          <tr class="${isSelected ? 'is-selected' : ''}" data-order-id="${esc(order.id)}">
            <td data-no-row-click>
              <input
                type="checkbox"
                class="checkbox-input row-checkbox"
                data-check-id="${esc(order.id)}"
                aria-label="Chọn đơn hàng ${esc(order.id)}"
                ${isChecked ? 'checked' : ''}
              />
            </td>
            <td><span class="order-code">${esc(order.id)}</span></td>
            <td>${renderProductsCell(order.items)}</td>
            <td>
              <div class="customer-stack">
                <span class="customer-name">${esc(order.customerName)}</span>
                <span class="customer-email">${esc(order.email)}</span>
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
                <button class="icon-btn" type="button" title="Xem chi tiết & thao tác" data-detail-id="${esc(order.id)}">
                  <i data-lucide="ellipsis"></i>
                </button>
                <button class="icon-btn icon-btn-delete" type="button" title="Xóa đơn hàng ${esc(order.id)}" data-delete-id="${esc(order.id)}">
                  <i data-lucide="trash-2"></i>
                </button>
              </div>
            </td>
          </tr>`;
      }).join('');
    }

    if (summaryEl) {
      const from = filtered.length === 0 ? 0 : start + 1;
      const to = Math.min(start + PAGE_SIZE, filtered.length);
      summaryEl.textContent = `Hiển thị ${from}–${to} trong ${filtered.length} đơn hàng`;
    }

    if (selectAllEl) {
      const allPageChecked = pageItems.length > 0 && pageItems.every((o) => checkedOrderIds.has(o.id));
      selectAllEl.checked = allPageChecked;
      selectAllEl.indeterminate = !allPageChecked && pageItems.some((o) => checkedOrderIds.has(o.id));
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

  // ---------- Thanh thao tác nhanh của Admin ở dưới ----------
  function getTargetOrders() {
    if (checkedOrderIds.size > 0) {
      return orders.filter((o) => checkedOrderIds.has(o.id));
    }
    const focused = orders.find((o) => o.id === focusedOrderId);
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
      const productList = order.items.map((it) => `${it.name} (×${it.qty})`).join(' + ');

      titleEl.textContent = `Đơn đang chọn: ${order.id} · ${order.customerName}`;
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
      metaEl.textContent = `Mã đơn: ${targets.map((o) => o.id).join(', ')}`;
      productsEl.textContent = `Tổng giá trị các đơn đã chọn: ${money(totalSum)}`;

      deleteBtn.disabled = false;
      deleteBtn.querySelector('span').textContent = `Xóa đơn hàng (${targets.length})`;
      printBtn.disabled = false;
      transitBtn.hidden = !hasPending;
      deliveredBtn.disabled = !canDeliver;
      deliveredBtn.querySelector('span').textContent = `Xác nhận đã giao (${targets.length})`;
    }
  }

  // ---------- Các thao tác cập nhật trạng thái ----------
  function markOrdersStatus(targetIds, nextStatus) {
    let updatedCount = 0;

    orders.forEach((order) => {
      if (!targetIds.includes(order.id)) return;
      if (order.orderStatus === nextStatus) return;
      if (nextStatus === 'delivered' && order.orderStatus === 'cancelled') return;

      order.orderStatus = nextStatus;
      if (nextStatus === 'delivered' && order.paymentStatus === 'pending') {
        order.paymentStatus = 'paid';
      }
      if (nextStatus === 'cancelled' && order.paymentStatus === 'paid') {
        order.paymentStatus = 'refunded';
      }
      updatedCount += 1;
    });

    if (updatedCount > 0) {
      saveOrders();
      renderMetricsAndTabs();
      renderTable();

      const statusLabel = ORDER_STATUS_META[nextStatus]?.label || nextStatus;
      showToast(`Đã cập nhật ${updatedCount} đơn hàng sang trạng thái "${statusLabel}".`);
    }
  }

  // ---------- Xóa dữ liệu 1 hoặc nhiều đơn hàng ----------
  function openDeleteModal(ids) {
    const validOrders = orders.filter((o) => ids.includes(o.id));
    const modal = $('deleteConfirmModal');
    if (validOrders.length === 0 || !modal) return;

    pendingDeleteIds = validOrders.map((o) => o.id);

    $('deleteModalTitle').textContent =
      validOrders.length === 1
        ? `Xóa đơn hàng ${validOrders[0].id}?`
        : `Xóa ${validOrders.length} đơn hàng đã chọn?`;

    $('deleteModalDesc').textContent =
      'Dữ liệu đơn hàng sẽ bị xóa khỏi danh sách quản lý và không thể hoàn tác.';

    $('deleteModalList').innerHTML = validOrders
      .map((o) => `<div><strong>${esc(o.id)}</strong> · ${esc(o.customerName)} — ${money(calcOrderTotal(o))}</div>`)
      .join('');

    modal.classList.add('is-open');
    if (window.lucide) window.lucide.createIcons();
  }

  function closeDeleteModal() {
    $('deleteConfirmModal')?.classList.remove('is-open');
    pendingDeleteIds = [];
  }

  function deleteOrders(ids) {
    if (!ids || ids.length === 0) return;
    const idSet = new Set(ids);
    const beforeCount = orders.length;

    orders = orders.filter((o) => !idSet.has(o.id));
    const removedCount = beforeCount - orders.length;
    if (removedCount === 0) return;

    ids.forEach((id) => checkedOrderIds.delete(id));
    if (idSet.has(focusedOrderId)) {
      const nextFocus = orders.find((o) => o.orderStatus === 'pending' || o.orderStatus === 'in_transit') || orders[0];
      focusedOrderId = nextFocus ? nextFocus.id : null;
    }

    // Nếu đơn vừa xóa trùng với lastOrder của checkout, xóa luôn để không tự đồng bộ lại khi reload
    try {
      const rawLast = localStorage.getItem('lastOrder');
      if (rawLast) {
        const parsed = JSON.parse(rawLast);
        if (parsed && idSet.has(parsed.code)) {
          localStorage.removeItem('lastOrder');
        }
      }
    } catch {
      // Bỏ qua
    }

    saveOrders();
    renderMetricsAndTabs();
    renderTable();
    showToast(`Đã xóa vĩnh viễn ${removedCount} đơn hàng.`);
  }

  // ---------- Modal Chi tiết đơn hàng ----------
  function openDetailModal(orderId) {
    const order = orders.find((o) => o.id === orderId);
    const modal = $('orderDetailModal');
    if (!order || !modal) return;

    detailModalOrderId = order.id;
    focusedOrderId = order.id;
    renderTable();

    const payMeta = PAYMENT_STATUS_META[order.paymentStatus] || PAYMENT_STATUS_META.pending;
    const ordMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.pending;

    $('detailModalTitle').textContent = `Chi tiết đơn hàng ${order.id}`;
    $('detailModalSubtitle').textContent = `Ngày mua ${formatDateVi(order.date)} · ${ordMeta.label}`;

    const rowsHtml = order.items.map((it) => `
      <tr>
        <td><strong>${esc(it.name)}</strong><br><span style="color:var(--text-muted);font-size:11px;">${esc(it.spec || '')}</span></td>
        <td class="num">${it.qty}</td>
        <td class="num">${money(it.price)}</td>
        <td class="num"><strong>${money(it.price * it.qty)}</strong></td>
      </tr>`).join('');

    $('detailModalBody').innerHTML = `
      <div class="detail-grid">
        <div class="detail-item"><span>Người mua</span><strong>${esc(order.customerName)}</strong></div>
        <div class="detail-item"><span>Liên hệ</span><strong>${esc(order.phone || '—')} · ${esc(order.email)}</strong></div>
        <div class="detail-item"><span>Địa chỉ giao hàng</span><strong>${esc(order.address || '—')}</strong></div>
        <div class="detail-item"><span>Phương thức giao hàng</span><strong>${esc(order.deliveryMethod)} (${order.shippingFee > 0 ? money(order.shippingFee) : 'Miễn phí'})</strong></div>
        <div class="detail-item"><span>Hình thức &amp; trạng thái thanh toán</span><strong>${esc(order.paymentMethod)} · <span class="status-badge ${payMeta.badgeClass}">${payMeta.label}</span></strong></div>
        <div class="detail-item"><span>Trạng thái vận chuyển</span><strong><span class="status-badge ${ordMeta.badgeClass}">${ordMeta.label}</span></strong></div>
      </div>
      <div class="detail-products-title">Danh sách sản phẩm (${calcOrderQty(order)})</div>
      <table class="detail-products-table">
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th class="num">SL</th>
            <th class="num">Đơn giá</th>
            <th class="num">Thành tiền</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="detail-total-row">
        <span>Tổng giá trị đơn hàng (đã gồm VAT)</span>
        <span>${money(calcOrderTotal(order))}</span>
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

  // ---------- Modal Xem trước & In hóa đơn ----------
  function openInvoiceModal(order) {
    const modal = $('invoiceModal');
    const sheet = $('invoiceSheet');
    if (!order || !modal || !sheet) return;

    const payMeta = PAYMENT_STATUS_META[order.paymentStatus] || PAYMENT_STATUS_META.pending;
    const ordMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.pending;
    const subtotal = calcOrderSubtotal(order);
    const total = calcOrderTotal(order);

    const rowsHtml = order.items.map((it, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${esc(it.name)}</strong><br><span style="color:var(--text-muted);font-size:11px;">${esc(it.spec || '')}</span></td>
        <td class="num">${it.qty}</td>
        <td class="num">${money(it.price)}</td>
        <td class="num"><strong>${money(it.price * it.qty)}</strong></td>
      </tr>`).join('');

    sheet.innerHTML = `
      <div class="invoice-top">
        <div>
          <div class="invoice-brand">CTTSHOP</div>
          <div class="invoice-brand-sub">Hệ thống bán lẻ Laptop &amp; Smartphone chính hãng</div>
          <div class="invoice-brand-sub">Hotline: 1800 6868 · support@cttshop.vn</div>
        </div>
        <div class="invoice-meta">
          <strong>HÓA ĐƠN BÁN HÀNG</strong>
          <div>Mã đơn: <b>${esc(order.id)}</b></div>
          <div>Ngày mua: ${formatDateVi(order.date)}</div>
          <div>Trạng thái: ${ordMeta.label}</div>
        </div>
      </div>

      <div class="invoice-parties">
        <div>
          <h4>Thông tin khách hàng</h4>
          <p>
            <strong>${esc(order.customerName)}</strong><br>
            SĐT: ${esc(order.phone || '—')}<br>
            Email: ${esc(order.email || '—')}<br>
            Địa chỉ: ${esc(order.address || '—')}
          </p>
        </div>
        <div>
          <h4>Thanh toán &amp; Vận chuyển</h4>
          <p>
            Hình thức thanh toán: <strong>${esc(order.paymentMethod)}</strong><br>
            Trạng thái thanh toán: <strong>${payMeta.label}</strong><br>
            Giao hàng: ${esc(order.deliveryMethod)}
          </p>
        </div>
      </div>

      <table class="detail-products-table">
        <thead>
          <tr>
            <th style="width: 36px;">#</th>
            <th>Tên sản phẩm</th>
            <th class="num">SL</th>
            <th class="num">Đơn giá</th>
            <th class="num">Thành tiền</th>
          </tr>
        </thead>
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

  // ---------- Xuất CSV ----------
  function exportOrdersCsv() {
    const list = getFilteredOrders();
    if (list.length === 0) {
      showToast('Không có đơn hàng nào để xuất.');
      return;
    }

    const headers = ['Mã đơn hàng', 'Sản phẩm', 'Người mua', 'Email', 'Ngày mua', 'Giá tiền (VND)', 'Hình thức thanh toán', 'Trạng thái thanh toán', 'Trạng thái vận chuyển'];
    const csvRows = [headers.join(',')];

    list.forEach((o) => {
      const products = o.items.map((it) => `${it.name} (x${it.qty})`).join(' | ');
      const cols = [
        o.id,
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

  // ---------- Gắn sự kiện ----------
  function bindEvents() {
    // 5 tabs trạng thái
    $('orderTabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      activeTab = btn.dataset.tab;
      currentPage = 1;
      renderMetricsAndTabs();
      renderTable();
    });

    // Click 4 thẻ thống kê trên đầu để lọc nhanh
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

    // Tìm kiếm & Bộ lọc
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

    // Chọn tất cả checkbox trên trang hiện tại
    $('selectAllCheckbox')?.addEventListener('change', (e) => {
      const filtered = getFilteredOrders();
      const start = (currentPage - 1) * PAGE_SIZE;
      const pageItems = filtered.slice(start, start + PAGE_SIZE);
      pageItems.forEach((order) => {
        if (e.target.checked) checkedOrderIds.add(order.id);
        else checkedOrderIds.delete(order.id);
      });
      renderTable();
    });

    // Tương tác trong bảng (click dòng, checkbox, xem chi tiết, xóa nhanh, khôi phục dữ liệu mẫu)
    $('ordersTableBody')?.addEventListener('click', (e) => {
      const restoreBtn = e.target.closest('#restoreSeedOrdersBtn');
      if (restoreBtn) {
        orders = SEED_ORDERS.map((o) => ({ ...o, items: o.items.map((it) => ({ ...it })) }));
        focusedOrderId = orders[0]?.id || null;
        checkedOrderIds.clear();
        saveOrders();
        renderMetricsAndTabs();
        renderTable();
        showToast('Đã khôi phục dữ liệu đơn hàng mẫu.');
        return;
      }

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
        const id = checkbox.dataset.checkId;
        if (checkbox.checked) checkedOrderIds.add(id);
        else checkedOrderIds.delete(id);
        focusedOrderId = id;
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

    // Phân trang
    $('pageControls')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      currentPage = Number(btn.dataset.page);
      renderTable();
    });

    // Thanh hành động Admin bên dưới
    $('deleteOrdersBtn')?.addEventListener('click', () => {
      const ids = getTargetOrders().map((o) => o.id);
      if (ids.length === 0) return;
      openDeleteModal(ids);
    });

    $('printInvoiceBtn')?.addEventListener('click', () => {
      const targets = getTargetOrders();
      if (targets.length === 0) return;
      openInvoiceModal(targets[0]);
    });

    $('moveTransitBtn')?.addEventListener('click', () => {
      const ids = getTargetOrders()
        .filter((o) => o.orderStatus === 'pending')
        .map((o) => o.id);
      markOrdersStatus(ids, 'in_transit');
    });

    $('markDeliveredBtn')?.addEventListener('click', () => {
      const ids = getTargetOrders()
        .filter((o) => o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled')
        .map((o) => o.id);
      markOrdersStatus(ids, 'delivered');
      checkedOrderIds.clear();
      renderTable();
    });

    // Xuất CSV
    $('exportOrdersBtn')?.addEventListener('click', exportOrdersCsv);

    // Modal Chi tiết đơn hàng
    $('closeDetailModalBtn')?.addEventListener('click', closeDetailModal);
    $('orderDetailModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'orderDetailModal') closeDetailModal();
    });

    $('modalPrintBtn')?.addEventListener('click', () => {
      const order = orders.find((o) => o.id === detailModalOrderId);
      closeDetailModal();
      if (order) openInvoiceModal(order);
    });

    $('modalAdvanceStatusBtn')?.addEventListener('click', () => {
      const order = orders.find((o) => o.id === detailModalOrderId);
      if (!order) return;
      const next = order.orderStatus === 'pending' ? 'in_transit' : 'delivered';
      markOrdersStatus([order.id], next);
      closeDetailModal();
    });

    $('modalCancelOrderBtn')?.addEventListener('click', () => {
      const order = orders.find((o) => o.id === detailModalOrderId);
      if (!order) return;
      markOrdersStatus([order.id], 'cancelled');
      closeDetailModal();
    });

    $('modalDeleteOrderBtn')?.addEventListener('click', () => {
      const orderId = detailModalOrderId;
      closeDetailModal();
      if (orderId) openDeleteModal([orderId]);
    });

    // Modal Xác nhận xóa đơn hàng
    $('closeDeleteModalBtn')?.addEventListener('click', closeDeleteModal);
    $('cancelDeleteBtn')?.addEventListener('click', closeDeleteModal);
    $('deleteConfirmModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'deleteConfirmModal') closeDeleteModal();
    });
    $('confirmDeleteBtn')?.addEventListener('click', () => {
      const ids = [...pendingDeleteIds];
      closeDeleteModal();
      deleteOrders(ids);
    });

    // Modal Hóa đơn
    $('closeInvoiceModalBtn')?.addEventListener('click', closeInvoiceModal);
    $('cancelInvoiceBtn')?.addEventListener('click', closeInvoiceModal);
    $('invoiceModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'invoiceModal') closeInvoiceModal();
    });
    $('confirmPrintBtn')?.addEventListener('click', () => window.print());

    // Mobile sidebar & thông báo
    $('mobileMenuBtn')?.addEventListener('click', () => {
      $('adminSidebar')?.classList.toggle('is-open');
    });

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

  // ---------- Khởi tạo ----------
  document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
    bindEvents();
    renderMetricsAndTabs();
    renderTable();
  });
})();
