/* CTT Admin - Trang Tổng quan */
(function () {
  'use strict';

  const MONTHLY_REVENUE = [
    { key: 'T12', full: 'Thg 12/2025', amount: 42100, growth: '+4.2%', height: 50.4 },
    { key: 'T1', full: 'Thg 1/2026', amount: 61200, growth: '+6.1%', height: 73.2 },
    { key: 'T2', full: 'Thg 2/2026', amount: 50400, growth: '+3.8%', height: 60 },
    { key: 'T3', full: 'Thg 3/2026', amount: 75200, growth: '+7.5%', height: 90 },
    { key: 'T4', full: 'Thg 4/2026', amount: 64100, growth: '+5.4%', height: 76.8 },
    { key: 'T5', full: 'Thg 5/2026', amount: 86200, growth: '+8.9%', height: 103.2 },
    { key: 'T6', full: 'Thg 6/2026', amount: 75100, growth: '+6.2%', height: 90 },
    { key: 'T7', full: 'Thg 7/2026', amount: 108300, growth: '+9.4%', height: 129.6 },
    { key: 'T8', full: 'Thg 8/2026', amount: 97200, growth: '+8.1%', height: 116.4 },
    { key: 'T9', full: 'Thg 9/2026', amount: 113400, growth: '+10.6%', height: 135.6 },
    { key: 'T10', full: 'Thg 10/2026', amount: 119200, growth: '+11.2%', height: 142.8 },
    { key: 'T11', full: 'Thg 11/2026', amount: 128430, growth: '+12.8%', height: 153.6 }
  ];

  const RECENT_ORDERS = [
    {
      id: '#CTT-10482',
      customer: 'Sophie Martin',
      items: 'MacBook Air + iPhone 16 Pro',
      date: '04/11/2026',
      amount: '$2,373.84',
      status: 'Đang xử lý',
      badge: 'info'
    },
    {
      id: '#CTT-10481',
      customer: 'James Wilson',
      items: 'Samsung Galaxy S25',
      date: '04/11/2026',
      amount: '$862.92',
      status: 'Đang giao',
      badge: 'info'
    },
    {
      id: '#CTT-10480',
      customer: 'Emma Chen',
      items: 'Dell XPS 13',
      date: '04/11/2026',
      amount: '$1,510.92',
      status: 'Đã giao',
      badge: 'success'
    },
    {
      id: '#CTT-10479',
      customer: 'Noah Williams',
      items: 'Google Pixel 9',
      date: '03/11/2026',
      amount: '$754.92',
      status: 'Tạm giữ',
      badge: 'warning'
    },
    {
      id: '#CTT-10478',
      customer: 'Olivia Brown',
      items: 'ASUS Zenbook 14 OLED',
      date: '03/11/2026',
      amount: '$1,078.92',
      status: 'Đã giao',
      badge: 'success'
    }
  ];

  let selectedMonthIndex = MONTHLY_REVENUE.length - 1;
  let visibleMonthsCount = 12;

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
    return '$' + value.toLocaleString('en-US');
  }

  function renderBars() {
    const barsEl = document.getElementById('revenueBars');
    const totalEl = document.getElementById('selectedMonthTotal');
    const growthEl = document.getElementById('selectedMonthGrowth');
    const footnoteEl = document.getElementById('chartFootnote');
    if (!barsEl) return;

    const sliceStart = MONTHLY_REVENUE.length - visibleMonthsCount;
    const visibleData = MONTHLY_REVENUE.slice(sliceStart);

    if (selectedMonthIndex < sliceStart) {
      selectedMonthIndex = MONTHLY_REVENUE.length - 1;
    }

    barsEl.innerHTML = visibleData
      .map((item, idx) => {
        const actualIndex = sliceStart + idx;
        const activeClass = actualIndex === selectedMonthIndex ? 'is-selected' : '';
        return `
          <div class="month-col ${activeClass}" data-month-index="${actualIndex}" title="${item.full}: ${formatCurrency(item.amount)}">
            <div class="month-bar" style="height: ${item.height}px;"></div>
            <span class="month-label">${item.key}</span>
          </div>
        `;
      })
      .join('');

    const current = MONTHLY_REVENUE[selectedMonthIndex];
    if (totalEl) totalEl.textContent = formatCurrency(current.amount);
    if (growthEl) growthEl.textContent = `↗ ${current.growth.replace('+', '')}`;
    if (footnoteEl) {
      footnoteEl.textContent = `${visibleMonthsCount} tháng gần nhất · Đang chọn ${current.full} · Dữ liệu minh họa`;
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

    tbody.innerHTML = RECENT_ORDERS.map(
      (order) => `
      <tr>
        <td><a href="#order-${order.id}" class="order-id-link">${order.id}</a></td>
        <td>
          <div class="customer-name">${order.customer}</div>
          <div class="customer-items">${order.items}</div>
        </td>
        <td>${order.date}</td>
        <td>${order.amount}</td>
        <td><span class="status-badge ${order.badge}">${order.status}</span></td>
        <td style="text-align: right;">
          <button class="icon-btn" type="button" aria-label="Thao tác đơn hàng" data-order-action="${order.id}">
            <i data-lucide="ellipsis"></i>
          </button>
        </td>
      </tr>
    `
    ).join('');

    tbody.querySelectorAll('[data-order-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showToast(`Đang xem tùy chọn cho đơn ${btn.dataset.orderAction}`);
      });
    });
  }

  function exportOverviewCsv() {
    const headers = ['Mã đơn', 'Khách hàng', 'Sản phẩm', 'Ngày đặt', 'Tổng tiền', 'Trạng thái'];
    const rows = RECENT_ORDERS.map((o) =>
      [o.id, o.customer, o.items, o.date, o.amount, o.status]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ctt-bao-cao-tong-quan.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất báo cáo tổng quan (CSV)');
  }

  function initEvents() {
    const sidebar = document.getElementById('adminSidebar');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn && sidebar) {
      mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('is-open');
      });
    }

    const rangeSelect = document.getElementById('chartRangeSelect');
    if (rangeSelect) {
      rangeSelect.addEventListener('change', (e) => {
        visibleMonthsCount = Number(e.target.value);
        renderBars();
      });
    }

    const exportBtn = document.getElementById('exportReportBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', exportOverviewCsv);
    }

    const notifBtn = document.getElementById('notificationBtn');
    if (notifBtn) {
      notifBtn.addEventListener('click', () => showToast('Bạn có 3 thông báo mới'));
    }

    document.querySelectorAll('[data-placeholder-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        showToast(`Trang ${el.dataset.placeholderNav} đang được phát triển`);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderBars();
    renderRecentOrders();
    initEvents();
    if (window.lucide) {
      window.lucide.createIcons();
    }
  });
})();
