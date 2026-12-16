/* CTTSHOP Quản trị - Quản lý sản phẩm & biến thể giá (kết nối PostgreSQL API) */
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from '../../Service/ProductService.js';
import { getStoredUser, getToken } from '../../Service/UserService.js';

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

  let PRODUCTS = [];
  let activeTab = 'all';
  let searchQuery = '';
  let categoryFilter = 'All';
  let statusFilter = 'All';
  let currentPage = 1;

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

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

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
    return `${(Number(amount) || 0).toLocaleString('vi-VN')}₫`;
  }

  function getCategoryLabel(category) {
    return CATEGORY_LABELS[category] || category;
  }

  function getStatusLabel(status) {
    return STATUS_LABELS[status] || status;
  }

  function isLowStock(product) {
    return Number(product.stock) <= 12;
  }

  function updateMetricsAndTabs() {
    const total = PRODUCTS.length;
    const published = PRODUCTS.filter((p) => p.status === 'Published').length;
    const draft = PRODUCTS.filter((p) => p.status === 'Draft').length;
    const lowStock = PRODUCTS.filter(isLowStock).length;

    if (document.getElementById('metricTotal')) document.getElementById('metricTotal').textContent = String(total);
    if (document.getElementById('metricPublished')) document.getElementById('metricPublished').textContent = String(published);
    if (document.getElementById('metricLowStock')) document.getElementById('metricLowStock').textContent = String(lowStock);

    const tabs = document.querySelectorAll('#productTabs .tab-btn');
    const labels = {
      all: `Tất cả sản phẩm (${total})`,
      published: `Đang hiển thị (${published})`,
      draft: `Bản nháp (${draft})`,
      low_stock: `Sắp hết hàng (${lowStock})`
    };
    tabs.forEach((t) => {
      if (labels[t.dataset.tab]) t.textContent = labels[t.dataset.tab];
    });
  }

  function getFilteredProducts() {
    return PRODUCTS.filter((p) => {
      if (activeTab === 'published' && p.status !== 'Published') return false;
      if (activeTab === 'draft' && p.status !== 'Draft') return false;
      if (activeTab === 'low_stock' && !isLowStock(p)) return false;

      if (categoryFilter !== 'All' && p.adminCategory !== categoryFilter) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;

      if (searchQuery) {
        const q = normalizeText(searchQuery);
        const hay = normalizeText(`${p.name} ${p.brand} ${p.sku} ${p.adminCategory} ${getCategoryLabel(p.adminCategory)}`);
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }

  function renderTable() {
    const tbody = document.getElementById('productsTableBody');
    const summaryEl = document.getElementById('paginationSummary');
    if (!tbody) return;

    updateMetricsAndTabs();

    const filtered = getFilteredProducts();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    if (pageItems.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; padding: 36px 20px; color: var(--text-muted);">
            Không có sản phẩm nào phù hợp với bộ lọc hiện tại.
          </td>
        </tr>`;
    } else {
      tbody.innerHTML = pageItems
        .map((product) => {
          const lowStockBadge = isLowStock(product)
            ? '<span class="status-badge warning">Sắp hết hàng</span>'
            : '';
          const statusClass = product.status === 'Published' ? 'success' : 'neutral';
          const priceDisplay =
            product.minPrice && product.maxPrice && product.minPrice !== product.maxPrice
              ? `${formatPrice(product.minPrice)} – ${formatPrice(product.maxPrice)}`
              : formatPrice(product.price);
          const variantCount = (product.variants || []).length;

          return `
            <tr>
              <td>
                <input type="checkbox" class="checkbox-input row-checkbox" aria-label="Chọn ${esc(product.name)}" />
              </td>
              <td>
                <div class="product-identity">
                  <img
                    class="product-thumb"
                    src="${esc(product.img || FALLBACK_SVG)}"
                    alt="${esc(product.name)}"
                    onerror="this.onerror=null;this.src='${FALLBACK_SVG}'"
                  />
                  <div>
                    <div class="product-name">${esc(product.name)}</div>
                    <div class="product-sku">${esc(product.sku)} · ${esc(product.brand)} · ${variantCount} phiên bản</div>
                  </div>
                </div>
              </td>
              <td class="category-cell">${esc(getCategoryLabel(product.adminCategory))}</td>
              <td class="price-cell">${priceDisplay}</td>
              <td>
                <div class="stock-stack">
                  <span class="stock-count">${product.stock} trong kho</span>
                  ${lowStockBadge}
                </div>
              </td>
              <td><span class="status-badge ${statusClass}">${esc(getStatusLabel(product.status))}</span></td>
              <td>
                <div class="row-actions">
                  <button class="icon-btn" type="button" title="Chỉnh sửa &amp; quản lý giá phiên bản" data-edit-id="${product.id}">
                    <i data-lucide="pencil"></i>
                  </button>
                  <button class="icon-btn" type="button" title="Xóa sản phẩm" data-delete-id="${product.id}">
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
      summaryEl.textContent = `Hiển thị ${from}–${to} trong tổng số ${filtered.length} sản phẩm`;
    }

    renderPagination(totalPages);

    tbody.querySelectorAll('[data-edit-id]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(Number(btn.dataset.editId)));
    });

    tbody.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.deleteId);
        const prod = PRODUCTS.find((p) => p.id === id);
        if (!prod || !confirm(`Xóa sản phẩm "${prod.name}" khỏi PostgreSQL?`)) return;
        try {
          await deleteProduct(id);
          showToast(`Đã xóa ${prod.name}`);
          await loadProducts();
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    if (window.lucide) window.lucide.createIcons();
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

  // ---------- Variant rows inside Modal ----------
  function appendVariantRow(v = {}) {
    const container = document.getElementById('variantsContainer');
    if (!container) return;

    const row = document.createElement('div');
    row.className = 'variant-row';
    row.dataset.variantId = v.id || '';
    row.style.cssText = 'display:grid;grid-template-columns:1.1fr 0.45fr 1.2fr 0.7fr 1fr 0.6fr auto;gap:6px;align-items:center;';
    row.innerHTML = `
      <input type="text" class="v-color" placeholder="Màu sắc" value="${esc(v.colorName || 'Đen')}" required />
      <input type="color" class="v-hex" value="${esc(v.colorHex || '#1f1f22')}" style="height:34px;padding:2px;" />
      <input type="text" class="v-label" placeholder="256GB / 16GB·512GB" value="${esc(v.variantLabel || '256GB')}" required />
      <input type="text" class="v-storage" placeholder="SSD/ROM" value="${esc(v.storage || '256GB')}" />
      <input type="number" class="v-price" placeholder="Giá bán" min="0" step="1000" value="${v.price ?? v.listPrice ?? 20000000}" required />
      <input type="number" class="v-stock" placeholder="Kho" min="0" value="${v.stock ?? 5}" required />
      <button type="button" class="icon-btn v-remove" title="Xóa phiên bản" style="padding:4px 8px;">&times;</button>
    `;

    row.querySelector('.v-remove').addEventListener('click', () => {
      if (container.children.length > 1) row.remove();
      else showToast('Sản phẩm cần ít nhất 1 phiên bản.');
    });

    container.appendChild(row);
  }

  function collectVariantsFromModal() {
    const rows = document.querySelectorAll('#variantsContainer .variant-row');
    return [...rows].map((row, idx) => {
      const price = Number(row.querySelector('.v-price').value) || 0;
      const variantLabel = row.querySelector('.v-label').value.trim() || 'Tiêu chuẩn';
      const storage = row.querySelector('.v-storage').value.trim() || variantLabel;
      return {
        id: row.dataset.variantId ? Number(row.dataset.variantId) : undefined,
        colorName: row.querySelector('.v-color').value.trim() || 'Đen',
        colorHex: row.querySelector('.v-hex').value || '#1f1f22',
        variantLabel,
        storage,
        listPrice: price,
        salePrice: null,
        stock: Number(row.querySelector('.v-stock').value) || 0,
        isDefault: idx === 0
      };
    });
  }

  function openModal(productId = -1) {
    const backdrop = document.getElementById('productModalBackdrop');
    const titleEl = document.getElementById('modalTitle');
    const idxInput = document.getElementById('productEditIndex');
    const container = document.getElementById('variantsContainer');
    if (!backdrop) return;

    idxInput.value = String(productId);
    if (container) container.innerHTML = '';

    const product = productId > 0 ? PRODUCTS.find((p) => p.id === productId) : null;
    if (product) {
      titleEl.textContent = 'Chỉnh sửa sản phẩm & giá phiên bản';
      document.getElementById('fieldName').value = product.name;
      document.getElementById('fieldBrand').value = product.brand || '';
      document.getElementById('fieldSku').value = product.sku;
      document.getElementById('fieldCategory').value = product.adminCategory;
      document.getElementById('fieldPrice').value = product.price;
      document.getElementById('fieldStock').value = product.stock;
      document.getElementById('fieldStatus').value = product.status;
      document.getElementById('fieldImage').value = product.img || '';

      (product.variants && product.variants.length ? product.variants : [{ price: product.price, stock: product.stock }]).forEach(
        (v) => appendVariantRow(v)
      );
    } else {
      titleEl.textContent = 'Thêm sản phẩm mới';
      document.getElementById('productForm').reset();
      appendVariantRow({ colorName: 'Đen', colorHex: '#1f1f22', variantLabel: '256GB', storage: '256GB', price: 25990000, stock: 10 });
    }

    backdrop.classList.add('is-open');
  }

  function closeModal() {
    document.getElementById('productModalBackdrop')?.classList.remove('is-open');
  }

  async function loadProducts() {
    const tbody = document.getElementById('productsTableBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted);">Đang tải sản phẩm từ PostgreSQL...</td></tr>';
    }
    try {
      const res = await getAllProducts({ includeDraft: 'true', status: 'All' });
      PRODUCTS = res.items || [];
      renderTable();
    } catch (err) {
      showToast(err.message || 'Không thể tải danh sách sản phẩm.');
    }
  }

  function initEvents() {
    const sidebar = document.getElementById('adminSidebar');
    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => sidebar?.classList.toggle('is-open'));

    document.querySelectorAll('#productTabs .tab-btn').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#productTabs .tab-btn').forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        activeTab = tab.dataset.tab;
        currentPage = 1;
        renderTable();
      });
    });

    document.getElementById('productSearchInput')?.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      currentPage = 1;
      renderTable();
    });

    document.getElementById('categoryFilter')?.addEventListener('change', (e) => {
      categoryFilter = e.target.value;
      currentPage = 1;
      renderTable();
    });

    document.getElementById('statusFilter')?.addEventListener('change', (e) => {
      statusFilter = e.target.value;
      currentPage = 1;
      renderTable();
    });

    document.getElementById('selectAllCheckbox')?.addEventListener('change', (e) => {
      document.querySelectorAll('.row-checkbox').forEach((cb) => {
        cb.checked = e.target.checked;
      });
    });

    document.getElementById('addProductBtn')?.addEventListener('click', () => openModal(-1));
    document.getElementById('addVariantRowBtn')?.addEventListener('click', () => {
      appendVariantRow({
        colorName: 'Bạc',
        colorHex: '#e3e4e6',
        variantLabel: '512GB',
        storage: '512GB',
        price: Number(document.getElementById('fieldPrice').value) || 29990000,
        stock: 5
      });
    });

    document.getElementById('closeModalBtn')?.addEventListener('click', closeModal);
    document.getElementById('cancelModalBtn')?.addEventListener('click', closeModal);
    document.getElementById('productModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'productModalBackdrop') closeModal();
    });

    document.getElementById('productForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const editId = Number(document.getElementById('productEditIndex').value);
      const variants = collectVariantsFromModal();
      const imageUrl = document.getElementById('fieldImage').value.trim();

      const payload = {
        name: document.getElementById('fieldName').value.trim(),
        brand: document.getElementById('fieldBrand').value.trim(),
        sku: document.getElementById('fieldSku').value.trim(),
        category: document.getElementById('fieldCategory').value,
        price: Number(document.getElementById('fieldPrice').value),
        stock: Number(document.getElementById('fieldStock').value),
        status: document.getElementById('fieldStatus').value,
        images: imageUrl ? [imageUrl] : undefined,
        variants
      };

      try {
        if (editId > 0) {
          await updateProduct(editId, payload);
          showToast(`Đã cập nhật "${payload.name}" và ${variants.length} phiên bản vào PostgreSQL`);
        } else {
          await createProduct(payload);
          showToast(`Đã thêm mới "${payload.name}" vào PostgreSQL`);
        }
        closeModal();
        await loadProducts();
      } catch (err) {
        showToast(err.message || 'Không thể lưu sản phẩm.');
      }
    });

    document.getElementById('csvImportInput')?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        showToast(`Đã chọn tệp ${file.name}`);
        e.target.value = '';
      }
    });

    document.getElementById('notificationBtn')?.addEventListener('click', () => {
      const low = PRODUCTS.filter(isLowStock).length;
      showToast(`Hiện có ${low} sản phẩm đang sắp hết hàng`);
    });

    document.querySelectorAll('[data-placeholder-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        showToast(`Trang ${el.dataset.placeholderNav} đang được phát triển`);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!checkAdminAccess()) return;
    initEvents();
    await loadProducts();
    if (window.lucide) window.lucide.createIcons();
  });
})();
