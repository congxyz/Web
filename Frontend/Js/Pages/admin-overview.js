/* CTTSHOP Quản trị - Logic trang Tổng quan (dữ liệu thực từ PostgreSQL API) */
import { getOverviewStats } from '../../Service/OrderService.js';
import { getStoredUser, getToken } from '../../Service/UserService.js';

(function () {
  'use strict';

  let MONTHLY_REVENUE = [];
  let RECENT_ORDERS = [];
  let selectedMonthIndex = 11;
  let visibleMonthsCount = 12;

  const STATUS_META = {
    pending: { label: 'Chờ duyệt', badge: 'info' },
    in_transit: { label: 'Đang giao', badge: 'info' },
    delivered: { label: 'Đã giao', badge: 'success' },
    cancelled: { label: 'Đã hủy', badge: 'warning' }
  };

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
  }

  function formatCurrency(value) {
    return `${(Number(value) || 0).toLocaleString('vi-VN')}₫`;
  }

  function formatShortMoney(value) {
    const n = Number(value) || 0;
    if (n >= 1e9) return `${(n / 1e9).toFixed(2).replace('.', ',')} tỷ₫`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace('.', ',')} tr₫`;
    return formatCurrency(n);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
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
    const subEl = document.querySelector('.page-subtitle');
    if (subEl) subEl.textContent = `Chào mừng trở lại, ${user.fullName}. Dưới đây là tình hình kinh doanh thực tế từ PostgreSQL.`;
    return true;
  }

  function renderKpis(stats) {
    const values = document.querySelectorAll('.metrics-grid .metric-value');
    const deltas = document.querySelectorAll('.metrics-grid .metric-delta');
    if (values[0]) {
      values[0].textContent = formatShortMoney(stats.totalRevenue);
      values[0].title = formatCurrency(stats.totalRevenue);
    }
    if (deltas[0]) deltas[0].textContent = 'Tổng doanh thu thực tế (không tính đơn hủy)';
    if (values[1]) values[1].textContent = String(stats.totalOrders);
    if (deltas[1]) deltas[1].textContent = `${stats.deliveredOrders} đã giao · ${stats.pendingOrders} chờ duyệt`;
    if (values[2]) values[2].textContent = String(stats.totalCustomers);
    if (deltas[2]) deltas[2].textContent = 'Tài khoản khách hàng trong PostgreSQL';
    if (values[3]) {
      const rate = stats.totalOrders > 0 ? ((stats.deliveredOrders / stats.totalOrders) * 100).toFixed(1).replace('.', ',') : '0,0';
      values[3].textContent = `${rate}%`;
    }
    if (deltas[3]) deltas[3].textContent = 'Tỷ lệ giao hàng thành công';

    // Category donut
    const donutTotal = document.querySelector('.donut-total');
    if (donutTotal) donutTotal.textContent = String(stats.totalOrders);

    const laptopPct = stats.categoryShare?.laptop ?? 50;
    const phonePct = stats.categoryShare?.phone ?? 50;
    const pctEls = document.querySelectorAll('.legend-pct');
    if (pctEls[0]) pctEls[0].textContent = `${laptopPct}%`;
    if (pctEls[1]) pctEls[1].textContent = `${phonePct}%`;

    const circles = document.querySelectorAll('.donut-svg circle');
    if (circles[1]) {
      const circumference = 2 * Math.PI * 66;
      const dash = Math.round((laptopPct / 100) * circumference);
      circles[1].setAttribute('stroke-dasharray', `${dash} ${Math.round(circumference)}`);
    }

    const guidanceDesc = document.querySelector('.guidance-desc');
    if (guidanceDesc) {
      guidanceDesc.textContent = `${stats.pendingOrders} đơn hàng chờ duyệt · ${stats.inTransitOrders} đơn đang giao · ${stats.lowStockProducts} sản phẩm sắp hết hàng`;
    }
  }

  function renderBars() {
    const barsEl = document.getElementById('revenueBars');
    const totalEl = document.getElementById('selectedMonthTotal');
    const growthEl = document.getElementById('selectedMonthGrowth');
    const footnoteEl = document.getElementById('chartFootnote');
    if (!barsEl || MONTHLY_REVENUE.length === 0) return;

    const sliceStart = Math.max(0, MONTHLY_REVENUE.length - visibleMonthsCount);
    const visibleData = MONTHLY_REVENUE.slice(sliceStart);

    if (selectedMonthIndex < sliceStart || selectedMonthIndex >= MONTHLY_REVENUE.length) {
      selectedMonthIndex = MONTHLY_REVENUE.length - 1;
    }

    barsEl.innerHTML = visibleData
      .map((item, idx) => {
        const actualIndex = sliceStart + idx;
        const activeClass = actualIndex === selectedMonthIndex ? 'is-selected' : '';
        return `
          <div class="month-col ${activeClass}" data-month-index="${actualIndex}" title="${esc(item.full)}: ${formatCurrency(item.amount)}">
            <div class="month-bar" style="height: ${item.height}px;"></div>
            <span class="month-label">${esc(item.key)}</span>
          </div>`;
      })
      .join('');

    const current = MONTHLY_REVENUE[selectedMonthIndex];
    if (totalEl) totalEl.textContent = formatCurrency(current.amount);
    if (growthEl) growthEl.textContent = `↗ ${String(current.growth).replace('+', '')}`;
    if (footnoteEl) {
      footnoteEl.textContent = `${visibleMonthsCount} tháng gần nhất · Đang chọn ${current.full} (${current.ordersCount} đơn) · Dữ liệu trực tiếp từ PostgreSQL`;
    }

    barsEl.querySelectorAll('.month-col').forEach((col) => {
      col.addEventListener('click', () => {
        selectedMonthIndex = Number(col.dataset.monthIndex);
        renderBars();
      });
    });
  }

  function renderRecentOrders() {
    const tbody = document.getElementById('recentOrdersBody');
    if (!tbody) return;

    if (RECENT_ORDERS.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted);">Chưa có đơn hàng nào.</td></tr>';
      return;
    }

    tbody.innerHTML = RECENT_ORDERS.map((order) => {
      const meta = STATUS_META[order.orderStatus] || STATUS_META.pending;
      const itemsText = (order.items || []).map((it) => it.name).join(' + ');
      return `
        <tr>
          <td><a href="admin-orders.html" class="order-id-link">${esc(order.code)}</a></td>
          <td>
            <div class="customer-name">${esc(order.customerName)}</div>
            <div class="customer-items">${esc(itemsText)}</div>
          </td>
          <td>${esc(order.dateLabel)}</td>
          <td>${formatCurrency(order.total)}</td>
          <td><span class="status-badge ${meta.badge}">${esc(meta.label)}</span></td>
          <td style="text-align: right;">
            <a class="icon-btn" href="admin-orders.html" aria-label="Quản lý đơn hàng">
              <i data-lucide="ellipsis"></i>
            </a>
          </td>
        </tr>`;
    }).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  function exportOverviewCsv() {
    const headers = ['Mã đơn', 'Khách hàng', 'Sản phẩm', 'Ngày đặt', 'Tổng tiền', 'Trạng thái'];
    const rows = RECENT_ORDERS.map((o) =>
      [
        o.code,
        o.customerName,
        (o.items || []).map((it) => it.name).join(' + '),
        o.dateLabel,
        o.total,
        (STATUS_META[o.orderStatus] || STATUS_META.pending).label
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cttshop-bao-cao-tong-quan.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất báo cáo tổng quan (CSV)');
  }

  function initEvents() {
    const sidebar = document.getElementById('adminSidebar');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn && sidebar) {
      mobileMenuBtn.addEventListener('click', () => sidebar.classList.toggle('is-open'));
    }

    document.getElementById('chartRangeSelect')?.addEventListener('change', (e) => {
      visibleMonthsCount = Number(e.target.value);
      renderBars();
    });

    document.getElementById('exportReportBtn')?.addEventListener('click', exportOverviewCsv);

    document.getElementById('notificationBtn')?.addEventListener('click', () => {
      showToast('Hệ thống đang đồng bộ dữ liệu trực tiếp từ PostgreSQL');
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
    try {
      const stats = await getOverviewStats();
      MONTHLY_REVENUE = stats.monthlyRevenue || [];
      RECENT_ORDERS = stats.recentOrders || [];
      // Select last month with revenue or December
      const lastActiveIdx = [...MONTHLY_REVENUE].reverse().findIndex((m) => m.amount > 0);
      selectedMonthIndex = lastActiveIdx >= 0 ? MONTHLY_REVENUE.length - 1 - lastActiveIdx : MONTHLY_REVENUE.length - 1;
      renderKpis(stats);
      renderBars();
      renderRecentOrders();
    } catch (err) {
      showToast(err.message || 'Không thể tải dữ liệu tổng quan.');
    }
    if (window.lucide) window.lucide.createIcons();
  });
})();
