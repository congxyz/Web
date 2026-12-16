/* CTTSHOP Quản trị - Logic trang Quản lý khách hàng */
(function () {
  'use strict';

  const PAGE_SIZE = 7;

  const SEGMENT_LABELS = {
    VIP: 'VIP',
    Returning: 'Thân thiết',
    New: 'Mới'
  };

  const CUSTOMERS = [
    {
      id: 'KH-1001',
      name: 'Nguyễn Minh Anh',
      initials: 'MA',
      email: 'minhanh@gmail.com',
      location: 'Hà Nội',
      orders: 4,
      totalSpent: 112960000,
      segment: 'Returning',
      lastOrder: '12/12/2026',
      lastOrderTs: 2026121209,
      recentItem: 'MacBook Air 13" + iPhone 17 Pro (#CTT-260418)',
      notes: 'Khách hàng quen, ưu tiên giao hàng tiêu chuẩn về khu vực Thanh Xuân.'
    },
    {
      id: 'KH-1002',
      name: 'Trần Hoàng Nam',
      initials: 'HN',
      email: 'hoangnam.tran@gmail.com',
      location: 'TP. Hồ Chí Minh',
      orders: 1,
      totalSpent: 20500000,
      segment: 'New',
      lastOrder: '12/12/2026',
      lastOrderTs: 2026121208,
      recentItem: 'Samsung Galaxy S26 (#CTT-260417)',
      notes: 'Đơn hàng đầu tiên đặt qua giao diện di động.'
    },
    {
      id: 'KH-1003',
      name: 'Lê Thảo Linh',
      initials: 'TL',
      email: 'thaolinh.le@gmail.com',
      location: 'Đà Nẵng',
      orders: 9,
      totalSpent: 248910000,
      segment: 'VIP',
      lastOrder: '11/12/2026',
      lastOrderTs: 2026121117,
      recentItem: 'Dell XPS 13 (#CTT-260415)',
      notes: 'Thường xuyên đặt laptop cho nhóm thiết kế định kỳ mỗi quý.'
    },
    {
      id: 'KH-1004',
      name: 'Phạm Quốc Bảo',
      initials: 'QB',
      email: 'quocbao.pham@gmail.com',
      location: 'Hải Phòng',
      orders: 3,
      totalSpent: 68940000,
      segment: 'Returning',
      lastOrder: '11/12/2026',
      lastOrderTs: 2026121114,
      recentItem: 'Xiaomi 17 Ultra (#CTT-260412)',
      notes: 'Yêu cầu gọi điện xác nhận trước khi giao các đơn giá trị cao.'
    },
    {
      id: 'KH-1005',
      name: 'Vũ Ngọc Hà',
      initials: 'NH',
      email: 'ngocha.vu@gmail.com',
      location: 'Hà Nội',
      orders: 1,
      totalSpent: 22990000,
      segment: 'New',
      lastOrder: '10/12/2026',
      lastOrderTs: 2026121016,
      recentItem: 'ASUS Zenbook 14 OLED (#CTT-260409)',
      notes: 'Đã đăng ký nhận bản tin khuyến mãi khi thanh toán.'
    },
    {
      id: 'KH-1006',
      name: 'Đặng Minh Quân',
      initials: 'MQ',
      email: 'minhquan.dang@gmail.com',
      location: 'TP. Hồ Chí Minh',
      orders: 5,
      totalSpent: 142950000,
      segment: 'Returning',
      lastOrder: '09/12/2026',
      lastOrderTs: 2026120919,
      recentItem: 'HP Spectre x360 14" (#CTT-260404)',
      notes: 'Thường nâng cấp thiết bị làm việc vào dịp cuối năm.'
    },
    {
      id: 'KH-1007',
      name: 'Hoàng Khánh Vy',
      initials: 'KV',
      email: 'khanhvy.hoang@gmail.com',
      location: 'TP. Hồ Chí Minh',
      orders: 12,
      totalSpent: 364880000,
      segment: 'VIP',
      lastOrder: '08/12/2026',
      lastOrderTs: 2026120815,
      recentItem: 'MacBook Pro 16" (#CTT-260398)',
      notes: 'Thành viên VIP lâu năm, đủ điều kiện ưu tiên đặt trước sản phẩm mới.'
    },
    {
      id: 'KH-1008',
      name: 'Bùi Đức Anh',
      initials: 'ĐA',
      email: 'ducanh.bui@gmail.com',
      location: 'Cần Thơ',
      orders: 4,
      totalSpent: 98460000,
      segment: 'Returning',
      lastOrder: '07/12/2026',
      lastOrderTs: 2026120711,
      recentItem: 'Samsung Galaxy S26 Ultra (#CTT-260392)',
      notes: 'Thường sử dụng Trợ lý AI CTTSHOP để so sánh cấu hình trước khi mua.'
    },
    {
      id: 'KH-1009',
      name: 'Đỗ Phương Anh',
      initials: 'PA',
      email: 'phuonganh.do@gmail.com',
      location: 'Hà Nội',
      orders: 8,
      totalSpent: 219520000,
      segment: 'VIP',
      lastOrder: '06/12/2026',
      lastOrderTs: 2026120618,
      recentItem: 'iPhone 17 Pro Max (#CTT-260387)',
      notes: 'Hay đặt combo laptop và điện thoại cho gia đình.'
    },
    {
      id: 'KH-1010',
      name: 'Ngô Gia Huy',
      initials: 'GH',
      email: 'giahuy.ngo@gmail.com',
      location: 'Bình Dương',
      orders: 1,
      totalSpent: 21990000,
      segment: 'New',
      lastOrder: '05/12/2026',
      lastOrderTs: 2026120514,
      recentItem: 'Lenovo Yoga 7 14" (#CTT-260381)',
      notes: 'Được giới thiệu từ khách hàng thân thiết của CTTSHOP.'
    },
    {
      id: 'KH-1011',
      name: 'Dương Mai Chi',
      initials: 'MC',
      email: 'maichi.duong@gmail.com',
      location: 'TP. Hồ Chí Minh',
      orders: 11,
      totalSpent: 312450000,
      segment: 'VIP',
      lastOrder: '04/12/2026',
      lastOrderTs: 2026120416,
      recentItem: 'Lenovo ThinkPad X1 Carbon (#CTT-260376)',
      notes: 'Phụ trách mua sắm thiết bị công nghệ cho doanh nghiệp nhỏ.'
    },
    {
      id: 'KH-1012',
      name: 'Lý Tuấn Kiệt',
      initials: 'TK',
      email: 'tuankiet.ly@gmail.com',
      location: 'Đồng Nai',
      orders: 3,
      totalSpent: 76970000,
      segment: 'Returning',
      lastOrder: '03/12/2026',
      lastOrderTs: 2026120312,
      recentItem: 'MacBook Air 13" (#CTT-260370)',
      notes: 'Cần xuất hóa đơn điện tử VAT qua email sau mỗi đơn hàng.'
    },
    {
      id: 'KH-1013',
      name: 'Trịnh Thu Trang',
      initials: 'TT',
      email: 'thutrang.trinh@gmail.com',
      location: 'Huế',
      orders: 1,
      totalSpent: 18950000,
      segment: 'New',
      lastOrder: '02/12/2026',
      lastOrderTs: 2026120210,
      recentItem: 'Xiaomi 17 (#CTT-260364)',
      notes: 'Mua hàng trong chương trình ưu đãi điện thoại cuối năm.'
    },
    {
      id: 'KH-1014',
      name: 'Phan Hải Đăng',
      initials: 'HĐ',
      email: 'haidang.phan@gmail.com',
      location: 'Nha Trang',
      orders: 6,
      totalSpent: 164940000,
      segment: 'Returning',
      lastOrder: '01/12/2026',
      lastOrderTs: 2026120115,
      recentItem: 'ASUS ROG Zephyrus G14 (#CTT-260359)',
      notes: 'Quan tâm các dòng laptop gaming và màn hình OLED.'
    },
    {
      id: 'KH-1015',
      name: 'Võ Thanh Trúc',
      initials: 'TT',
      email: 'thanhtruc.vo@gmail.com',
      location: 'TP. Hồ Chí Minh',
      orders: 7,
      totalSpent: 198430000,
      segment: 'VIP',
      lastOrder: '29/11/2026',
      lastOrderTs: 2026112913,
      recentItem: 'iPhone 18 Pro (#CTT-260351)',
      notes: 'Luôn đăng ký gói bảo hành mở rộng chính hãng.'
    },
    {
      id: 'KH-1016',
      name: 'Nguyễn Quang Huy',
      initials: 'QH',
      email: 'quanghuy.nguyen@gmail.com',
      location: 'Hà Nội',
      orders: 4,
      totalSpent: 118960000,
      segment: 'Returning',
      lastOrder: '28/11/2026',
      lastOrderTs: 2026112817,
      recentItem: 'MacBook Pro 14" (#CTT-260344)',
      notes: 'Kỹ sư phần mềm, thường chọn phiên bản RAM 18GB trở lên.'
    },
    {
      id: 'KH-1017',
      name: 'Huỳnh Bảo Ngọc',
      initials: 'BN',
      email: 'baongoc.huynh@gmail.com',
      location: 'Vũng Tàu',
      orders: 1,
      totalSpent: 28490000,
      segment: 'New',
      lastOrder: '26/11/2026',
      lastOrderTs: 2026112611,
      recentItem: 'iPhone 17 (#CTT-260338)',
      notes: 'Thanh toán bằng thẻ ngân hàng và chọn giao hàng nhanh.'
    },
    {
      id: 'KH-1018',
      name: 'Cao Văn Thịnh',
      initials: 'VT',
      email: 'vanthinh.cao@gmail.com',
      location: 'Đà Nẵng',
      orders: 5,
      totalSpent: 134950000,
      segment: 'Returning',
      lastOrder: '25/11/2026',
      lastOrderTs: 2026112516,
      recentItem: 'Dell XPS 15 (#CTT-260331)',
      notes: 'Khách hàng quay lại mua sắm đều đặn từ năm 2024.'
    },
    {
      id: 'KH-1019',
      name: 'Mai Lan Hương',
      initials: 'LH',
      email: 'lanhuong.mai@gmail.com',
      location: 'Hà Nội',
      orders: 10,
      totalSpent: 289400000,
      segment: 'VIP',
      lastOrder: '23/11/2026',
      lastOrderTs: 2026112309,
      recentItem: 'iPhone 18 Pro Max (#CTT-260324)',
      notes: 'Tài khoản VIP doanh nghiệp, thay mới thiết bị theo chu kỳ.'
    },
    {
      id: 'KH-1020',
      name: 'Lâm Thành Đạt',
      initials: 'TĐ',
      email: 'thanhdat.lam@gmail.com',
      location: 'Bắc Ninh',
      orders: 2,
      totalSpent: 40190000,
      segment: 'Returning',
      lastOrder: '21/11/2026',
      lastOrderTs: 2026112114,
      recentItem: 'HP Pavilion 15 (#CTT-260318)',
      notes: 'Nâng cấp từ laptop sinh viên lên dòng mỏng nhẹ văn phòng.'
    },
    {
      id: 'KH-1021',
      name: 'Tạ Mỹ Duyên',
      initials: 'MD',
      email: 'myduyen.ta@gmail.com',
      location: 'Nghệ An',
      orders: 1,
      totalSpent: 24200000,
      segment: 'New',
      lastOrder: '19/11/2026',
      lastOrderTs: 2026111915,
      recentItem: 'Samsung Galaxy S26+ (#CTT-260312)',
      notes: 'Đã đăng ký nhận thông báo khi có hàng mới.'
    }
  ];

  let activeSegment = 'All';
  let searchQuery = '';
  let sortBy = 'recent';
  let currentPage = 1;
  const selectedIds = new Set();

  function escapeHtml(value) {
    return String(value)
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

  function getInitials(fullName) {
    const parts = String(fullName || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return 'KH';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function syncStorefrontAccount() {
    try {
      const rawProfile = localStorage.getItem('ctt_account_profile');
      const rawOrders = localStorage.getItem('ctt_account_orders');
      const rawAddresses = localStorage.getItem('ctt_account_addresses');
      const primary = CUSTOMERS[0];
      if (!primary) return;

      if (rawProfile) {
        const profile = JSON.parse(rawProfile);
        if (profile && profile.fullName) {
          primary.name = profile.fullName;
          primary.initials = getInitials(profile.fullName);
        }
        if (profile && profile.email) {
          primary.email = profile.email;
        }
      }

      if (rawAddresses) {
        const addresses = JSON.parse(rawAddresses);
        if (Array.isArray(addresses) && addresses.length > 0) {
          const defAddr = addresses.find((a) => a && a.isDefault) || addresses[0];
          if (defAddr && defAddr.address) {
            const parts = String(defAddr.address).split(',');
            const city = parts[parts.length - 1].replace(/^Thành phố\s+/i, '').trim();
            if (city) primary.location = city;
          }
        }
      }

      if (rawOrders) {
        const orders = JSON.parse(rawOrders);
        if (Array.isArray(orders) && orders.length > 0) {
          const activeOrders = orders.filter((o) => o && o.status !== 'cancelled');
          if (activeOrders.length > 0) {
            primary.orders = activeOrders.length;
            primary.totalSpent = activeOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
            const latest = activeOrders[0];
            if (latest.dateLabel) primary.lastOrder = latest.dateLabel;
            if (Array.isArray(latest.items) && latest.items.length > 0) {
              const names = latest.items.map((it) => it.name).filter(Boolean).join(' + ');
              primary.recentItem = latest.code ? `${names} (${latest.code})` : names;
            }
          }
        }
      }
    } catch (_) {
      // Giữ nguyên dữ liệu mẫu mặc định nếu không đọc được localStorage
    }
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
    return Number(amount).toLocaleString('vi-VN') + '₫';
  }

  function getSegmentLabel(segment) {
    return SEGMENT_LABELS[segment] || segment;
  }

  function getSegmentBadgeClass(segment) {
    if (segment === 'VIP') return 'segment-vip';
    if (segment === 'New') return 'segment-new';
    return 'segment-returning';
  }

  function getFilteredCustomers() {
    const filtered = CUSTOMERS.filter((customer) => {
      if (activeSegment !== 'All' && customer.segment !== activeSegment) {
        return false;
      }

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
    if (sortBy === 'spent_desc') {
      sorted.sort((a, b) => b.totalSpent - a.totalSpent);
    } else if (sortBy === 'orders_desc') {
      sorted.sort((a, b) => b.orders - a.orders || b.totalSpent - a.totalSpent);
    } else if (sortBy === 'name_asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    } else {
      sorted.sort((a, b) => b.lastOrderTs - a.lastOrderTs);
    }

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

    const checkedCount = pageItems.filter((c) => selectedIds.has(c.id)).length;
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
        </tr>
      `;
    } else {
      tbody.innerHTML = pageItems
        .map((customer) => {
          const isChecked = selectedIds.has(customer.id) ? 'checked' : '';
          const badgeClass = getSegmentBadgeClass(customer.segment);
          const segmentLabel = getSegmentLabel(customer.segment);

          return `
            <tr>
              <td>
                <input
                  type="checkbox"
                  class="checkbox-input row-checkbox"
                  data-customer-id="${escapeHtml(customer.id)}"
                  aria-label="Chọn ${escapeHtml(customer.name)}"
                  ${isChecked}
                />
              </td>
              <td>
                <div class="customer-identity">
                  <span class="customer-initials">${escapeHtml(customer.initials)}</span>
                  <div class="customer-contact">
                    <button
                      type="button"
                      class="customer-name-btn"
                      data-open-customer="${escapeHtml(customer.id)}"
                    >${escapeHtml(customer.name)}</button>
                    <span class="customer-email">${escapeHtml(customer.email)}</span>
                  </div>
                </div>
              </td>
              <td class="location-cell">${escapeHtml(customer.location)}</td>
              <td class="orders-cell">${customer.orders}</td>
              <td class="spent-cell">${formatCurrency(customer.totalSpent)}</td>
              <td>
                <span class="status-badge ${badgeClass}">${escapeHtml(segmentLabel)}</span>
              </td>
              <td class="last-order-cell">${escapeHtml(customer.lastOrder)}</td>
              <td class="action-cell">
                <button
                  class="icon-btn row-ellipsis-btn"
                  type="button"
                  title="Xem chi tiết khách hàng"
                  aria-label="Quản lý ${escapeHtml(customer.name)}"
                  data-open-customer="${escapeHtml(customer.id)}"
                >
                  <i data-lucide="ellipsis"></i>
                </button>
              </td>
            </tr>
          `;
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
        if (checkbox.checked) {
          selectedIds.add(id);
        } else {
          selectedIds.delete(id);
        }
        syncSelectAllCheckbox(pageItems);
      });
    });

    tbody.querySelectorAll('[data-open-customer]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        openCustomerModal(trigger.dataset.openCustomer);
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
      `<button class="page-btn" type="button" aria-label="Trang trước" data-page="${currentPage - 1}" ${
        currentPage === 1 ? 'disabled' : ''
      }>‹</button>`
    );

    for (let i = 1; i <= totalPages; i++) {
      buttons.push(
        `<button class="page-btn ${i === currentPage ? 'is-active' : ''}" type="button" data-page="${i}" ${
          i === currentPage ? 'aria-current="page"' : ''
        }>${i}</button>`
      );
    }

    buttons.push(
      `<button class="page-btn" type="button" aria-label="Trang sau" data-page="${currentPage + 1}" ${
        currentPage === totalPages ? 'disabled' : ''
      }>›</button>`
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
    if (segmentSelect && segmentSelect.value !== segment) {
      segmentSelect.value = segment;
    }

    renderTable();
  }

  function openCustomerModal(customerId) {
    const customer = CUSTOMERS.find((c) => c.id === customerId);
    const backdrop = document.getElementById('customerModalBackdrop');
    if (!customer || !backdrop) return;

    document.getElementById('customerEditId').value = customer.id;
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
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function closeCustomerModal() {
    const backdrop = document.getElementById('customerModalBackdrop');
    if (backdrop) backdrop.classList.remove('is-open');
  }

  function exportCustomersCsv() {
    const filtered = getFilteredCustomers();
    const selected = filtered.filter((c) => selectedIds.has(c.id));
    const dataset = selected.length > 0 ? selected : filtered;

    if (dataset.length === 0) {
      showToast('Không có khách hàng nào để xuất dữ liệu');
      return;
    }

    const headers = ['Mã KH', 'Họ tên', 'Email', 'Khu vực', 'Số đơn hàng', 'Tổng chi tiêu (VNĐ)', 'Phân khúc', 'Đơn gần nhất'];
    const rows = dataset.map((c) =>
      [c.id, c.name, c.email, c.location, c.orders, c.totalSpent, getSegmentLabel(c.segment), c.lastOrder]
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

    const scopeLabel = selected.length > 0 ? `${selected.length} khách hàng đã chọn` : `${dataset.length} khách hàng`;
    showToast(`Đã xuất danh sách ${scopeLabel} (CSV)`);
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
        if (
          sidebar.classList.contains('is-open') &&
          !sidebar.contains(e.target) &&
          !mobileMenuBtn.contains(e.target)
        ) {
          sidebar.classList.remove('is-open');
        }
      });
    }

    document.querySelectorAll('#customerSegments .segment-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        setSegmentFilter(tab.dataset.segment);
      });
    });

    const segmentSelect = document.getElementById('segmentFilter');
    if (segmentSelect) {
      segmentSelect.addEventListener('change', (e) => {
        setSegmentFilter(e.target.value);
      });
    }

    const sortSelect = document.getElementById('sortFilter');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        sortBy = e.target.value;
        currentPage = 1;
        renderTable();
      });
    }

    const searchInput = document.getElementById('customerSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim();
        currentPage = 1;
        renderTable();
      });
    }

    const selectAll = document.getElementById('selectAllCheckbox');
    if (selectAll) {
      selectAll.addEventListener('change', (e) => {
        document.querySelectorAll('.row-checkbox').forEach((cb) => {
          cb.checked = e.target.checked;
          const id = cb.dataset.customerId;
          if (e.target.checked) {
            selectedIds.add(id);
          } else {
            selectedIds.delete(id);
          }
        });
      });
    }

    const exportBtn = document.getElementById('exportCustomersBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', exportCustomersCsv);
    }

    const viewReturningBtn = document.getElementById('viewReturningBtn');
    if (viewReturningBtn) {
      viewReturningBtn.addEventListener('click', () => {
        setSegmentFilter('Returning');
        const directoryEl = document.getElementById('customerDirectory');
        if (directoryEl) {
          directoryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        showToast('Đã lọc danh sách theo khách hàng Thân thiết');
      });
    }

    const closeBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelModalBtn');
    const backdrop = document.getElementById('customerModalBackdrop');
    if (closeBtn) closeBtn.addEventListener('click', closeCustomerModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeCustomerModal);
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeCustomerModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeCustomerModal();
    });

    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', () => {
        const email = document.getElementById('modalEmail').textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(email)
            .then(() => showToast(`Đã sao chép ${email}`))
            .catch(() => showToast(`Email: ${email}`));
        } else {
          showToast(`Email: ${email}`);
        }
      });
    }

    const form = document.getElementById('customerDetailForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('customerEditId').value;
        const customer = CUSTOMERS.find((c) => c.id === id);
        if (!customer) return;

        customer.location = document.getElementById('fieldLocation').value.trim() || customer.location;
        customer.segment = document.getElementById('fieldSegment').value;
        customer.notes = document.getElementById('fieldNotes').value.trim();

        closeCustomerModal();
        renderTable();
        showToast(`Đã cập nhật thông tin của ${customer.name}`);
      });
    }

    const notifBtn = document.getElementById('notificationBtn');
    if (notifBtn) {
      notifBtn.addEventListener('click', () => {
        showToast('Có 12 khách hàng mới đăng ký tại CTTSHOP trong tuần này');
      });
    }

    document.querySelectorAll('[data-placeholder-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        showToast(`Trang ${el.dataset.placeholderNav} đang được phát triển`);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncStorefrontAccount();
    initEvents();
    renderTable();
    if (window.lucide) {
      window.lucide.createIcons();
    }
  });
})();
