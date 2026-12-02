/* CTTSHOP – Giỏ hàng: đọc localStorage, render danh sách, tăng/giảm/xóa sản phẩm. */
(function () {
  'use strict';

  // ---------- Tiện ích ----------
  function money(n) {
    return n.toLocaleString('vi-VN') + '₫';
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
  }

  function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
  }

  // ---------- Cập nhật số lượng hiển thị ----------
  function updateCartCount(cart) {
    var totalQty = cart.reduce(function (s, item) { return s + (Number(item.qty) || 0); }, 0);

    // Cập nhật số trên trang giỏ hàng
    var countEl = document.getElementById('cart-count');
    if (countEl) countEl.textContent = totalQty;

    // Cập nhật số lượng trong Order Summary
    var summaryCountEl = document.getElementById('summaryCount');
    if (summaryCountEl) summaryCountEl.textContent = totalQty;

    // Cập nhật badge trên header (nếu có)
    var badge = document.getElementById('cartCount');
    if (badge) badge.textContent = totalQty;

    // Cập nhật badge trong header component
    var headerBadge = document.querySelector('.cart-count');
    if (headerBadge) headerBadge.textContent = totalQty;
  }

  // ---------- Tính tổng tiền ----------
  function calcSubtotal(cart) {
    return cart.reduce(function (s, item) {
      return s + (Number(item.price) || 0) * (Number(item.qty) || 0);
    }, 0);
  }

  // ---------- Render từng sản phẩm ----------
  function cartItemHtml(item, index) {
    return '<div class="cart-item" data-index="' + index + '">' +
      '  <div class="cart-item__img">' +
      '    <img src="' + esc(item.img) + '" alt="' + esc(item.name) + '" />' +
      '  </div>' +
      '  <div class="cart-item__info">' +
      '    <h4 class="cart-item__name">' + esc(item.name) + '</h4>' +
      '    <p class="cart-item__spec">' + esc(item.spec) + '</p>' +
      '    <p class="cart-item__stock">' +
      (item.stock > 0 ? '<span class="in-stock">Còn hàng</span> · Giao trong 24h' : '<span class="out-stock">Hết hàng</span>') +
      '    </p>' +
      '  </div>' +
      '  <div class="cart-item__price">' + money(item.price) +
      (item.oldPrice ? '<del>' + money(item.oldPrice) + '</del>' : '') +
      '  </div>' +
      '  <div class="cart-item__actions">' +
      '    <div class="qty-control">' +
      '      <button class="qty-btn" data-action="decrease" data-index="' + index + '" type="button">−</button>' +
      '      <span class="qty-value">' + item.qty + '</span>' +
      '      <button class="qty-btn" data-action="increase" data-index="' + index + '" type="button">+</button>' +
      '    </div>' +
      '    <button class="remove-btn" data-action="remove" data-index="' + index + '" type="button">Xóa</button>' +
      '  </div>' +
      '</div>';
  }

  // ---------- Render toàn bộ giỏ hàng ----------
  function renderCart() {
    var cart = getCart();
    var container = document.getElementById('cartItems');
    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML =
        '<div class="cart-empty">' +
        '  <p>Giỏ hàng của bạn đang trống.</p>' +
        '  <a href="../index.html" class="btn btn--primary">Khám phá sản phẩm</a>' +
        '</div>';
    } else {
      container.innerHTML = cart.map(cartItemHtml).join('');
    }

    // Cập nhật tổng tiền trong summary (giá đã bao gồm thuế, miễn phí vận chuyển)
    var subtotal = calcSubtotal(cart);

    var subtotalEl = document.getElementById('cartSubtotal');
    if (subtotalEl) subtotalEl.textContent = money(subtotal);

    var shippingEl = document.getElementById('cartShipping');
    if (shippingEl) shippingEl.textContent = cart.length > 0 ? 'Miễn phí' : '—';

    var totalEl = document.getElementById('cartTotal');
    if (totalEl) totalEl.textContent = money(subtotal);

    // Bật/tắt nút thanh toán khi giỏ hàng trống
    var checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
      var isEmpty = cart.length === 0;
      checkoutBtn.classList.toggle('is-disabled', isEmpty);
      checkoutBtn.setAttribute('aria-disabled', isEmpty ? 'true' : 'false');
    }

    // Cập nhật số lượng
    updateCartCount(cart);

    // Hiển thị/ẩn banner free shipping
    var banner = document.querySelector('.free-shipping-banner');
    if (banner) banner.style.display = cart.length > 0 ? 'flex' : 'none';

    // Hiển thị/ẩn promo code và continue link
    var promo = document.querySelector('.promo-code');
    if (promo) promo.style.display = cart.length > 0 ? 'flex' : 'none';

    // Re-init Lucide icons
    if (window.lucide) lucide.createIcons();
  }

  // ---------- Thay đổi số lượng ----------
  function changeQty(index, delta) {
    var cart = getCart();
    if (!cart[index]) return;
    cart[index].qty = Math.max(1, cart[index].qty + delta);
    saveCart(cart);
    renderCart();
  }

  // ---------- Xóa sản phẩm ----------
  function removeItem(index) {
    var cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
  }

  // ---------- Sự kiện ----------
  function bindEvents() {
    // Event delegation cho các nút trong giỏ hàng
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;

      var action = btn.getAttribute('data-action');
      var index = parseInt(btn.getAttribute('data-index'), 10);

      if (action === 'increase') {
        changeQty(index, 1);
      } else if (action === 'decrease') {
        changeQty(index, -1);
      } else if (action === 'remove') {
        removeItem(index);
      }
    });

    // Chặn chuyển trang thanh toán khi giỏ hàng đang trống
    var checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', function (e) {
        if (getCart().length === 0) {
          e.preventDefault();
          alert('Giỏ hàng của bạn đang trống. Vui lòng thêm sản phẩm trước khi thanh toán.');
        }
      });
    }
  }

  // ---------- Stepper: đặt bước 1 (Giỏ hàng) là active ----------
  function initStepper() {
    var steps = document.querySelectorAll('.stepper__step');
    if (steps.length > 0) {
      // Đặt lại tất cả về trạng thái mặc định
      steps.forEach(function (step) {
        step.classList.remove('active', 'done');
      });
      // Bước 1 là active
      steps[0].classList.add('active');
    }
  }

  // ---------- Khởi tạo ----------
  initStepper();
  bindEvents();
  renderCart();

})();
