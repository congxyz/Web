/* CTTSHOP Quản trị - Quản lý khách hàng (kết nối PostgreSQL qua /api/users) */
import {
  listCustomers,
  updateCustomer,
  getStoredUser,
  getToken
} from '../../Service/UserService.js';

(function () {
  'use strict';

  const PAGE_SIZE = 7;

  const SEGMENT_LABELS = {
    VIP: 'VIP',
    Returning: 'Thân thiết',
    New: 'Mới'
  };

  let CUSTOMERS = [];
  let activeSegment = 'All';
  let searchQuery = '';
  let sortBy = 'recent';
  let currentPage = 1;
  const selectedIds = new Set();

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

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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

  function formatCurrency(amount) {
    return `${(Number(amount) || 0).toLocaleString('vi-VN')}₫`;
  }

  function formatShortMoney(amount) {
    const n = Number(amount) || 0;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.', ',')} tr₫`;
    return formatCurrency(n);
  }

  function getSegmentLabel(segment) {
    return SEGMENT_LABELS[segment] || segment;
  }

  function getSegmentBadgeClass(segment) {
    if (segment === 'VIP') return 'segment-vip';
    if (segment === 'New') return 'segment-new';
    return 'segment-returning';
  }

  function renderMetrics(metrics) {
    if (!metrics) return;
    const elTotal = document.getElementById('metricTotalCustomers');
    const elNew = document.getElementById('metricNewCustomers');
    const elRate = document.getElementById('metricReturningRate');
    const elLtv = document.getElementById('metricAvgLtv');

    if (elTotal) elTotal.textContent = String(metrics.totalCustomers);
    if (elNew) elNew.textContent = String(metrics.newCount);
    if (elRate) elRate.textContent = `${String(metrics.returningRate).replace('.', ',')}%`;
    if (elLtv) {
      elLtv.textContent = formatShortMoney(metrics.avgLtv);
      elLtv.title = formatCurrency(metrics.avgLtv);
    }

    const tabLabels = {
      All: `Tất cả khách hàng (${metrics.totalCustomers})`,
      VIP: `VIP (${metrics.vipCount})`,
      Returning: `Thân thiết (${metrics.returningCount})`,
      New: `Khách mới (${metrics.newCount})`
    };
    document.querySelectorAll('#customerSegments .segment-tab').forEach((tab) => {
      if (tabLabels[tab.dataset.segment]) tab.textContent = tabLabels[tab.dataset.segment];
    });
  }

  function getFilteredCustomers() {
    const filtered = CUSTOMERS.filter((customer) => {
      if (activeSegment !== 'All' && customer.segment !== activeSegment) return false;
      if (searchQuery) {
        const q = normalizeText(searchQuery);
        const hay = normalizeText(
          `${customer.name} ${customer.email} ${customer.location} ${getSegmentLabel(customer.segment)} ${customer.recentItem}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = filtered.slice();
    if (sortBy === 'spent_desc') sorted.sort((a, b) => b.totalSpent - a.totalSpent);
    else if (sortBy === 'orders_desc') sorted.sort((a, b) => b.orders - a.orders || b.totalSpent - a.totalSpent);
    else if (sortBy === 'name_asc') sorted.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    else sorted.sort((a, b) => b.lastOrderTs - a.lastOrderTs);

    return sorted;
  }

  function syncSelectAllCheckbox(pageItems) {
    const selectAll = document.getElementById('selectAllCheckbox');
    if (!selectAll) return;

    if (pageItems.length === 0) {
      selectAll.checked = false;
      selectAll.indeterminate = false;
      return;
    }

    const checkedCount = pageItems.filter((c) => selectedIds.has(String(c.id))).length;
    selectAll.checked = checkedCount === pageItems.length;
    selectAll.indeterminate = checkedCount > 0 && checkedCount < pageItems.length;
  }

  function renderTable() {
    const tbody = document.getElementById('customersTableBody');
    const summaryEl = document.getElementById('paginationSummary');
    if (!tbody) return;

    const filtered = getFilteredCustomers();
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    if (pageItems.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="empty-state-cell">
            Không tìm thấy khách hàng nào phù hợp với bộ lọc hiện tại.
          </td>
        </tr>`;
    } else {
      tbody.innerHTML = pageItems
        .map((customer) => {
          const isChecked = selectedIds.has(String(customer.id)) ? 'checked' : '';
          const badgeClass = getSegmentBadgeClass(customer.segment);
          const segmentLabel = getSegmentLabel(customer.segment);

          return `
            <tr>
              <td>
                <input
                  type="checkbox"
                  class="checkbox-input row-checkbox"
                  data-customer-id="${customer.id}"
                  aria-label="Chọn ${escapeHtml(customer.name)}"
                  ${isChecked}
                />
              </td>
              <td>
                <div class="customer-identity">
                  <span class="customer-initials">${escapeHtml(customer.initials)}</span>
                  <div class="customer-contact">
                    <button type="button" class="customer-name-btn" data-open-customer="${customer.id}">
                      ${escapeHtml(customer.name)}
                    </button>
                    <span class="customer-email">${escapeHtml(customer.email)}</span>
                  </div>
                </div>
              </td>
              <td class="location-cell">${escapeHtml(customer.location)}</td>
              <td class="orders-cell">${customer.orders}</td>
              <td class="spent-cell">${formatCurrency(customer.totalSpent)}</td>
              <td><span class="status-badge ${badgeClass}">${escapeHtml(segmentLabel)}</span></td>
              <td class="last-order-cell">${escapeHtml(customer.lastOrder)}</td>
              <td class="action-cell">
                <button
                  class="icon-btn row-ellipsis-btn"
                  type="button"
                  title="Xem chi tiết khách hàng"
                  aria-label="Quản lý ${escapeHtml(customer.name)}"
                  data-open-customer="${customer.id}"
                >
                  <i data-lucide="ellipsis"></i>
                </button>
              </td>
            </tr>`;
        })
        .join('');
    }

    if (summaryEl) {
      const from = filtered.length === 0 ? 0 : start + 1;
      const to = Math.min(start + PAGE_SIZE, filtered.length);
      summaryEl.textContent = `Hiển thị ${from}–${to} trong tổng số ${filtered.length} khách hàng`;
    }

    syncSelectAllCheckbox(pageItems);
    renderPagination(totalPages);

    tbody.querySelectorAll('.row-checkbox').forEach((checkbox) => {
      checkbox.addEventListener('change', () => {
        const id = checkbox.dataset.customerId;
        if (checkbox.checked) selectedIds.add(id);
        else selectedIds.delete(id);
        syncSelectAllCheckbox(pageItems);
      });
    });

    tbody.querySelectorAll('[data-open-customer]').forEach((trigger) => {
      trigger.addEventListener('click', () => openCustomerModal(Number(trigger.dataset.openCustomer)));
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
        `<button class="page-btn ${i === currentPage ? 'is-active' : ''}" type="button" data-page="${i}" ${i === currentPage ? 'aria-current="page"' : ''}>${i}</button>`
      );
    }
    buttons.push(
      `<button class="page-btn" type="button" aria-label="Trang sau" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>›</button>`
    );

    controlsEl.innerHTML = buttons.join('');
    controlsEl.querySelectorAll('[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextPage = Number(btn.dataset.page);
        if (nextPage >= 1 && nextPage <= totalPages && nextPage !== currentPage) {
          currentPage = nextPage;
          renderTable();
        }
      });
    });
  }

  function setSegmentFilter(segment) {
    activeSegment = segment;
    currentPage = 1;
    document.querySelectorAll('#customerSegments .segment-tab').forEach((tab) => {
      const isMatch = tab.dataset.segment === segment;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });
    const segmentSelect = document.getElementById('segmentFilter');
    if (segmentSelect && segmentSelect.value !== segment) segmentSelect.value = segment;
    renderTable();
  }

  function openCustomerModal(customerId) {
    const customer = CUSTOMERS.find((c) => c.id === customerId);
    const backdrop = document.getElementById('customerModalBackdrop');
    if (!customer || !backdrop) return;

    document.getElementById('customerEditId').value = String(customer.id);
    document.getElementById('modalInitials').textContent = customer.initials;
    document.getElementById('customerModalTitle').textContent = customer.name;
    document.getElementById('modalEmail').textContent = customer.email;
    document.getElementById('modalOrders').textContent = String(customer.orders);
    document.getElementById('modalSpent').textContent = formatCurrency(customer.totalSpent);
    document.getElementById('modalLastOrder').textContent = customer.lastOrder;

    document.getElementById('fieldLocation').value = customer.location;
    document.getElementById('fieldSegment').value = customer.segment;
    document.getElementById('fieldRecentItem').value = customer.recentItem;
    document.getElementById('fieldNotes').value = customer.notes || '';

    backdrop.classList.add('is-open');
    if (window.lucide) window.lucide.createIcons();
  }

  function closeCustomerModal() {
    document.getElementById('customerModalBackdrop')?.classList.remove('is-open');
  }

  function exportCustomersCsv() {
    const filtered = getFilteredCustomers();
    const selected = filtered.filter((c) => selectedIds.has(String(c.id)));
    const dataset = selected.length > 0 ? selected : filtered;

    if (dataset.length === 0) {
      showToast('Không có khách hàng nào để xuất dữ liệu');
      return;
    }

    const headers = ['Mã KH', 'Họ tên', 'Email', 'Khu vực', 'Số đơn hàng', 'Tổng chi tiêu (VNĐ)', 'Phân khúc', 'Đơn gần nhất'];
    const rows = dataset.map((c) =>
      [c.customerCode, c.name, c.email, c.location, c.orders, c.totalSpent, getSegmentLabel(c.segment), c.lastOrder]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );

    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cttshop-khach-hang.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất danh sách ${dataset.length} khách hàng (CSV)`);
  }

  async function loadCustomers() {
    const tbody = document.getElementById('customersTableBody');
    if (tbody) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty-state-cell">Đang tải danh sách khách hàng từ PostgreSQL...</td></tr>';
    }
    try {
      const data = await listCustomers();
      CUSTOMERS = data.items || [];
      renderMetrics(data.metrics);
      renderTable();
    } catch (err) {
      showToast(err.message || 'Không thể tải danh sách khách hàng.');
    }
  }

  function initEvents() {
    const sidebar = document.getElementById('adminSidebar');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn && sidebar) {
      mobileMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sidebar.classList.toggle('is-open');
      });
      document.addEventListener('click', (e) => {
        if (sidebar.classList.contains('is-open') && !sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
          sidebar.classList.remove('is-open');
        }
      });
    }

    document.querySelectorAll('#customerSegments .segment-tab').forEach((tab) => {
      tab.addEventListener('click', () => setSegmentFilter(tab.dataset.segment));
    });

    document.getElementById('segmentFilter')?.addEventListener('change', (e) => setSegmentFilter(e.target.value));
    document.getElementById('sortFilter')?.addEventListener('change', (e) => {
      sortBy = e.target.value;
      currentPage = 1;
      renderTable();
    });
    document.getElementById('customerSearchInput')?.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      currentPage = 1;
      renderTable();
    });

    document.getElementById('selectAllCheckbox')?.addEventListener('change', (e) => {
      document.querySelectorAll('.row-checkbox').forEach((cb) => {
        cb.checked = e.target.checked;
        if (e.target.checked) selectedIds.add(cb.dataset.customerId);
        else selectedIds.delete(cb.dataset.customerId);
      });
    });

    document.getElementById('exportCustomersBtn')?.addEventListener('click', exportCustomersCsv);
    document.getElementById('viewReturningBtn')?.addEventListener('click', () => {
      setSegmentFilter('Returning');
      document.getElementById('customerDirectory')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast('Đã lọc danh sách theo khách hàng Thân thiết');
    });

    document.getElementById('closeModalBtn')?.addEventListener('click', closeCustomerModal);
    document.getElementById('cancelModalBtn')?.addEventListener('click', closeCustomerModal);
    document.getElementById('customerModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'customerModalBackdrop') closeCustomerModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeCustomerModal();
    });

    document.getElementById('copyEmailBtn')?.addEventListener('click', () => {
      const email = document.getElementById('modalEmail').textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(() => showToast(`Đã sao chép ${email}`)).catch(() => showToast(`Email: ${email}`));
      } else {
        showToast(`Email: ${email}`);
      }
    });

    document.getElementById('customerDetailForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = Number(document.getElementById('customerEditId').value);
      const payload = {
        location: document.getElementById('fieldLocation').value.trim(),
        segment: document.getElementById('fieldSegment').value,
        notes: document.getElementById('fieldNotes').value.trim()
      };
      try {
        await updateCustomer(id, payload);
        closeCustomerModal();
        showToast('Đã cập nhật thông tin khách hàng vào PostgreSQL');
        await loadCustomers();
      } catch (err) {
        showToast(err.message || 'Không thể cập nhật thông tin khách hàng.');
      }
    });

    document.getElementById('notificationBtn')?.addEventListener('click', () => {
      showToast(`Tổng số khách hàng đang quản lý: ${CUSTOMERS.length}`);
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
    await loadCustomers();
    if (window.lucide) window.lucide.createIcons();
  });
})();
