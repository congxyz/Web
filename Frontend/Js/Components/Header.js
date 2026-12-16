(function () {
  'use strict';

  const currentPath = window.location.pathname;
  const items = document.querySelectorAll('.navigation a');
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');

  items.forEach((item) => {
    item.classList.remove('active');
    const path = item.getAttribute('href');
    if (currentPath === path || (path && currentPath.endsWith(path))) {
      item.classList.add('active');
    }
  });

  const totalQty = cart.reduce((total, item) => total + (Number(item.qty) || 0), 0);
  document.querySelectorAll('#cartCount').forEach((el) => {
    el.textContent = totalQty;
  });

  initAccountDropdown();
  renderAuthDropdownState();
  bindHeaderExtras();

  function getStoredAuthUser() {
    try {
      const token = localStorage.getItem('ctt_jwt_token') || sessionStorage.getItem('ctt_jwt_token');
      if (!token) return null;
      const raw = localStorage.getItem('ctt_auth_user') || sessionStorage.getItem('ctt_auth_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function renderAuthDropdownState() {
    const dropdown = document.getElementById('accountDropdown');
    if (!dropdown) return;
    const user = getStoredAuthUser();
    if (!user) return;

    const escapeHtml = (s) =>
      String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[c]));

    const adminLink =
      user.role === 'admin'
        ? `<a href="/Frontend/Pages/admin-overview.html" class="menu-item">
            <i data-lucide="layout-dashboard"></i>
            <span>Trang quản trị (Admin)</span>
            <i data-lucide="chevron-right" class="item-chevron"></i>
          </a>`
        : '';

    dropdown.innerHTML = `
      <div class="account-invitation">
        <h3>${escapeHtml(user.fullName || user.email)}</h3>
        <p>${escapeHtml(user.email)}${user.role === 'admin' ? ' · Quản trị viên' : ''}</p>
      </div>
      <div class="divider"></div>
      ${adminLink}
      <a href="/Frontend/Pages/my-account.html" class="menu-item">
        <i data-lucide="package"></i>
        <span>Tài khoản &amp; Đơn hàng</span>
        <i data-lucide="chevron-right" class="item-chevron"></i>
      </a>
      <a href="/Frontend/Pages/my-account.html?tab=wishlist" class="menu-item">
        <i data-lucide="heart"></i>
        <span>Sản phẩm yêu thích</span>
        <i data-lucide="chevron-right" class="item-chevron"></i>
      </a>
      <div class="divider"></div>
      <button type="button" class="menu-item" id="headerLogoutBtn" style="width:100%;border:0;background:transparent;cursor:pointer;text-align:left;">
        <i data-lucide="log-out"></i>
        <span>Đăng xuất</span>
        <i data-lucide="chevron-right" class="item-chevron"></i>
      </button>
    `;

    const logoutBtn = document.getElementById('headerLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('ctt_jwt_token');
        localStorage.removeItem('ctt_auth_user');
        sessionStorage.removeItem('ctt_jwt_token');
        sessionStorage.removeItem('ctt_auth_user');
        window.location.href = '/Frontend/Pages/Login.html';
      });
    }

    if (window.lucide) window.lucide.createIcons();
  }

  function bindHeaderExtras() {
    const brand = document.querySelector('.main-header .brand');
    if (brand && brand.dataset.bound !== 'true') {
      brand.dataset.bound = 'true';
      brand.style.cursor = 'pointer';
      brand.addEventListener('click', () => {
        window.location.href = '/Frontend/index.html';
      });
    }

    const heartBtn = document.querySelector('.customer-actions .action-btn:not(#accountTrigger)');
    if (heartBtn && heartBtn.dataset.bound !== 'true') {
      heartBtn.dataset.bound = 'true';
      heartBtn.addEventListener('click', () => {
        window.location.href = '/Frontend/Pages/my-account.html?tab=wishlist';
      });
    }
  }

  function initAccountDropdown() {
    const trigger = document.getElementById('accountTrigger');
    const dropdown = document.getElementById('accountDropdown');
    if (!trigger || !dropdown) return;

    if (trigger.dataset.initialized === 'true') return;
    trigger.dataset.initialized = 'true';

    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      dropdown.hidden = isOpen;
      trigger.setAttribute('aria-expanded', String(!isOpen));
    });

    document.addEventListener('click', (event) => {
      if (!dropdown.contains(event.target) && !trigger.contains(event.target)) {
        dropdown.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        dropdown.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();
