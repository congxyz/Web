/* CTTSHOP – Trang Tài khoản & Đơn hàng của tôi:
 * - Đồng bộ đơn hàng mới đặt từ checkout (localStorage 'lastOrder') và hiển thị lịch sử đơn hàng
 * - Lọc trạng thái đơn hàng, xem chi tiết / theo dõi vận đơn, mua lại (thêm vào 'cart'), hủy đơn đang xử lý
 * - Chuyển đổi giữa 5 mục tài khoản: Đơn hàng, Thông tin cá nhân, Sổ địa chỉ, Yêu thích, Bảo mật
 */
(function () {
  'use strict';

  var STORAGE_KEYS = {
    orders: 'ctt_account_orders',
    profile: 'ctt_account_profile',
    addresses: 'ctt_account_addresses',
    wishlist: 'ctt_account_wishlist',
    security: 'ctt_account_security',
    shipperComments: 'ctt_shipper_admin_comments',
    shipperIdentity: 'ctt_last_shipper_identity'
  };

  var SHIPPER_CATEGORY_LABELS = {
    update: 'Cập nhật giao hàng',
    delay: 'Trễ hẹn / Đổi lịch',
    unreachable: 'Không liên lạc được khách',
    issue: 'Sự cố hàng hóa / Địa chỉ',
    completed: 'Báo cáo hoàn tất'
  };

  var SECTION_LABELS = {
    orders: 'Tài khoản & Đơn hàng',
    profile: 'Thông tin cá nhân',
    addresses: 'Sổ địa chỉ',
    wishlist: 'Sản phẩm yêu thích',
    security: 'Bảo mật & đăng nhập'
  };

  var STATUS_META = {
    shipping: { label: 'Đang giao', className: 'order-status--shipping', step: 3 },
    delivered: { label: 'Đã giao', className: 'order-status--delivered', step: 4 },
    processing: { label: 'Đang xử lý', className: 'order-status--processing', step: 2 },
    cancelled: { label: 'Đã hủy', className: 'order-status--cancelled', step: 0 }
  };

  // ---------- Dữ liệu mặc định đồng bộ sản phẩm CTTSHOP ----------
  var DEFAULT_PROFILE = {
    fullName: 'Nguyễn Minh Anh',
    email: 'minhanh@gmail.com',
    phone: '0912 345 678',
    birthday: '1999-08-15',
    gender: 'Nữ'
  };

  var DEFAULT_ADDRESSES = [
    {
      id: 'addr-1',
      label: 'Nhà riêng',
      recipient: 'Nguyễn Minh Anh',
      phone: '0912 345 678',
      address: 'Số 125 Đường Nguyễn Trãi, Phường Thanh Xuân, Thành phố Hà Nội',
      isDefault: true
    },
    {
      id: 'addr-2',
      label: 'Văn phòng',
      recipient: 'Nguyễn Minh Anh',
      phone: '0912 345 678',
      address: 'Tầng 12, Tòa nhà Keangnam, Phường Yên Hòa, Thành phố Hà Nội',
      isDefault: false
    }
  ];

  var DEFAULT_ORDERS = [
    {
      code: '#CTT-260418',
      dateLabel: '12/12/2026',
      createdAt: '2026-12-12T09:30:00.000Z',
      status: 'shipping',
      statusNote: 'Dự kiến giao ngày 15/12/2026 · Đang trung chuyển tại kho Hà Nội',
      trackingCode: 'VN-CTT894210',
      recipient: 'Nguyễn Minh Anh',
      phone: '0912 345 678',
      address: 'Số 125 Đường Nguyễn Trãi, Phường Thanh Xuân, Thành phố Hà Nội',
      deliveryLabel: 'Giao hàng tiêu chuẩn (Miễn phí)',
      paymentLabel: 'Thẻ Visa / Mastercard',
      shippingFee: 0,
      subtotal: 59980000,
      total: 59980000,
      items: [
        {
          name: 'MacBook Air 13"',
          spec: 'Apple M5 · 16GB RAM · 512GB SSD · Đêm xanh thẳm',
          price: 27990000,
          qty: 1,
          img: 'https://ttcenter.com.vn/uploads/product/qpyjh8ry-2549-macbook-air-m5-13-inch-2026-10cpu-8gpu-16gb-512gb-new.jpg',
          stock: 10,
          source: 'laptop'
        },
        {
          name: 'iPhone 17 Pro',
          spec: '256GB · Cam vũ trụ · 6,3"',
          price: 31990000,
          qty: 1,
          img: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-256-gb.png',
          stock: 5,
          source: 'smartphone'
        }
      ]
    },
    {
      code: '#CTT-260309',
      dateLabel: '25/11/2026',
      createdAt: '2026-11-25T14:15:00.000Z',
      status: 'delivered',
      statusNote: 'Đã giao thành công ngày 28/11/2026 · Bảo hành chính hãng đến 28/11/2027',
      trackingCode: 'VN-CTT773105',
      recipient: 'Nguyễn Minh Anh',
      phone: '0912 345 678',
      address: 'Tầng 12, Tòa nhà Keangnam, Phường Yên Hòa, Thành phố Hà Nội',
      deliveryLabel: 'Giao hàng tiêu chuẩn (Miễn phí)',
      paymentLabel: 'Tài khoản ngân hàng (Vietcombank)',
      shippingFee: 0,
      subtotal: 22990000,
      total: 22990000,
      items: [
        {
          name: 'ASUS Zenbook 14 OLED',
          spec: 'Core Ultra 5 · 16GB RAM · 512GB SSD · 3K OLED',
          price: 22990000,
          qty: 1,
          img: 'https://ttcenter.com.vn/uploads/product/iixmc2wj-1909-asus-zenbook-14-oled-ux3405-2025-ultra-9-285h-ram-32gb-ssd-1tb-14-3k-oled-120hz-new.jpg',
          stock: 6,
          source: 'laptop'
        }
      ]
    },
    {
      code: '#CTT-260184',
      dateLabel: '11/10/2026',
      createdAt: '2026-10-11T10:05:00.000Z',
      status: 'delivered',
      statusNote: 'Đã giao thành công ngày 14/10/2026 · Bảo hành chính hãng đến 14/10/2027',
      trackingCode: 'VN-CTT612489',
      recipient: 'Nguyễn Minh Anh',
      phone: '0912 345 678',
      address: 'Số 125 Đường Nguyễn Trãi, Phường Thanh Xuân, Thành phố Hà Nội',
      deliveryLabel: 'Giao hàng hỏa tốc (50.000₫)',
      paymentLabel: 'Thanh toán khi nhận hàng (COD)',
      shippingFee: 50000,
      subtotal: 20500000,
      total: 20550000,
      items: [
        {
          name: 'Samsung Galaxy S26',
          spec: '12GB/256GB · Tím cobalt · 6,3"',
          price: 20500000,
          qty: 1,
          img: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-1.jpg',
          stock: 15,
          source: 'smartphone'
        }
      ]
    }
  ];

  var DEFAULT_WISHLIST = [
    {
      name: 'Dell XPS 13',
      tag: 'Cao cấp',
      spec: 'Core Ultra 7 · 16GB RAM · 512GB SSD',
      price: 32990000,
      oldPrice: 35990000,
      img: 'https://ttcenter.com.vn/uploads/product/g6fcd9op-3421-dell-xps-13-dx13260-2026-core-5-320-8gb-512gb-13-4-2-5k-touch-new.jpg',
      stock: 8,
      source: 'laptop'
    },
    {
      name: 'iPhone Air',
      tag: 'Siêu mỏng',
      spec: '256GB · Trắng mây · 6,5"',
      price: 22990000,
      oldPrice: 34999000,
      img: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone_air-3_2.jpg',
      stock: 8,
      source: 'smartphone'
    },
    {
      name: 'MacBook Pro 14"',
      tag: 'Pro',
      spec: 'Apple M4 Pro · 24GB RAM · 512GB SSD',
      price: 45990000,
      oldPrice: 49990000,
      img: 'https://ttcenter.com.vn/uploads/product/5kqgin1j-1887-macbook-pro-14inch-m2-pro-16gb-1tb-like-new.jpg',
      stock: 5,
      source: 'laptop'
    }
  ];

  var DEFAULT_SECURITY = {
    twoFactor: true,
    orderAlerts: true,
    promoEmails: false
  };

  var DEFAULT_SHIPPER_COMMENTS = {
    '#CTT-260418': [
      {
        id: 'sc-init-1',
        orderCode: '#CTT-260418',
        shipperName: 'Trần Quốc Huy',
        shipperCode: 'SHP-042',
        category: 'update',
        priority: 'normal',
        message: 'Đã nhận đủ 2 kiện hàng nguyên seal tại kho Thanh Xuân. Khách hẹn giao trong khung 14h–17h hôm nay, báo Admin nắm tiến độ.',
        createdAt: '2026-12-13T08:45:00.000Z',
        adminStatus: 'pending'
      }
    ],
    '#CTT-260309': [
      {
        id: 'sc-init-2',
        orderCode: '#CTT-260309',
        shipperName: 'Lê Minh Quân',
        shipperCode: 'SHP-019',
        category: 'completed',
        priority: 'normal',
        message: 'Đã giao trực tiếp cho khách tại sảnh tòa nhà Keangnam, khách kiểm tra ngoại quan hộp và ký xác nhận đầy đủ.',
        createdAt: '2026-11-28T15:20:00.000Z',
        adminStatus: 'acknowledged'
      }
    ]
  };

  var DEFAULT_SHIPPER_IDENTITY = {
    shipperName: 'Trần Quốc Huy',
    shipperCode: 'SHP-042'
  };

  var state = {
    activeSection: 'orders',
    statusFilter: 'all',
    orders: [],
    profile: null,
    addresses: [],
    wishlist: [],
    security: null,
    shipperComments: {},
    shipperIdentity: null
  };

  var toastTimer = null;

  // ---------- Tiện ích ----------
  function $(id) {
    return document.getElementById(id);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(n) {
    return (Number(n) || 0).toLocaleString('vi-VN') + '₫';
  }

  function slug(s) {
    return String(s || '').toLowerCase()
      .replace(/"/g, '')
      .replace(/\+/g, ' plus')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function detailUrl(name) {
    return './productdetail.html?id=' + encodeURIComponent(slug(name));
  }

  function formatDateVi(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      var dd = String(d.getDate()).padStart(2, '0');
      var mm = String(d.getMonth() + 1).padStart(2, '0');
      return dd + '/' + mm + '/' + d.getFullYear();
    } catch (e) {
      return '';
    }
  }

  function formatDateTimeVi(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      var dd = String(d.getDate()).padStart(2, '0');
      var mm = String(d.getMonth() + 1).padStart(2, '0');
      var hh = String(d.getHours()).padStart(2, '0');
      var mi = String(d.getMinutes()).padStart(2, '0');
      return dd + '/' + mm + '/' + d.getFullYear() + ' · ' + hh + ':' + mi;
    } catch (e) {
      return '';
    }
  }

  function getInitials(fullName) {
    var parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'CT';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function readStorage(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return JSON.parse(JSON.stringify(fallback));
      return JSON.parse(raw);
    } catch (e) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }

  function refreshIcons() {
    if (window.lucide) lucide.createIcons();
  }

  function showToast(msg) {
    var el = $('accountToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2600);
  }

  function updateHeaderCartBadge() {
    var cart = readStorage('cart', []);
    var totalQty = cart.reduce(function (sum, item) {
      return sum + (Number(item.qty) || 0);
    }, 0);
    document.querySelectorAll('#cartCount, .cart-count').forEach(function (el) {
      el.textContent = totalQty;
    });
  }

  function addItemsToCart(items) {
    var cart = readStorage('cart', []);
    items.forEach(function (prod) {
      var existing = cart.find(function (c) { return c.name === prod.name; });
      var addQty = Number(prod.qty) || 1;
      if (existing) {
        existing.qty = (Number(existing.qty) || 1) + addQty;
      } else {
        cart.push({
          name: prod.name,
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
    writeStorage('cart', cart);
    updateHeaderCartBadge();
  }

  // ---------- Đồng bộ đơn hàng mới đặt từ checkout.js ('lastOrder') ----------
  function formatCheckoutPayment(raw) {
    if (raw.payment === 'card') {
      return raw.cardSubMethod === 'paypal'
        ? 'Ví PayPal (' + (raw.paypalEmail || '') + ')'
        : 'Thẻ Visa / Mastercard';
    }
    if (raw.payment === 'bank') {
      return 'Tài khoản ngân hàng (' + (raw.bankName || 'Ngân hàng liên kết') + ')';
    }
    return 'Thanh toán khi nhận hàng (COD)';
  }

  // ---------- Shipper -> Admin Comment Service (sẵn sàng thay bằng API Backend) ----------
  // Sau này kết nối Backend: thay thân các hàm này bằng fetch GET/POST/DELETE /api/orders/:code/shipper-comments
  function getShipperComments(orderCode) {
    var list = state.shipperComments && state.shipperComments[orderCode];
    return Array.isArray(list) ? list : [];
  }

  function addShipperComment(orderCode, payload) {
    if (!state.shipperComments || typeof state.shipperComments !== 'object') {
      state.shipperComments = {};
    }
    if (!Array.isArray(state.shipperComments[orderCode])) {
      state.shipperComments[orderCode] = [];
    }
    var entry = {
      id: 'sc-' + Date.now(),
      orderCode: orderCode,
      shipperName: payload.shipperName,
      shipperCode: payload.shipperCode || '',
      category: payload.category || 'update',
      priority: payload.priority || 'normal',
      message: payload.message,
      createdAt: new Date().toISOString(),
      adminStatus: 'pending'
    };
    state.shipperComments[orderCode].unshift(entry);
    writeStorage(STORAGE_KEYS.shipperComments, state.shipperComments);

    state.shipperIdentity = {
      shipperName: payload.shipperName,
      shipperCode: payload.shipperCode || ''
    };
    writeStorage(STORAGE_KEYS.shipperIdentity, state.shipperIdentity);
    return entry;
  }

  function deleteShipperComment(orderCode, commentId) {
    var list = getShipperComments(orderCode);
    state.shipperComments[orderCode] = list.filter(function (c) { return c.id !== commentId; });
    writeStorage(STORAGE_KEYS.shipperComments, state.shipperComments);
  }

  function loadInitialState() {
    state.profile = readStorage(STORAGE_KEYS.profile, DEFAULT_PROFILE);
    state.addresses = readStorage(STORAGE_KEYS.addresses, DEFAULT_ADDRESSES);
    state.wishlist = readStorage(STORAGE_KEYS.wishlist, DEFAULT_WISHLIST);
    state.security = readStorage(STORAGE_KEYS.security, DEFAULT_SECURITY);
    state.orders = readStorage(STORAGE_KEYS.orders, DEFAULT_ORDERS);
    state.shipperComments = readStorage(STORAGE_KEYS.shipperComments, DEFAULT_SHIPPER_COMMENTS);
    state.shipperIdentity = readStorage(STORAGE_KEYS.shipperIdentity, DEFAULT_SHIPPER_IDENTITY);

    // Nếu người dùng vừa đặt hàng ở trang checkout.html, tự động ghép vào danh sách đơn
    var lastOrder = readStorage('lastOrder', null);
    if (lastOrder && lastOrder.code && Array.isArray(lastOrder.items) && lastOrder.items.length > 0) {
      var exists = state.orders.some(function (o) { return o.code === lastOrder.code; });
      if (!exists) {
        var dateText = formatDateVi(lastOrder.createdAt) || 'Hôm nay';
        var deliveryText = lastOrder.delivery === 'express'
          ? 'Giao hàng hỏa tốc (' + money(lastOrder.shippingFee || 50000) + ')'
          : 'Giao hàng tiêu chuẩn (Miễn phí)';
        var normalized = {
          code: lastOrder.code,
          dateLabel: dateText,
          createdAt: lastOrder.createdAt || new Date().toISOString(),
          status: 'processing',
          statusNote: 'Đơn hàng mới đặt thành công · Đang chờ CTTSHOP đóng gói và bàn giao vận chuyển',
          trackingCode: 'VN-' + String(lastOrder.code).replace(/[^A-Z0-9]/gi, ''),
          recipient: lastOrder.fullName || state.profile.fullName,
          phone: lastOrder.phone || state.profile.phone,
          address: lastOrder.fullAddress || '',
          deliveryLabel: deliveryText,
          paymentLabel: formatCheckoutPayment(lastOrder),
          shippingFee: Number(lastOrder.shippingFee) || 0,
          subtotal: Number(lastOrder.subtotal) || 0,
          total: Number(lastOrder.total) || 0,
          items: lastOrder.items.map(function (it) {
            return {
              name: it.name,
              spec: it.spec || '',
              price: Number(it.price) || 0,
              oldPrice: it.oldPrice || null,
              qty: Number(it.qty) || 1,
              img: it.img || '',
              stock: it.stock || 5,
              source: it.source || 'checkout'
            };
          })
        };
        state.orders.unshift(normalized);
        writeStorage(STORAGE_KEYS.orders, state.orders);
      }

      // Nếu địa chỉ thanh toán chưa có trong sổ địa chỉ, tự lưu thêm
      if (lastOrder.fullAddress) {
        var addrExists = state.addresses.some(function (a) {
          return a.address.toLowerCase() === lastOrder.fullAddress.toLowerCase();
        });
        if (!addrExists) {
          state.addresses.unshift({
            id: 'addr-' + Date.now(),
            label: 'Địa chỉ đặt hàng gần nhất',
            recipient: lastOrder.fullName || state.profile.fullName,
            phone: lastOrder.phone || state.profile.phone,
            address: lastOrder.fullAddress,
            isDefault: false
          });
          writeStorage(STORAGE_KEYS.addresses, state.addresses);
        }
      }
    }
  }

  // ---------- Render Sidebar Profile ----------
  function renderSidebarProfile() {
    var avatarEl = $('sidebarAvatar');
    var nameEl = $('sidebarName');
    var emailEl = $('sidebarEmail');

    if (avatarEl) avatarEl.textContent = getInitials(state.profile.fullName);
    if (nameEl) nameEl.textContent = state.profile.fullName;
    if (emailEl) emailEl.textContent = state.profile.email;
  }

  // ---------- Render Section 1: Đơn hàng của tôi ----------
  function orderProductHtml(item) {
    var qty = Number(item.qty) || 1;
    var url = detailUrl(item.name);
    return (
      '<div class="purchased-product">' +
      '  <a href="' + url + '" class="product-thumb">' +
      '    <img src="' + esc(item.img) + '" alt="' + esc(item.name) + '" loading="lazy" />' +
      '  </a>' +
      '  <div class="purchase-info">' +
      '    <a href="' + url + '" class="purchase-info__name">' + esc(item.name) + '</a>' +
      '    <span class="purchase-info__meta">' + esc(item.spec || 'Chính hãng CTTSHOP') + '</span>' +
      '    <span class="purchase-info__meta">Số lượng: ' + qty + ' · ' + money(item.price) + '</span>' +
      '  </div>' +
      '</div>'
    );
  }

  function orderCardHtml(order) {
    var meta = STATUS_META[order.status] || STATUS_META.processing;
    var totalQty = order.items.reduce(function (s, it) { return s + (Number(it.qty) || 1); }, 0);
    var gridClass = order.items.length === 1 ? 'ordered-products ordered-products--single' : 'ordered-products';
    var primaryBtnText = (order.status === 'shipping' || order.status === 'processing') ? 'Theo dõi' : 'Chi tiết';
    var secondaryLinkText = order.status === 'delivered' ? 'Mua lại' : 'Xem chi tiết';
    var secondaryAction = order.status === 'delivered' ? 'reorder' : 'detail';
    var shipperNotes = getShipperComments(order.code);
    var hasUrgentNote = shipperNotes.some(function (c) {
      return c.priority === 'urgent' && c.adminStatus !== 'acknowledged';
    });
    var shipperPillLabel = shipperNotes.length > 0
      ? shipperNotes.length + ' ghi chú Shipper'
      : 'Ghi chú Shipper';

    return (
      '<article class="order-card" data-order-code="' + esc(order.code) + '">' +
      '  <div class="order-meta">' +
      '    <div class="order-number">' +
      '      <span class="order-number__code">Đơn hàng ' + esc(order.code) + '</span>' +
      '      <span class="order-number__date">Đặt ngày ' + esc(order.dateLabel) + ' · ' + totalQty + ' sản phẩm</span>' +
      '    </div>' +
      '    <div class="order-total">' +
      '      <span class="order-total__label">Tổng thanh toán</span>' +
      '      <span class="order-total__value">' + money(order.total) + '</span>' +
      '    </div>' +
      '    <span class="order-status ' + meta.className + '">' + esc(meta.label) + '</span>' +
      '  </div>' +
      '  <div class="account-divider"></div>' +
      '  <div class="' + gridClass + '">' +
      order.items.map(orderProductHtml).join('') +
      '  </div>' +
      '  <div class="order-footer">' +
      '    <p class="order-footer__note">' + esc(order.statusNote) + '</p>' +
      '    <button type="button" class="order-shipper-pill' + (hasUrgentNote ? ' order-shipper-pill--urgent' : '') + '" data-order-action="shipper-notes" data-code="' + esc(order.code) + '" title="Xem và gửi ghi chú từ Shipper tới Admin">' +
      '      <i data-lucide="truck"></i>' +
      '      <span>' + shipperPillLabel + '</span>' +
      '    </button>' +
      '    <button type="button" class="order-footer__link" data-order-action="' + secondaryAction + '" data-code="' + esc(order.code) + '">' + secondaryLinkText + '</button>' +
      '    <button type="button" class="account-action-btn" data-order-action="detail" data-code="' + esc(order.code) + '">' +
      '      <i data-lucide="arrow-right"></i>' +
      '      <span>' + primaryBtnText + '</span>' +
      '    </button>' +
      '  </div>' +
      '</article>'
    );
  }

  function renderOrders() {
    var container = $('ordersList');
    if (!container) return;

    var filtered = state.orders.filter(function (order) {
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

  // ---------- Render khối Ghi chú từ Shipper gửi Admin trong Modal ----------
  function shipperCommentItemHtml(comment) {
    var catLabel = SHIPPER_CATEGORY_LABELS[comment.category] || 'Cập nhật giao hàng';
    var isUrgent = comment.priority === 'urgent';
    var isAck = comment.adminStatus === 'acknowledged';
    var adminBadgeClass = isAck ? 'shipper-tag--acknowledged' : 'shipper-tag--pending';
    var adminBadgeText = isAck ? 'Admin đã tiếp nhận' : 'Chờ Admin xem';
    var timeLabel = formatDateTimeVi(comment.createdAt) || 'Vừa xong';

    return (
      '<article class="shipper-comment' + (isUrgent ? ' shipper-comment--urgent' : '') + '">' +
      '  <div class="shipper-comment__top">' +
      '    <div class="shipper-comment__author">' +
      '      <span class="shipper-comment__avatar" aria-hidden="true">' + esc(getInitials(comment.shipperName)) + '</span>' +
      '      <span class="shipper-comment__name">' + esc(comment.shipperName) +
      (comment.shipperCode ? ' <span class="shipper-comment__code">(' + esc(comment.shipperCode) + ')</span>' : '') +
      '      </span>' +
      '    </div>' +
      '    <div class="shipper-comment__badges">' +
      '      <span class="shipper-tag shipper-tag--category">' + esc(catLabel) + '</span>' +
      (isUrgent ? '<span class="shipper-tag shipper-tag--urgent">Khẩn cấp</span>' : '') +
      '      <span class="shipper-tag ' + adminBadgeClass + '">' + adminBadgeText + '</span>' +
      '    </div>' +
      '  </div>' +
      '  <p class="shipper-comment__message">' + esc(comment.message) + '</p>' +
      '  <div class="shipper-comment__foot">' +
      '    <span>Gửi tới Admin · ' + esc(timeLabel) + '</span>' +
      '    <button type="button" class="shipper-comment__delete" data-shipper-delete="' + esc(comment.id) + '" data-order-code="' + esc(comment.orderCode) + '">Xóa</button>' +
      '  </div>' +
      '</article>'
    );
  }

  function renderShipperCommentsList(orderCode) {
    var comments = getShipperComments(orderCode);
    var listEl = $('shipperCommentsList');
    var countEl = $('shipperNotesCount');
    if (countEl) {
      countEl.textContent = comments.length + ' ghi chú';
    }
    if (!listEl) return;
    if (comments.length === 0) {
      listEl.innerHTML =
        '<div class="shipper-notes__empty">Chưa có ghi chú nào từ shipper gửi đến Admin cho đơn hàng này.</div>';
    } else {
      listEl.innerHTML = comments.map(shipperCommentItemHtml).join('');
    }
  }

  function shipperNotesSectionHtml(order) {
    var comments = getShipperComments(order.code);
    var identity = state.shipperIdentity || DEFAULT_SHIPPER_IDENTITY;
    var listHtml = comments.length === 0
      ? '<div class="shipper-notes__empty">Chưa có ghi chú nào từ shipper gửi đến Admin cho đơn hàng này.</div>'
      : comments.map(shipperCommentItemHtml).join('');

    return (
      '<section class="shipper-notes" id="shipperNotesSection" aria-label="Ghi chú từ Shipper gửi Admin">' +
      '  <div class="shipper-notes__head">' +
      '    <div>' +
      '      <h4 class="shipper-notes__title"><i data-lucide="truck"></i><span>Ghi chú Shipper gửi Admin</span></h4>' +
      '      <p class="shipper-notes__sub">Báo cáo tiến độ giao nhận hoặc sự cố phát sinh của đơn ' + esc(order.code) + ' trực tiếp cho quản trị viên.</p>' +
      '    </div>' +
      '    <span class="shipper-notes__count" id="shipperNotesCount">' + comments.length + ' ghi chú</span>' +
      '  </div>' +
      '  <div class="shipper-notes__list" id="shipperCommentsList">' + listHtml + '</div>' +
      '  <form class="shipper-note-form" id="shipperNoteForm" data-order-code="' + esc(order.code) + '" novalidate>' +
      '    <span class="shipper-note-form__heading">Gửi báo cáo / ghi chú mới đến Admin</span>' +
      '    <div class="form-grid-2">' +
      '      <div class="form-field">' +
      '        <label for="shipperNameInput">Tên shipper</label>' +
      '        <input type="text" id="shipperNameInput" value="' + esc(identity.shipperName || '') + '" placeholder="Ví dụ: Trần Quốc Huy" required />' +
      '      </div>' +
      '      <div class="form-field">' +
      '        <label for="shipperCodeInput">Mã shipper</label>' +
      '        <input type="text" id="shipperCodeInput" value="' + esc(identity.shipperCode || '') + '" placeholder="Ví dụ: SHP-042" />' +
      '      </div>' +
      '      <div class="form-field">' +
      '        <label for="shipperCategorySelect">Phân loại báo cáo</label>' +
      '        <select id="shipperCategorySelect">' +
      '          <option value="update">Cập nhật giao hàng</option>' +
      '          <option value="delay">Trễ hẹn / Đổi lịch</option>' +
      '          <option value="unreachable">Không liên lạc được khách</option>' +
      '          <option value="issue">Sự cố hàng hóa / Địa chỉ</option>' +
      '          <option value="completed">Báo cáo hoàn tất</option>' +
      '        </select>' +
      '      </div>' +
      '      <div class="form-field">' +
      '        <label for="shipperPrioritySelect">Mức độ ưu tiên</label>' +
      '        <select id="shipperPrioritySelect">' +
      '          <option value="normal">Bình thường</option>' +
      '          <option value="urgent">Khẩn cấp (Cần Admin xử lý ngay)</option>' +
      '        </select>' +
      '      </div>' +
      '    </div>' +
      '    <div class="form-field">' +
      '      <label for="shipperMessageInput">Nội dung gửi Admin</label>' +
      '      <textarea id="shipperMessageInput" maxlength="500" placeholder="Nhập tình trạng giao hàng, lý do hẹn lại hoặc vấn đề cần Admin hỗ trợ..." required></textarea>' +
      '    </div>' +
      '    <div class="shipper-note-form__bottom">' +
      '      <span class="shipper-note-form__hint" id="shipperCharCount">0 / 500 ký tự · Lưu theo mã đơn hàng</span>' +
      '      <button type="submit" class="account-btn-primary">' +
      '        <i data-lucide="send"></i><span>Gửi đến Admin</span>' +
      '      </button>' +
      '    </div>' +
      '  </form>' +
      '</section>'
    );
  }

  // ---------- Modal Chi tiết & Theo dõi đơn hàng ----------
  function openOrderModal(code, focusShipperNotes) {
    var order = state.orders.find(function (o) { return o.code === code; });
    if (!order) return;

    var meta = STATUS_META[order.status] || STATUS_META.processing;
    var modal = $('orderModal');
    var titleEl = $('orderModalTitle');
    var subEl = $('orderModalSubtitle');
    var bodyEl = $('orderModalBody');

    if (titleEl) titleEl.textContent = 'Đơn hàng ' + order.code;
    if (subEl) subEl.textContent = 'Đặt ngày ' + order.dateLabel + ' · Mã vận đơn: ' + (order.trackingCode || 'Đang cập nhật');

    var stepNames = ['Đã đặt hàng', 'Đã xác nhận', 'Đang vận chuyển', 'Đã giao hàng'];
    var trackerHtml = '';
    if (order.status === 'cancelled') {
      trackerHtml =
        '<div class="account-empty" style="padding:18px;border-style:solid;background:#FEF2F2;border-color:#FECACA;color:#991B1B;">' +
        '  <strong style="font-size:13px;">Đơn hàng này đã bị hủy</strong>' +
        '  <span style="font-size:12px;">Bạn vẫn có thể bấm "Mua lại đơn này" để thêm nhanh sản phẩm vào giỏ hàng.</span>' +
        '</div>';
    } else {
      trackerHtml =
        '<div class="tracking-steps">' +
        stepNames.map(function (label, idx) {
          var stepIndex = idx + 1;
          var cls = stepIndex < meta.step ? 'done' : (stepIndex === meta.step ? 'current' : '');
          var dotContent = stepIndex <= meta.step ? '<i data-lucide="check"></i>' : String(stepIndex);
          return (
            '<div class="tracking-step ' + cls + '">' +
            '  <span class="tracking-step__dot">' + dotContent + '</span>' +
            '  <span class="tracking-step__label">' + label + '</span>' +
            '</div>'
          );
        }).join('') +
        '</div>';
    }

    var canCancel = order.status === 'processing' || order.status === 'shipping';

    bodyEl.innerHTML =
      trackerHtml +
      '<div class="modal-info-grid">' +
      '  <div class="modal-info-item"><span>Người nhận</span><strong>' + esc(order.recipient) + ' · ' + esc(order.phone) + '</strong></div>' +
      '  <div class="modal-info-item"><span>Trạng thái</span><strong>' + esc(meta.label) + '</strong></div>' +
      '  <div class="modal-info-item"><span>Địa chỉ giao hàng</span><strong>' + esc(order.address || 'Chưa cập nhật') + '</strong></div>' +
      '  <div class="modal-info-item"><span>Thanh toán &amp; Vận chuyển</span><strong>' + esc(order.paymentLabel) + ' · ' + esc(order.deliveryLabel) + '</strong></div>' +
      '</div>' +
      '<div class="modal-items">' +
      order.items.map(orderProductHtml).join('') +
      '</div>' +
      '<div class="modal-summary">' +
      '  <div class="modal-summary__row"><span>Tạm tính</span><span>' + money(order.subtotal) + '</span></div>' +
      '  <div class="modal-summary__row"><span>Phí vận chuyển</span><span>' + (order.shippingFee > 0 ? money(order.shippingFee) : 'Miễn phí') + '</span></div>' +
      '  <div class="modal-summary__row modal-summary__row--total"><span>Tổng thanh toán</span><span>' + money(order.total) + '</span></div>' +
      '</div>' +
      shipperNotesSectionHtml(order) +
      '<div class="account-modal__footer">' +
      (canCancel
        ? '<button type="button" class="account-action-btn account-action-btn--danger" data-modal-cancel="' + esc(order.code) + '">Hủy đơn hàng</button>'
        : '') +
      '  <button type="button" class="account-btn-primary" data-modal-reorder="' + esc(order.code) + '">' +
      '    <i data-lucide="shopping-bag"></i><span>Mua lại đơn này</span>' +
      '  </button>' +
      '</div>';

    modal.hidden = false;
    refreshIcons();

    if (focusShipperNotes) {
      var notesSection = $('shipperNotesSection');
      if (notesSection) {
        notesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      var msgInput = $('shipperMessageInput');
      if (msgInput) {
        setTimeout(function () { msgInput.focus(); }, 180);
      }
    }
  }

  function closeOrderModal() {
    var modal = $('orderModal');
    if (modal) modal.hidden = true;
  }

  // ---------- Render Section 2: Thông tin cá nhân ----------
  function renderProfile() {
    var statsEl = $('accountStats');
    if (statsEl) {
      var shippingCount = state.orders.filter(function (o) {
        return o.status === 'shipping' || o.status === 'processing';
      }).length;
      statsEl.innerHTML =
        '<div class="stat-card"><span class="stat-card__label">Tổng đơn hàng</span><strong class="stat-card__value">' + state.orders.length + '</strong></div>' +
        '<div class="stat-card"><span class="stat-card__label">Đang vận chuyển / xử lý</span><strong class="stat-card__value">' + shippingCount + '</strong></div>' +
        '<div class="stat-card"><span class="stat-card__label">Sản phẩm yêu thích</span><strong class="stat-card__value">' + state.wishlist.length + '</strong></div>';
    }

    if ($('profileName')) $('profileName').value = state.profile.fullName || '';
    if ($('profileEmail')) $('profileEmail').value = state.profile.email || '';
    if ($('profilePhone')) $('profilePhone').value = state.profile.phone || '';
    if ($('profileBirthday')) $('profileBirthday').value = state.profile.birthday || '';
    if ($('profileGender')) $('profileGender').value = state.profile.gender || 'Nữ';
  }

  // ---------- Render Section 3: Sổ địa chỉ ----------
  function renderAddresses() {
    var listEl = $('addressList');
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

    listEl.innerHTML = state.addresses.map(function (addr) {
      return (
        '<article class="address-card' + (addr.isDefault ? ' address-card--default' : '') + '">' +
        '  <div class="address-card__top">' +
        '    <span class="address-card__label"><i data-lucide="map-pin"></i>' + esc(addr.label) + '</span>' +
        (addr.isDefault ? '<span class="order-status order-status--shipping">Mặc định</span>' : '') +
        '  </div>' +
        '  <div class="address-card__body">' +
        '    <span class="address-card__recipient">' + esc(addr.recipient) + ' · ' + esc(addr.phone) + '</span>' +
        '    <span>' + esc(addr.address) + '</span>' +
        '  </div>' +
        '  <div class="address-card__actions">' +
        (!addr.isDefault
          ? '<button type="button" class="order-footer__link" data-addr-default="' + esc(addr.id) + '">Đặt làm mặc định</button>'
          : '<span style="font-size:11px;color:var(--muted);">Địa chỉ nhận hàng ưu tiên</span>') +
        (state.addresses.length > 1
          ? '<button type="button" class="order-footer__link" style="color:var(--muted);margin-left:auto;" data-addr-delete="' + esc(addr.id) + '">Xóa</button>'
          : '') +
        '  </div>' +
        '</article>'
      );
    }).join('');

    refreshIcons();
  }

  // ---------- Render Section 4: Sản phẩm yêu thích ----------
  function renderWishlist() {
    var gridEl = $('wishlistGrid');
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

    gridEl.innerHTML = state.wishlist.map(function (item, idx) {
      var url = detailUrl(item.name);
      return (
        '<article class="wish-card">' +
        '  <div class="wish-card__top">' +
        '    <span class="order-status order-status--shipping">' + esc(item.tag || 'Yêu thích') + '</span>' +
        '    <button type="button" class="wish-card__remove" data-wish-remove="' + idx + '" aria-label="Bỏ khỏi yêu thích">' +
        '      <i data-lucide="trash-2"></i>' +
        '    </button>' +
        '  </div>' +
        '  <a href="' + url + '" class="wish-card__img">' +
        '    <img src="' + esc(item.img) + '" alt="' + esc(item.name) + '" loading="lazy" />' +
        '  </a>' +
        '  <a href="' + url + '" class="wish-card__name">' + esc(item.name) + '</a>' +
        '  <p class="wish-card__spec">' + esc(item.spec) + '</p>' +
        '  <div class="wish-card__price">' +
        money(item.price) +
        (item.oldPrice ? '<del>' + money(item.oldPrice) + '</del>' : '') +
        '  </div>' +
        '  <button type="button" class="account-btn-primary" style="width:100%;" data-wish-add="' + idx + '">' +
        '    <i data-lucide="shopping-bag"></i><span>Thêm vào giỏ</span>' +
        '  </button>' +
        '</article>'
      );
    }).join('');

    refreshIcons();
  }

  // ---------- Render Section 5: Bảo mật ----------
  function renderSecurity() {
    document.querySelectorAll('#securitySwitches input[data-pref]').forEach(function (input) {
      var key = input.getAttribute('data-pref');
      input.checked = Boolean(state.security[key]);
    });
  }

  // ---------- Chuyển tab tài khoản ----------
  function switchSection(section) {
    if (!SECTION_LABELS[section]) section = 'orders';
    state.activeSection = section;

    document.querySelectorAll('.account-destination').forEach(function (btn) {
      var active = btn.getAttribute('data-section') === section;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    document.querySelectorAll('.account-panel').forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-panel') !== section;
    });

    var bc = $('breadcrumbSection');
    if (bc) bc.textContent = SECTION_LABELS[section];

    if (section === 'profile') renderProfile();
    if (section === 'addresses') renderAddresses();
    if (section === 'wishlist') renderWishlist();
    if (section === 'security') renderSecurity();

    refreshIcons();
  }

  // ---------- Gắn sự kiện ----------
  function bindEvents() {
    // Điều hướng sidebar
    document.querySelectorAll('.account-destination').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchSection(btn.getAttribute('data-section'));
      });
    });

    // Bộ lọc trạng thái đơn hàng
    var filterEl = $('orderStatusFilter');
    if (filterEl) {
      filterEl.addEventListener('change', function () {
        state.statusFilter = filterEl.value;
        renderOrders();
      });
    }

    // Event delegation toàn trang cho đơn hàng, địa chỉ, yêu thích, modal
    document.addEventListener('click', function (e) {
      // Xem chi tiết / Ghi chú Shipper / Mua lại từ order card
      var orderBtn = e.target.closest('[data-order-action]');
      if (orderBtn) {
        var action = orderBtn.getAttribute('data-order-action');
        var code = orderBtn.getAttribute('data-code');
        if (action === 'detail') {
          openOrderModal(code, false);
        } else if (action === 'shipper-notes') {
          openOrderModal(code, true);
        } else if (action === 'reorder') {
          var targetOrder = state.orders.find(function (o) { return o.code === code; });
          if (targetOrder) {
            addItemsToCart(targetOrder.items);
            showToast('Đã thêm sản phẩm từ đơn ' + code + ' vào giỏ hàng.');
          }
        }
        return;
      }

      // Xóa ghi chú Shipper -> Admin trong modal
      var delShipperBtn = e.target.closest('[data-shipper-delete]');
      if (delShipperBtn) {
        var commentId = delShipperBtn.getAttribute('data-shipper-delete');
        var orderCode = delShipperBtn.getAttribute('data-order-code');
        deleteShipperComment(orderCode, commentId);
        renderShipperCommentsList(orderCode);
        renderOrders();
        showToast('Đã xóa ghi chú shipper.');
        return;
      }

      // Đóng modal đơn hàng
      if (e.target.closest('[data-close-modal]')) {
        closeOrderModal();
        return;
      }

      // Mua lại trong modal
      var modalReorder = e.target.closest('[data-modal-reorder]');
      if (modalReorder) {
        var rCode = modalReorder.getAttribute('data-modal-reorder');
        var rOrder = state.orders.find(function (o) { return o.code === rCode; });
        if (rOrder) {
          addItemsToCart(rOrder.items);
          closeOrderModal();
          showToast('Đã thêm sản phẩm từ đơn ' + rCode + ' vào giỏ hàng.');
        }
        return;
      }

      // Hủy đơn hàng trong modal
      var modalCancel = e.target.closest('[data-modal-cancel]');
      if (modalCancel) {
        var cCode = modalCancel.getAttribute('data-modal-cancel');
        var cOrder = state.orders.find(function (o) { return o.code === cCode; });
        if (cOrder) {
          cOrder.status = 'cancelled';
          cOrder.statusNote = 'Đơn hàng đã được hủy theo yêu cầu của bạn.';
          writeStorage(STORAGE_KEYS.orders, state.orders);
          renderOrders();
          renderProfile();
          closeOrderModal();
          showToast('Đã hủy đơn hàng ' + cCode + '.');
        }
        return;
      }

      // Đặt địa chỉ mặc định
      var defaultAddrBtn = e.target.closest('[data-addr-default]');
      if (defaultAddrBtn) {
        var addrId = defaultAddrBtn.getAttribute('data-addr-default');
        state.addresses.forEach(function (a) {
          a.isDefault = a.id === addrId;
        });
        writeStorage(STORAGE_KEYS.addresses, state.addresses);
        renderAddresses();
        showToast('Đã cập nhật địa chỉ giao hàng mặc định.');
        return;
      }

      // Xóa địa chỉ
      var delAddrBtn = e.target.closest('[data-addr-delete]');
      if (delAddrBtn) {
        var delId = delAddrBtn.getAttribute('data-addr-delete');
        var removed = state.addresses.find(function (a) { return a.id === delId; });
        state.addresses = state.addresses.filter(function (a) { return a.id !== delId; });
        if (removed && removed.isDefault && state.addresses.length > 0) {
          state.addresses[0].isDefault = true;
        }
        writeStorage(STORAGE_KEYS.addresses, state.addresses);
        renderAddresses();
        showToast('Đã xóa địa chỉ khỏi sổ địa chỉ.');
        return;
      }

      // Thêm sản phẩm yêu thích vào giỏ hàng
      var wishAdd = e.target.closest('[data-wish-add]');
      if (wishAdd) {
        var wIdx = parseInt(wishAdd.getAttribute('data-wish-add'), 10);
        var wItem = state.wishlist[wIdx];
        if (wItem) {
          addItemsToCart([wItem]);
          showToast('Đã thêm ' + wItem.name + ' vào giỏ hàng.');
        }
        return;
      }

      // Bỏ sản phẩm yêu thích
      var wishRemove = e.target.closest('[data-wish-remove]');
      if (wishRemove) {
        var rIdx = parseInt(wishRemove.getAttribute('data-wish-remove'), 10);
        var removedItem = state.wishlist[rIdx];
        state.wishlist.splice(rIdx, 1);
        writeStorage(STORAGE_KEYS.wishlist, state.wishlist);
        renderWishlist();
        renderProfile();
        if (removedItem) showToast('Đã bỏ ' + removedItem.name + ' khỏi danh sách yêu thích.');
        return;
      }

      // Đóng modal đăng xuất
      if (e.target.closest('[data-close-signout]')) {
        var soModal = $('signOutModal');
        if (soModal) soModal.hidden = true;
        return;
      }
    });

    // Đếm ký tự & gửi form Shipper -> Admin bên trong modal đơn hàng
    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'shipperMessageInput') {
        var counter = $('shipperCharCount');
        if (counter) {
          counter.textContent = e.target.value.length + ' / 500 ký tự · Lưu theo mã đơn hàng';
        }
      }
    });

    document.addEventListener('submit', function (e) {
      var form = e.target;
      if (!form || form.id !== 'shipperNoteForm') return;
      e.preventDefault();

      var orderCode = form.getAttribute('data-order-code');
      var shipperName = ($('shipperNameInput').value || '').trim();
      var shipperCode = ($('shipperCodeInput').value || '').trim();
      var category = $('shipperCategorySelect').value || 'update';
      var priority = $('shipperPrioritySelect').value || 'normal';
      var message = ($('shipperMessageInput').value || '').trim();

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

      addShipperComment(orderCode, {
        shipperName: shipperName,
        shipperCode: shipperCode,
        category: category,
        priority: priority,
        message: message
      });

      $('shipperMessageInput').value = '';
      var counter = $('shipperCharCount');
      if (counter) counter.textContent = '0 / 500 ký tự · Lưu theo mã đơn hàng';

      renderShipperCommentsList(orderCode);
      renderOrders();
      refreshIcons();
      showToast('Đã gửi ghi chú từ shipper tới Admin cho đơn ' + orderCode + '.');
    });

    // Lưu thông tin cá nhân
    var profileForm = $('profileForm');
    if (profileForm) {
      profileForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var fullName = ($('profileName').value || '').trim();
        var email = ($('profileEmail').value || '').trim();
        if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showToast('Vui lòng nhập đầy đủ họ tên và email hợp lệ.');
          return;
        }
        state.profile = {
          fullName: fullName,
          email: email,
          phone: ($('profilePhone').value || '').trim(),
          birthday: $('profileBirthday').value || '',
          gender: $('profileGender').value || 'Khác'
        };
        writeStorage(STORAGE_KEYS.profile, state.profile);
        renderSidebarProfile();
        showToast('Đã lưu thông tin cá nhân của bạn.');
      });
    }

    // Thêm địa chỉ mới
    var toggleAddrBtn = $('toggleAddressFormBtn');
    var cancelAddrBtn = $('cancelAddressFormBtn');
    var addressForm = $('addressForm');
    if (toggleAddrBtn && addressForm) {
      toggleAddrBtn.addEventListener('click', function () {
        addressForm.hidden = !addressForm.hidden;
        if (!addressForm.hidden && $('addrRecipient') && !$('addrRecipient').value) {
          $('addrRecipient').value = state.profile.fullName || '';
          $('addrPhone').value = state.profile.phone || '';
        }
      });
    }
    if (cancelAddrBtn && addressForm) {
      cancelAddrBtn.addEventListener('click', function () {
        addressForm.reset();
        addressForm.hidden = true;
      });
    }
    if (addressForm) {
      addressForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var label = ($('addrLabel').value || '').trim();
        var recipient = ($('addrRecipient').value || '').trim();
        var phone = ($('addrPhone').value || '').trim();
        var address = ($('addrFull').value || '').trim();
        var isDefault = $('addrDefault').checked;

        if (!label || !recipient || !phone || !address) {
          showToast('Vui lòng điền đầy đủ thông tin địa chỉ giao hàng.');
          return;
        }

        if (isDefault) {
          state.addresses.forEach(function (a) { a.isDefault = false; });
        }

        state.addresses.unshift({
          id: 'addr-' + Date.now(),
          label: label,
          recipient: recipient,
          phone: phone,
          address: address,
          isDefault: isDefault || state.addresses.length === 0
        });

        writeStorage(STORAGE_KEYS.addresses, state.addresses);
        addressForm.reset();
        addressForm.hidden = true;
        renderAddresses();
        showToast('Đã thêm địa chỉ giao hàng mới.');
      });
    }

    // Đổi mật khẩu
    var passwordForm = $('passwordForm');
    if (passwordForm) {
      passwordForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var cur = $('currentPassword').value;
        var next = $('newPassword').value;
        var confirm = $('confirmNewPassword').value;

        if (!cur) {
          showToast('Vui lòng nhập mật khẩu hiện tại.');
          return;
        }
        if (next.length < 8) {
          showToast('Mật khẩu mới cần có ít nhất 8 ký tự.');
          return;
        }
        if (next !== confirm) {
          showToast('Mật khẩu xác nhận chưa khớp.');
          return;
        }
        passwordForm.reset();
        showToast('Đã cập nhật mật khẩu thành công.');
      });
    }

    // Tùy chọn bảo mật
    var secWrap = $('securitySwitches');
    if (secWrap) {
      secWrap.addEventListener('change', function (e) {
        var input = e.target;
        if (!input || !input.matches('input[data-pref]')) return;
        var key = input.getAttribute('data-pref');
        state.security[key] = input.checked;
        writeStorage(STORAGE_KEYS.security, state.security);
        showToast('Đã cập nhật tùy chọn bảo mật.');
      });
    }

    // Nút đăng xuất
    var signOutBtn = $('signOutBtn');
    if (signOutBtn) {
      signOutBtn.addEventListener('click', function () {
        var soModal = $('signOutModal');
        if (soModal) {
          soModal.hidden = false;
          refreshIcons();
        }
      });
    }

    // Nhấn Escape để đóng modal
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeOrderModal();
        var soModal = $('signOutModal');
        if (soModal) soModal.hidden = true;
      }
    });
  }

  // ---------- Khởi tạo ----------
  function init() {
    loadInitialState();
    renderSidebarProfile();
    renderOrders();
    renderProfile();
    renderAddresses();
    renderWishlist();
    renderSecurity();
    bindEvents();
    updateHeaderCartBadge();

    // Hỗ trợ mở trực tiếp tab qua ?tab=... hoặc #...
    var params = new URLSearchParams(window.location.search);
    var requestedTab = params.get('tab') || window.location.hash.replace('#', '');
    if (requestedTab && SECTION_LABELS[requestedTab]) {
      switchSection(requestedTab);
    }

    refreshIcons();
  }

  init();
})();
