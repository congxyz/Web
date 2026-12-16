<<<<<<< HEAD
/* CTT Admin - Trang Quản lý Sản phẩm */
=======
/* CTTSHOP Quản trị - Logic trang Quản lý sản phẩm */
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
(function () {
  'use strict';

  const PAGE_SIZE = 7;

  const CATEGORY_LABELS = {
    Laptop: 'Laptop',
    Smartphone: 'Điện thoại'
  };

  const STATUS_LABELS = {
    Published: 'Đang hiển thị',
    Draft: 'Bản nháp'
  };

  const FALLBACK_SVG =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="116" height="104" viewBox="0 0 116 104"><rect width="116" height="104" rx="16" fill="#EAF4FF"/><rect x="30" y="28" width="56" height="38" rx="4" fill="#2878D0" opacity="0.2" stroke="#2878D0" stroke-width="2"/><path d="M22 72h72" stroke="#2878D0" stroke-width="3" stroke-linecap="round"/></svg>'
    );

  const PRODUCTS = [
    {
      name: 'MacBook Air 13"',
<<<<<<< HEAD
      sku: 'CTT-MBA-M4',
=======
      sku: 'CTT-MBA-13',
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
      category: 'Laptop',
      price: 27990000,
      stock: 48,
      status: 'Đang bán',
      img: 'https://ttcenter.com.vn/uploads/product/qpyjh8ry-2549-macbook-air-m5-13-inch-2026-10cpu-8gpu-16gb-512gb-new.jpg'
    },
    {
      name: 'Dell XPS 13',
      sku: 'CTT-XPS-13',
      category: 'Laptop',
      price: 32990000,
      stock: 26,
      status: 'Đang bán',
      img: 'https://ttcenter.com.vn/uploads/product/g6fcd9op-3421-dell-xps-13-dx13260-2026-core-5-320-8gb-512gb-13-4-2-5k-touch-new.jpg'
    },
    {
      name: 'ASUS Zenbook 14 OLED',
      sku: 'CTT-ZEN-14',
      category: 'Laptop',
      price: 22990000,
      stock: 34,
<<<<<<< HEAD
      status: 'Đang bán',
      img: FALLBACK_SVG
=======
      status: 'Published',
      img: 'https://ttcenter.com.vn/uploads/product/iixmc2wj-1909-asus-zenbook-14-oled-ux3405-2025-ultra-9-285h-ram-32gb-ssd-1tb-14-3k-oled-120hz-new.jpg'
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
    },
    {
      name: 'Lenovo Yoga 7 14"',
      sku: 'CTT-YOGA-7',
      category: 'Laptop',
      price: 21990000,
      stock: 19,
<<<<<<< HEAD
      status: 'Đang bán',
      img: FALLBACK_SVG
=======
      status: 'Published',
      img: 'https://ttcenter.com.vn/uploads/product/7ze5katp-2442-lenovo-yoga-7-2-in-1-14iml9-core-ultra-7-155h-32gb-1tb-intel-arc-14-inch-2-8k-wqxga-120hz-new.jpg'
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
    },
    {
      name: 'HP Spectre x360 14"',
      sku: 'CTT-SPECTRE-14',
      category: 'Laptop',
      price: 37990000,
      stock: 12,
      status: 'Đang bán',
      img: FALLBACK_SVG
    },
    {
<<<<<<< HEAD
      name: 'Samsung Galaxy Book4',
      sku: 'CTT-BOOK-4',
=======
      name: 'MacBook Pro 14"',
      sku: 'CTT-MBP-14',
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
      category: 'Laptop',
      price: 45990000,
      stock: 31,
<<<<<<< HEAD
      status: 'Đang bán',
      img: FALLBACK_SVG
    },
    {
      name: 'iPhone 16 Pro',
      sku: 'CTT-IP16-PRO',
      category: 'Điện thoại',
      price: 999,
      stock: 64,
      status: 'Đang bán',
      img: FALLBACK_SVG
    },
    {
      name: 'Samsung Galaxy S25',
      sku: 'CTT-SGS-25',
      category: 'Điện thoại',
      price: 899,
      stock: 8,
      status: 'Đang bán',
      img: FALLBACK_SVG
    },
    {
      name: 'Google Pixel 9',
      sku: 'CTT-PIX-9',
      category: 'Điện thoại',
      price: 799,
      stock: 10,
      status: 'Đang bán',
      img: FALLBACK_SVG
    },
    {
      name: 'MacBook Pro 16" M4 Max',
=======
      status: 'Published',
      img: 'https://ttcenter.com.vn/uploads/product/5kqgin1j-1887-macbook-pro-14inch-m2-pro-16gb-1tb-like-new.jpg'
    },
    {
      name: 'iPhone 17 Pro',
      sku: 'CTT-IP17-PRO',
      category: 'Smartphone',
      price: 31990000,
      stock: 64,
      status: 'Published',
      img: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/i/p/iphone-17-pro-256-gb.png'
    },
    {
      name: 'Samsung Galaxy S26',
      sku: 'CTT-SGS-26',
      category: 'Smartphone',
      price: 20500000,
      stock: 8,
      status: 'Published',
      img: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:358:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/s/a/samsung-galaxy-s26-1.jpg'
    },
    {
      name: 'Xiaomi 17 Ultra',
      sku: 'CTT-XM17-U',
      category: 'Smartphone',
      price: 29890000,
      stock: 10,
      status: 'Published',
      img: 'https://cdn2.cellphones.com.vn/insecure/rs:fill:0:358/q:90/plain/https://cellphones.com.vn/media/catalog/product/d/i/dien-thoai-xiaomi-17-ultra-den.jpg'
    },
    {
      name: 'MacBook Pro 16"',
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
      sku: 'CTT-MBP-16',
      category: 'Laptop',
      price: 74990000,
      stock: 15,
<<<<<<< HEAD
      status: 'Bản nháp',
      img: FALLBACK_SVG
=======
      status: 'Draft',
      img: 'https://ttcenter.com.vn/uploads/product/16lhm5au-505-macbook-pro-16inch-m2-pro-16gb-512gb.jpg'
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
    }
  ];

  let activeTab = 'all';
  let searchQuery = '';
  let categoryFilter = 'All';
  let statusFilter = 'All';
  let currentPage = 1;

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
  }

  function formatPrice(amount) {
    return Number(amount).toLocaleString('vi-VN') + '₫';
  }

  function getCategoryLabel(category) {
    return CATEGORY_LABELS[category] || category;
  }

  function getStatusLabel(status) {
    return STATUS_LABELS[status] || status;
  }

  function isLowStock(product) {
    return product.stock <= 12;
  }

  function getFilteredProducts() {
    return PRODUCTS.filter((p) => {
      if (activeTab === 'published' && p.status !== 'Đang bán') return false;
      if (activeTab === 'draft' && p.status !== 'Bản nháp') return false;
      if (activeTab === 'low_stock' && !isLowStock(p)) return false;

      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;

      if (searchQuery) {
        const q = normalizeText(searchQuery);
        const hay = normalizeText(`${p.name} ${p.sku} ${p.category} ${getCategoryLabel(p.category)}`);
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }

  function renderTable() {
    const tbody = document.getElementById('productsTableBody');
    const summaryEl = document.getElementById('paginationSummary');
    if (!tbody) return;

    const filtered = getFilteredProducts();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    if (pageItems.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; padding: 36px 20px; color: var(--text-muted);">
<<<<<<< HEAD
            Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.
=======
            Không có sản phẩm nào phù hợp với bộ lọc hiện tại.
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
          </td>
        </tr>
      `;
    } else {
      tbody.innerHTML = pageItems
        .map((product) => {
          const globalIndex = PRODUCTS.indexOf(product);
          const lowStockBadge = isLowStock(product)
            ? `<span class="status-badge warning">Sắp hết hàng</span>`
            : '';
          const statusClass = product.status === 'Đang bán' ? 'success' : 'neutral';

          return `
            <tr>
              <td>
                <input type="checkbox" class="checkbox-input row-checkbox" aria-label="Chọn ${product.name}" />
              </td>
              <td>
                <div class="product-identity">
                  <img
                    class="product-thumb"
                    src="${product.img}"
                    alt="${product.name}"
                    onerror="this.onerror=null;this.src='${FALLBACK_SVG}'"
                  />
                  <div>
                    <div class="product-name">${product.name}</div>
                    <div class="product-sku">${product.sku}</div>
                  </div>
                </div>
              </td>
              <td class="category-cell">${getCategoryLabel(product.category)}</td>
              <td class="price-cell">${formatPrice(product.price)}</td>
              <td>
                <div class="stock-stack">
<<<<<<< HEAD
                  <span class="stock-count">${product.stock} còn hàng</span>
=======
                  <span class="stock-count">${product.stock} trong kho</span>
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
                  ${lowStockBadge}
                </div>
              </td>
              <td><span class="status-badge ${statusClass}">${getStatusLabel(product.status)}</span></td>
              <td>
                <div class="row-actions">
                  <button class="icon-btn" type="button" title="Chỉnh sửa" data-edit-index="${globalIndex}">
                    <i data-lucide="pencil"></i>
                  </button>
<<<<<<< HEAD
                  <button class="icon-btn" type="button" title="Thêm thao tác" data-more-index="${globalIndex}">
=======
                  <button class="icon-btn" type="button" title="Thao tác khác" data-more-index="${globalIndex}">
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
                    <i data-lucide="ellipsis"></i>
                  </button>
                </div>
              </td>
            </tr>
          `;
        })
        .join('');
    }

    if (summaryEl) {
      const from = filtered.length === 0 ? 0 : start + 1;
      const to = Math.min(start + PAGE_SIZE, filtered.length);
<<<<<<< HEAD
      summaryEl.textContent = `Hiển thị ${from}–${to} trên ${filtered.length} sản phẩm`;
=======
      summaryEl.textContent = `Hiển thị ${from}–${to} trong tổng số ${filtered.length} sản phẩm`;
>>>>>>> 51846f38861574e8bdcf767b8645a67ba5ae0c2b
    }

    renderPagination(totalPages);

    tbody.querySelectorAll('[data-edit-index]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(Number(btn.dataset.editIndex)));
    });

    tbody.querySelectorAll('[data-more-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = PRODUCTS[Number(btn.dataset.moreIndex)];
        if (prod) showToast(`Đã chọn ${prod.name} (${prod.sku})`);
      });
    });

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function renderPagination(totalPages) {
    const controlsEl = document.getElementById('pageControls');
    if (!controlsEl) return;

    const buttons = [];
    buttons.push(
      `<button class="page-btn" type="button" aria-label="Trang trước" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>‹</button>`
    );

    for (let i = 1; i <= totalPages; i++) {
      buttons.push(
        `<button class="page-btn ${i === currentPage ? 'is-active' : ''}" type="button" data-page="${i}">${i}</button>`
      );
    }

    buttons.push(
      `<button class="page-btn" type="button" aria-label="Trang sau" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>›</button>`
    );

    controlsEl.innerHTML = buttons.join('');

    controlsEl.querySelectorAll('[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = Number(btn.dataset.page);
        if (next >= 1 && next <= totalPages) {
          currentPage = next;
          renderTable();
        }
      });
    });
  }

  function openModal(editIndex = -1) {
    const backdrop = document.getElementById('productModalBackdrop');
    const titleEl = document.getElementById('modalTitle');
    const idxInput = document.getElementById('productEditIndex');
    const nameInput = document.getElementById('fieldName');
    const skuInput = document.getElementById('fieldSku');
    const catInput = document.getElementById('fieldCategory');
    const priceInput = document.getElementById('fieldPrice');
    const stockInput = document.getElementById('fieldStock');
    const statusInput = document.getElementById('fieldStatus');

    if (!backdrop) return;

    idxInput.value = String(editIndex);

    if (editIndex >= 0 && PRODUCTS[editIndex]) {
      const p = PRODUCTS[editIndex];
      titleEl.textContent = 'Chỉnh sửa sản phẩm';
      nameInput.value = p.name;
      skuInput.value = p.sku;
      catInput.value = p.category;
      priceInput.value = p.price;
      stockInput.value = p.stock;
      statusInput.value = p.status;
    } else {
      titleEl.textContent = 'Thêm sản phẩm';
      document.getElementById('productForm').reset();
    }

    backdrop.classList.add('is-open');
  }

  function closeModal() {
    const backdrop = document.getElementById('productModalBackdrop');
    if (backdrop) backdrop.classList.remove('is-open');
  }

  function initEvents() {
    const sidebar = document.getElementById('adminSidebar');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn && sidebar) {
      mobileMenuBtn.addEventListener('click', () => sidebar.classList.toggle('is-open'));
    }

    document.querySelectorAll('#productTabs .tab-btn').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#productTabs .tab-btn').forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        activeTab = tab.dataset.tab;
        currentPage = 1;
        renderTable();
      });
    });

    const searchInput = document.getElementById('productSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim();
        currentPage = 1;
        renderTable();
      });
    }

    const catSelect = document.getElementById('categoryFilter');
    if (catSelect) {
      catSelect.addEventListener('change', (e) => {
        categoryFilter = e.target.value;
        currentPage = 1;
        renderTable();
      });
    }

    const statusSelect = document.getElementById('statusFilter');
    if (statusSelect) {
      statusSelect.addEventListener('change', (e) => {
        statusFilter = e.target.value;
        currentPage = 1;
        renderTable();
      });
    }

    const selectAll = document.getElementById('selectAllCheckbox');
    if (selectAll) {
      selectAll.addEventListener('change', (e) => {
        document.querySelectorAll('.row-checkbox').forEach((cb) => {
          cb.checked = e.target.checked;
        });
      });
    }

    const addBtn = document.getElementById('addProductBtn');
    if (addBtn) addBtn.addEventListener('click', () => openModal(-1));

    const closeBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelModalBtn');
    const backdrop = document.getElementById('productModalBackdrop');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
    }

    const form = document.getElementById('productForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const editIdx = Number(document.getElementById('productEditIndex').value);
        const item = {
          name: document.getElementById('fieldName').value.trim(),
          sku: document.getElementById('fieldSku').value.trim(),
          category: document.getElementById('fieldCategory').value,
          price: Number(document.getElementById('fieldPrice').value),
          stock: Number(document.getElementById('fieldStock').value),
          status: document.getElementById('fieldStatus').value,
          img: editIdx >= 0 ? PRODUCTS[editIdx].img : FALLBACK_SVG
        };

        if (editIdx >= 0) {
          PRODUCTS[editIdx] = item;
          showToast(`Đã cập nhật ${item.name}`);
        } else {
          PRODUCTS.unshift(item);
          showToast(`Đã thêm ${item.name}`);
        }

        closeModal();
        renderTable();
      });
    }

    const csvInput = document.getElementById('csvImportInput');
    if (csvInput) {
      csvInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
          showToast(`Đã nhập tệp ${file.name}`);
          e.target.value = '';
        }
      });
    }

    const notifBtn = document.getElementById('notificationBtn');
    if (notifBtn) {
      notifBtn.addEventListener('click', () => showToast('Có 3 sản phẩm đang sắp hết hàng'));
    }

    document.querySelectorAll('[data-placeholder-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        showToast(`Trang ${el.dataset.placeholderNav} đang được phát triển`);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initEvents();
    renderTable();
    if (window.lucide) {
      window.lucide.createIcons();
    }
  });
})();
