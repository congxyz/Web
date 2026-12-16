/* CTTSHOP – Trang Điện thoại: tải dữ liệu từ PostgreSQL qua API /api/smartphones. */
import { getSmartphones } from '../../Service/SmartphoneService.js';
import { addWishlist, getToken } from '../../Service/UserService.js';

(function () {
  'use strict';

  const PAGE_SIZE = 6;
  const STORAGE_OPTIONS = ['256GB', '512GB', '1TB', '2TB'];
  const OSES = ['iOS', 'Android'];
  const AVAILABILITY = [
    { value: 'instock', label: 'Còn hàng' },
    { value: 'onsale', label: 'Đang giảm giá' }
  ];

  let PRODUCTS = [];
  let BRANDS = [];
  let PRICE_MIN = 0;
  let PRICE_MAX = 0;
  let state;

  function defaultState() {
    return {
      brand: [],
      storage: [],
      os: [],
      availability: [],
      min: PRICE_MIN,
      max: PRICE_MAX,
      sort: 'featured',
      page: 1,
      q: ''
    };
  }

  // ---------- Tiện ích ----------
  const $ = (id) => document.getElementById(id);
  const money = (n) => `${(Number(n) || 0).toLocaleString('vi-VN')}₫`;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function toggle(list, v) {
    const i = list.indexOf(v);
    if (i >= 0) list.splice(i, 1);
    else list.push(v);
  }

  function savingLabel(n) {
    const m = n / 1000000;
    return 'Giảm ' + (m >= 1 ? (Math.round(m * 10) / 10).toString().replace('.', ',') + ' triệu' : money(n));
  }

  // ---------- Lọc & sắp xếp ----------
  function matches(p) {
    if (state.brand.length && !state.brand.includes(p.brand)) return false;
    if (state.os.length && !state.os.includes(p.os)) return false;
    if (state.storage.length && !state.storage.some((s) => (p.storages || []).includes(s))) return false;
    if (state.availability.includes('instock') && !p.inStock) return false;
    if (state.availability.includes('onsale') && !(p.saving > 0)) return false;
    if (p.price < state.min || p.price > state.max) return false;
    if (state.q && !p.name.toLowerCase().includes(state.q) && !p.brand.toLowerCase().includes(state.q)) return false;
    return true;
  }

  function sorted(list) {
    const out = list.slice();
    const by = {
      featured: (a, b) => a.order - b.order,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => (b.rating || 0) - (a.rating || 0) || b.reviews - a.reviews
    };
    return out.sort(by[state.sort] || by.featured);
  }

  // ---------- Hiển thị bộ lọc ----------
  function checkHtml(group, value, label, count, checked) {
    return (
      '<label class="check"><input type="checkbox" data-group="' + group + '" value="' + esc(value) + '"' +
      (checked ? ' checked' : '') + ' /><span class="box"></span>' + esc(label) + '<em>' + count + '</em></label>'
    );
  }

  function renderFilters() {
    $('filter-brand').innerHTML = BRANDS.map((b) => {
      const c = PRODUCTS.filter((p) => p.brand === b).length;
      return checkHtml('brand', b, b, c, state.brand.includes(b));
    }).join('');

    $('filter-storage').innerHTML = STORAGE_OPTIONS.map((s) => {
      const c = PRODUCTS.filter((p) => (p.storages || []).includes(s)).length;
      return checkHtml('storage', s, s, c, state.storage.includes(s));
    }).join('');

    $('filter-os').innerHTML = OSES.map((o) => {
      const c = PRODUCTS.filter((p) => p.os === o).length;
      return checkHtml('os', o, o, c, state.os.includes(o));
    }).join('');

    $('filter-availability').innerHTML = AVAILABILITY.map((a) => {
      const c = PRODUCTS.filter((p) => (a.value === 'instock' ? p.inStock : p.saving > 0)).length;
      return checkHtml('availability', a.value, a.label, c, state.availability.includes(a.value));
    }).join('');
  }

  function renderPriceControls() {
    const rMin = $('rangeMin');
    const rMax = $('rangeMax');
    [rMin, rMax].forEach((r) => {
      r.min = PRICE_MIN;
      r.max = PRICE_MAX;
      r.step = 10000;
    });
    rMin.value = state.min;
    rMax.value = state.max;
    $('priceMinInput').value = state.min.toLocaleString('vi-VN');
    $('priceMaxInput').value = state.max.toLocaleString('vi-VN');
    const span = PRICE_MAX - PRICE_MIN || 1;
    const left = ((state.min - PRICE_MIN) / span) * 100;
    const right = ((state.max - PRICE_MIN) / span) * 100;
    const fill = $('rangeFill');
    fill.style.left = `${left}%`;
    fill.style.width = `${right - left}%`;
  }

  // ---------- Hiển thị sản phẩm ----------
  function heartIcon() {
    return '<i data-lucide="heart" width="19" height="19" stroke-width="1.5" fill="none" stroke="currentColor"></i>';
  }

  function cardHtml(p) {
    const badge = p.saving ? savingLabel(p.saving) : p.tag;
    const rating = p.rating
      ? `<p class="card__rating"><span class="star">★</span> ${String(p.rating).replace('.', ',')} (${p.reviews.toLocaleString('vi-VN')})</p>`
      : '<p class="card__rating card__rating--empty">Chưa có đánh giá</p>';
    const detailHref = `/Frontend/Pages/productdetail.html?id=${encodeURIComponent(p.slug)}`;

    return `
      <article class="card">
        <div class="card__top">
          <span class="badge">${esc(badge)}</span>
          <button class="wish" type="button" data-wish="${p.id}" aria-label="Thêm vào yêu thích">${heartIcon()}</button>
        </div>
        <a href="${detailHref}" class="card__img" style="display:flex;text-decoration:none;">
          <img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" />
        </a>
        <h3 class="card__name"><a href="${detailHref}" style="color:inherit;text-decoration:none;">${esc(p.name)}</a></h3>
        <p class="card__spec">${esc(p.spec)}</p>
        ${rating}
        <p class="card__price">${money(p.price)}${p.oldPrice ? ` <del>${money(p.oldPrice)}</del>` : ''}</p>
        <button class="btn btn--primary btn--block" type="button" data-add data-slug="${esc(p.slug)}">
          <span class="plus">+</span> Thêm vào giỏ
        </button>
      </article>`;
  }

  function pageList(total, current) {
    const pages = [];
    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || Math.abs(i - current) <= 1) pages.push(i);
      else if (pages[pages.length - 1] !== '…') pages.push('…');
    }
    return pages;
  }

  function renderChips() {
    const chips = ['<span class="chip chip--static">Tất cả điện thoại</span>'];
    const labels = { availability: (v) => AVAILABILITY.find((a) => a.value === v)?.label || v };
    ['brand', 'storage', 'os', 'availability'].forEach((g) => {
      state[g].forEach((v) => {
        const label = labels[g] ? labels[g](v) : v;
        chips.push(
          `<span class="chip">${esc(label)} <button type="button" data-chip-group="${g}" data-chip-value="${esc(v)}" aria-label="Bỏ lọc ${esc(label)}">&times;</button></span>`
        );
      });
    });
    if (state.min !== PRICE_MIN || state.max !== PRICE_MAX) {
      chips.push(
        `<span class="chip">${money(state.min)} – ${money(state.max)} <button type="button" data-chip-group="price" aria-label="Bỏ lọc giá">&times;</button></span>`
      );
    }
    if (chips.length > 1) chips.push('<a href="#" class="link-muted" id="clearAll">Xóa tất cả</a>');
    $('chips').innerHTML = chips.join('');
  }

  function render() {
    const result = sorted(PRODUCTS.filter(matches));
    const total = result.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.page > pages) state.page = pages;
    const start = (state.page - 1) * PAGE_SIZE;
    const slice = result.slice(start, start + PAGE_SIZE);

    $('resultCount').textContent = total
      ? `Hiển thị ${slice.length} trong ${total} điện thoại`
      : 'Không có điện thoại phù hợp';

    $('productGrid').innerHTML = total
      ? slice.map(cardHtml).join('')
      : '<div class="empty">Không tìm thấy sản phẩm phù hợp. Hãy thử thay đổi bộ lọc.</div>';

    $('pagination').innerHTML = total > PAGE_SIZE
      ? `<button class="page page--arrow" data-page="${state.page - 1}"${state.page === 1 ? ' disabled' : ''} aria-label="Trang trước">&lsaquo;</button>` +
        pageList(pages, state.page).map((n) =>
          n === '…'
            ? '<span class="page page--dots">…</span>'
            : `<button class="page${n === state.page ? ' active' : ''}" data-page="${n}">${n}</button>`
        ).join('') +
        `<button class="page page--arrow" data-page="${state.page + 1}"${state.page === pages ? ' disabled' : ''} aria-label="Trang sau">&rsaquo;</button>`
      : '';

    $('pageInfo').textContent = total
      ? `Hiển thị ${start + 1}–${start + slice.length} trong ${total} điện thoại`
      : '';

    renderChips();
    renderPriceControls();
    if (window.lucide) window.lucide.createIcons();
  }

  function refresh(resetPage) {
    if (resetPage !== false) state.page = 1;
    renderFilters();
    render();
  }

  const parseMoney = (str) => parseInt(String(str).replace(/\D/g, ''), 10);

  function bind() {
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('.check input')) {
        toggle(state[t.dataset.group], t.value);
        refresh();
      }
    });

    document.addEventListener('click', async (e) => {
      const t = e.target;

      const title = t.closest('.filter-group__title');
      if (title && title.tagName === 'BUTTON') {
        title.parentNode.classList.toggle('collapsed');
        return;
      }

      const chip = t.closest('[data-chip-group]');
      if (chip) {
        const g = chip.dataset.chipGroup;
        if (g === 'price') {
          state.min = PRICE_MIN;
          state.max = PRICE_MAX;
        } else {
          toggle(state[g], chip.dataset.chipValue);
        }
        refresh();
        return;
      }

      if (t.id === 'clearAll') {
        e.preventDefault();
        const { sort: keepSort, q: keepQ } = state;
        state = defaultState();
        state.sort = keepSort;
        state.q = keepQ;
        refresh();
        return;
      }

      if (t.id === 'resetAll') {
        e.preventDefault();
        state = defaultState();
        $('sortSelect').value = 'featured';
        if ($('searchInput')) $('searchInput').value = '';
        refresh();
        return;
      }

      const page = t.closest('[data-page]');
      if (page && !page.disabled) {
        state.page = parseInt(page.dataset.page, 10);
        render();
        document.querySelector('.products').scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      const wish = t.closest('.wish');
      if (wish) {
        e.preventDefault();
        wish.classList.toggle('active');
        const productId = Number(wish.getAttribute('data-wish'));
        if (productId && getToken()) {
          addWishlist(productId).catch(() => {});
        }
        return;
      }

      const add = t.closest('[data-add]');
      if (add) {
        e.preventDefault();
        const slug = add.getAttribute('data-slug');
        const product = PRODUCTS.find((p) => p.slug === slug);
        if (product) {
          const defVar = product.defaultVariant || (product.variants && product.variants[0]) || null;
          const cart = JSON.parse(localStorage.getItem('cart') || '[]');
          const keyVariantId = defVar ? defVar.id : null;
          const existing = cart.find((item) =>
            keyVariantId ? item.variantId === keyVariantId : item.name === product.name
          );
          if (existing) {
            existing.qty += 1;
          } else {
            cart.push({
              productId: product.id,
              variantId: keyVariantId,
              slug: product.slug,
              name: product.name,
              colorName: defVar ? defVar.colorName : '',
              variantLabel: defVar ? defVar.variantLabel : '',
              spec: defVar ? `${defVar.variantLabel} · ${defVar.colorName}` : product.spec,
              price: defVar ? defVar.price : product.price,
              oldPrice: defVar ? defVar.oldPrice : product.oldPrice,
              img: defVar?.imageUrl || product.img,
              stock: defVar ? defVar.stock : product.stock,
              qty: 1,
              source: 'smartphone'
            });
          }
          localStorage.setItem('cart', JSON.stringify(cart));
          const totalQty = cart.reduce((s, i) => s + (Number(i.qty) || 0), 0);
          document.querySelectorAll('#cartCount').forEach((badge) => {
            badge.textContent = totalQty;
          });
        }
      }
    });

    $('sortSelect')?.addEventListener('change', (e) => {
      state.sort = e.target.value;
      refresh();
    });

    $('searchInput')?.addEventListener('input', (e) => {
      state.q = e.target.value.trim().toLowerCase();
      refresh();
    });

    function onRange() {
      const a = parseInt($('rangeMin').value, 10);
      const b = parseInt($('rangeMax').value, 10);
      state.min = Math.min(a, b);
      state.max = Math.max(a, b);
      state.page = 1;
      render();
    }
    $('rangeMin')?.addEventListener('input', onRange);
    $('rangeMax')?.addEventListener('input', onRange);

    function onPriceInput() {
      let a = parseMoney($('priceMinInput').value);
      let b = parseMoney($('priceMaxInput').value);
      if (Number.isNaN(a)) a = PRICE_MIN;
      if (Number.isNaN(b)) b = PRICE_MAX;
      a = Math.max(PRICE_MIN, Math.min(PRICE_MAX, a));
      b = Math.max(PRICE_MIN, Math.min(PRICE_MAX, b));
      state.min = Math.min(a, b);
      state.max = Math.max(a, b);
      state.page = 1;
      render();
    }
    $('priceMinInput')?.addEventListener('change', onPriceInput);
    $('priceMaxInput')?.addEventListener('change', onPriceInput);

    const aiBtn = document.querySelector('.ai-banner .btn');
    if (aiBtn) {
      aiBtn.addEventListener('click', () => {
        window.location.href = '/Frontend/Pages/Assistant.html';
      });
    }
  }

  async function init() {
    $('productGrid').innerHTML = '<div class="empty">Đang tải danh sách điện thoại từ máy chủ...</div>';
    try {
      const res = await getSmartphones();
      PRODUCTS = res.items || [];
      BRANDS = [...new Set(PRODUCTS.map((p) => p.brand))];
      const prices = PRODUCTS.map((p) => p.price);
      PRICE_MIN = prices.length ? Math.min(...prices) : 0;
      PRICE_MAX = prices.length ? Math.max(...prices) : 0;
      state = defaultState();
      bind();
      refresh();
    } catch (err) {
      $('resultCount').textContent = 'Không thể tải dữ liệu';
      $('productGrid').innerHTML = `<div class="empty">${esc(err.message)}</div>`;
    }
  }

  init();
})();
