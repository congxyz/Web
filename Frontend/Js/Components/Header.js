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
  initHeaderSearch();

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

  function initHeaderSearch() {
    const searchBox = document.getElementById('headerSearchBox') || document.querySelector('.search-box');
    const input = document.getElementById('searchInput');
    const dropdown = document.getElementById('searchDropdown');
    const clearBtn = document.getElementById('searchClearBtn');
    const shortcut = document.getElementById('searchShortcut');

    if (!searchBox || !input || !dropdown) return;
    if (input.dataset.searchInitialized === 'true') return;
    input.dataset.searchInitialized = 'true';

    const isExpressOrigin =
      window.location &&
      window.location.protocol.startsWith('http') &&
      (window.location.port === '3000' || window.location.port === '');
    const apiBase = isExpressOrigin ? '/api' : 'http://localhost:3000/api';

    let debounceTimer = null;
    let activeController = null;
    let activeIndex = -1;
    let currentItems = [];

    const escapeHtml = (s) =>
      String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[c]));

    const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const highlightText = (text, query) => {
      const safeText = escapeHtml(text);
      const q = String(query || '').trim();
      if (!q) return safeText;
      const regex = new RegExp(`(${escapeRegex(escapeHtml(q))})`, 'gi');
      return safeText.replace(regex, '<mark>$1</mark>');
    };

    const formatPrice = (n) => `${(Number(n) || 0).toLocaleString('vi-VN')}₫`;

    const syncClearUi = () => {
      const hasValue = input.value.trim().length > 0;
      if (clearBtn) clearBtn.hidden = !hasValue;
      if (shortcut) shortcut.hidden = hasValue;
    };

    const openDropdown = () => {
      dropdown.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    };

    const closeDropdown = () => {
      dropdown.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      activeIndex = -1;
    };

    const updateActiveItem = () => {
      const links = dropdown.querySelectorAll('.search-result-item');
      links.forEach((el, idx) => {
        const isActive = idx === activeIndex;
        el.classList.toggle('is-active', isActive);
        if (isActive) el.scrollIntoView({ block: 'nearest' });
      });
    };

    const renderResults = (items, query, total) => {
      currentItems = items;
      activeIndex = -1;

      if (!items.length) {
        dropdown.innerHTML = `<div class="search-dropdown-state">Không tìm thấy sản phẩm nào cho "<strong>${escapeHtml(query)}</strong>"</div>`;
        openDropdown();
        return;
      }

      const headerText = total > items.length
        ? `Sản phẩm gợi ý (hiển thị ${items.length}/${total})`
        : `Sản phẩm gợi ý (${items.length})`;

      const rowsHtml = items.map((p) => {
        const catLabel = p.category === 'laptop' ? 'Laptop' : 'Điện thoại';
        const metaParts = [p.brand, catLabel, p.spec].filter(Boolean);
        const href = `/Frontend/Pages/productdetail.html?id=${encodeURIComponent(p.slug || p.id)}`;
        const thumb = p.img || (Array.isArray(p.images) && p.images[0]) || '';

        return `
          <a href="${href}" class="search-result-item" role="option">
            ${thumb ? `<img class="search-result-thumb" src="${escapeHtml(thumb)}" alt="${escapeHtml(p.name)}" loading="lazy" />` : ''}
            <div class="search-result-info">
              <div class="search-result-name">${highlightText(p.name, query)}</div>
              <div class="search-result-meta">${escapeHtml(metaParts.join(' · '))}</div>
            </div>
            <div class="search-result-price">
              <span class="search-result-current-price">${formatPrice(p.price)}</span>
              ${p.oldPrice ? `<span class="search-result-old-price">${formatPrice(p.oldPrice)}</span>` : ''}
            </div>
          </a>
        `;
      }).join('');

      dropdown.innerHTML = `<div class="search-dropdown-header">${escapeHtml(headerText)}</div>${rowsHtml}`;
      openDropdown();
    };

    const performSearch = async (rawQuery) => {
      const query = rawQuery.trim();
      if (!query) {
        if (activeController) activeController.abort();
        currentItems = [];
        closeDropdown();
        return;
      }

      if (activeController) activeController.abort();
      activeController = new AbortController();

      dropdown.innerHTML = '<div class="search-dropdown-state">Đang tìm kiếm sản phẩm...</div>';
      openDropdown();

      try {
        const url = `${apiBase}/products?search=${encodeURIComponent(query)}&limit=8`;
        const response = await fetch(url, { signal: activeController.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        const items = payload?.data?.items || [];
        const total = payload?.data?.total ?? items.length;
        renderResults(items, query, total);
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        currentItems = [];
        dropdown.innerHTML = '<div class="search-dropdown-state">Không thể tải kết quả tìm kiếm. Vui lòng thử lại.</div>';
        openDropdown();
      }
    };

    input.addEventListener('input', () => {
      syncClearUi();
      clearTimeout(debounceTimer);
      const q = input.value.trim();
      if (!q) {
        if (activeController) activeController.abort();
        currentItems = [];
        closeDropdown();
        return;
      }
      debounceTimer = setTimeout(() => performSearch(q), 180);
    });

    input.addEventListener('focus', () => {
      const q = input.value.trim();
      if (q) {
        if (currentItems.length > 0 || dropdown.innerHTML.trim()) {
          openDropdown();
        } else {
          performSearch(q);
        }
      }
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeDropdown();
        return;
      }

      if (dropdown.hidden) return;
      const links = dropdown.querySelectorAll('.search-result-item');
      if (!links.length) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        activeIndex = (activeIndex + 1) % links.length;
        updateActiveItem();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        activeIndex = (activeIndex - 1 + links.length) % links.length;
        updateActiveItem();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        const target = links[activeIndex >= 0 ? activeIndex : 0];
        if (target && target.href) {
          window.location.href = target.href;
        }
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        input.value = '';
        syncClearUi();
        currentItems = [];
        closeDropdown();
        input.focus();
      });
    }

    document.addEventListener('click', (event) => {
      if (!searchBox.contains(event.target)) {
        closeDropdown();
      }
    });

    if (!window.__cttSearchShortcutBound) {
      window.__cttSearchShortcutBound = true;
      document.addEventListener('keydown', (event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
          const el = document.getElementById('searchInput');
          if (!el) return;
          event.preventDefault();
          el.focus();
          el.select();
        }
      });
    }

    syncClearUi();
    if (window.lucide) window.lucide.createIcons();
  }
})();
