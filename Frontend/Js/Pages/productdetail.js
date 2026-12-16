/* CTTSHOP – Trang chi tiết sản phẩm: dữ liệu & giá theo từng màu sắc + dung lượng/cấu hình từ PostgreSQL. */
import { getProductByIdOrSlug, getAllProducts } from '../../Service/ProductService.js';
import { addWishlist, removeWishlist, getToken } from '../../Service/UserService.js';

(function () {
  'use strict';

  const CATEGORY = {
    phone: { label: 'Điện thoại', href: '/Frontend/Pages/smartphone.html', variantLabel: 'Dung lượng' },
    laptop: { label: 'Laptop', href: '/Frontend/Pages/laptop.html', variantLabel: 'Cấu hình' }
  };

  const $ = (id) => document.getElementById(id);
  const money = (n) => `${(Number(n) || 0).toLocaleString('vi-VN')}₫`;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function stars(r) {
    const n = Math.round(r || 0);
    return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  }

  function savingLabel(n) {
    const m = n / 1000000;
    return 'Giảm ' + (m >= 1 ? (Math.round(m * 10) / 10).toString().replace('.', ',') + ' triệu' : money(n));
  }

  function shortMoney(n) {
    const m = n / 1000000;
    return (Math.round(m * 10) / 10).toString().replace('.', ',') + ' triệu';
  }

  function detailUrl(p) {
    return `/Frontend/Pages/productdetail.html?id=${encodeURIComponent(p.slug)}`;
  }

  const state = {
    p: null,
    colorName: '',
    variantLabel: '',
    qty: 1,
    img: 0,
    bound: false
  };

  let toastTimer;
  function toast(msg) {
    const t = $('pdToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function refreshIcons() {
    if (window.lucide) window.lucide.createIcons();
  }

  // Tìm biến thể (màu + dung lượng/cấu hình) chính xác trong bảng product_variants trả về từ DB
  function findVariant(colorName, variantLabel) {
    const variants = state.p?.variants || [];
    return (
      variants.find((v) => v.colorName === colorName && v.variantLabel === variantLabel) ||
      variants.find((v) => v.variantLabel === variantLabel) ||
      variants.find((v) => v.colorName === colorName) ||
      state.p?.defaultVariant ||
      variants[0] ||
      null
    );
  }

  function activeVariant() {
    return findVariant(state.colorName, state.variantLabel);
  }

  // ---------- Hiển thị ----------
  function renderBreadcrumb() {
    const p = state.p;
    const cat = CATEGORY[p.cat] || CATEGORY.phone;
    $('pdBreadcrumb').innerHTML =
      `<a href="../index.html">Trang chủ</a> / <a href="${cat.href}">${cat.label}</a> / ${esc(p.brand)} / <span>${esc(p.name)}</span>`;
  }

  function setMainImage(i) {
    const p = state.p;
    const imgs = p.images && p.images.length ? p.images : [p.img].filter(Boolean);
    if (i < 0 || i >= imgs.length) return;
    state.img = i;
    const img = $('pdMainImg');
    img.src = imgs[i];
    img.alt = p.name;
    $('pdThumbs').querySelectorAll('.pd-thumb').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.index) === i);
    });
  }

  function updateThumbVisibility() {
    $('pdThumbs').hidden = $('pdThumbs').children.length < 2;
  }

  function renderGallery() {
    const p = state.p;
    const v = activeVariant();
    const imgs = [...(p.images || [])];
    if (v?.imageUrl && !imgs.includes(v.imageUrl)) {
      imgs.unshift(v.imageUrl);
    }

    $('pdBadge').textContent = (v && v.saving) ? savingLabel(v.saving) : (p.saving ? savingLabel(p.saving) : p.tag);

    $('pdThumbs').innerHTML = imgs
      .map(
        (src, i) =>
          `<button type="button" class="pd-thumb" data-index="${i}" aria-label="Xem ảnh ${i + 1}"><img src="${esc(src)}" alt="" loading="lazy" /></button>`
      )
      .join('');

    $('pdThumbs').querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => {
        const b = img.closest('.pd-thumb');
        if (b) b.remove();
        updateThumbVisibility();
      });
    });

    $('pdMainImg').onerror = () => setMainImage(state.img + 1);
    setMainImage(0);
    updateThumbVisibility();
  }

  function renderInfo() {
    const p = state.p;
    const cat = CATEGORY[p.cat] || CATEGORY.phone;
    $('pdBrand').textContent = p.brand;
    $('pdTitle').textContent = p.name;
    $('pdSub').textContent = p.sub;

    $('pdRating').innerHTML = p.rating
      ? `<span class="stars">${stars(p.rating)}</span><span>${String(p.rating).replace('.', ',')}/5</span><a href="#" data-goto="reviews">${p.reviews.toLocaleString('vi-VN')} đánh giá</a>`
      : `<span class="stars">${stars(0)}</span><span>Chưa có đánh giá</span>`;

    $('pdVariantLabel').textContent = cat.variantLabel;
    $('pdWarranty').textContent = `Tại trung tâm bảo hành ủy quyền của ${p.brand}`;
    $('pdWish').classList.remove('active');
  }

  function renderPrice() {
    const p = state.p;
    const v = activeVariant();
    if (!v) return;

    $('pdPrice').textContent = money(v.price);
    $('pdOldPrice').textContent = v.oldPrice ? money(v.oldPrice) : '';
    $('pdBadge').textContent = v.saving ? savingLabel(v.saving) : p.tag;

    $('pdSaving').textContent = v.saving && v.oldPrice
      ? `${savingLabel(v.saving)} (-${Math.round((v.saving / v.oldPrice) * 100)}%)`
      : '';

    const noteEl = $('pdPriceNote');
    if (noteEl) {
      noteEl.textContent = `Phiên bản: ${v.variantLabel} · Màu ${v.colorName} (SKU: ${v.sku})`;
    }

    const monthly = Math.ceil(v.price / 12 / 1000) * 1000;
    const promos = [
      `Trả góp <b>0%</b> qua thẻ tín dụng, chỉ từ <b>${money(monthly)}/tháng</b> (12 tháng)`,
      `Thu cũ đổi mới – trợ giá thêm khi lên đời ${p.cat === 'phone' ? 'điện thoại' : 'laptop'}`,
      p.cat === 'phone'
        ? 'Giảm thêm 10% khi mua kèm ốp lưng, cường lực, sạc nhanh chính hãng'
        : 'Tặng balo / túi chống sốc và chuột không dây'
    ];
    if (v.saving) promos.unshift(`Đang giảm <b>${shortMoney(v.saving)}</b> so với giá niêm yết`);
    $('pdPromo').innerHTML = promos.map((s) => `<li>${s}</li>`).join('');
  }

  function renderColors() {
    const p = state.p;
    const colors = p.colors || [];
    $('pdColors').innerHTML = colors
      .map((c) => {
        const matchV = findVariant(c.name, state.variantLabel);
        const priceHint = matchV ? ` – ${money(matchV.price)}` : '';
        return `<button type="button" class="pd-swatch${c.name === state.colorName ? ' active' : ''}" data-color-name="${esc(c.name)}" title="${esc(c.name + priceHint)}" aria-label="Màu ${esc(c.name)}"><span style="background:${esc(c.hex)}"></span></button>`;
      })
      .join('');
    $('pdColorName').textContent = state.colorName;
  }

  function renderVariants() {
    const p = state.p;
    const labels = p.variantLabels || [];
    $('pdVariants').innerHTML = labels
      .map((label) => {
        const matchV = findVariant(state.colorName, label);
        const price = matchV ? matchV.price : p.price;
        const outOfStock = matchV ? matchV.stock <= 0 : false;
        return `<button type="button" class="pd-chip${label === state.variantLabel ? ' active' : ''}" data-variant-label="${esc(label)}"><strong>${esc(label)}</strong><small>${outOfStock ? 'Hết hàng' : money(price)}</small></button>`;
      })
      .join('');
  }

  function renderStock() {
    const v = activeVariant();
    const stock = v ? v.stock : 0;
    const el = $('pdStock');
    el.className = 'pd-stock';
    if (stock <= 0) {
      el.classList.add('out');
      el.textContent = 'Tạm hết hàng cho phiên bản này';
    } else if (stock <= 3) {
      el.classList.add('low');
      el.textContent = `Chỉ còn ${stock} sản phẩm (${v.variantLabel} · ${v.colorName})`;
    } else {
      el.textContent = `Còn ${stock} sản phẩm – sẵn sàng giao ngay`;
    }
    const out = stock <= 0;
    $('pdAdd').disabled = out;
    $('pdBuy').disabled = out;
    renderQty();
  }

  function renderQty() {
    const v = activeVariant();
    const max = Math.max(1, v ? v.stock : 1);
    if (state.qty > max) state.qty = max;
    $('pdQty').textContent = state.qty;
    $('pdQtyMinus').disabled = state.qty <= 1;
    $('pdQtyPlus').disabled = state.qty >= max;
  }

  function renderSpecs() {
    const p = state.p;
    $('pdStoryTitle').textContent = p.storyTitle;
    $('pdDesc').textContent = p.desc;
    $('pdKeys').innerHTML = (p.keys || [])
      .map((k) => `<div class="pd-key"><h4>${esc(k[0])}</h4><p>${esc(k[1])}</p></div>`)
      .join('');
    $('pdSpecs').innerHTML =
      '<dl>' +
      (p.specs || [])
        .map((s) => `<div class="pd-spec-row"><dt>${esc(s[0])}</dt><dd>${esc(s[1])}</dd></div>`)
        .join('') +
      '</dl>';
  }

  function renderReview() {
    const p = state.p;
    $('pdReview').innerHTML = p.rating
      ? `<div class="pd-review__score"><strong>${String(p.rating).replace('.', ',')}</strong><div class="stars">${stars(p.rating)}</div><span>${p.reviews.toLocaleString('vi-VN')} lượt đánh giá</span></div><div class="pd-review__text"><h4>Khách hàng nói gì về ${esc(p.name)}?</h4><p>Điểm đánh giá trung bình được tổng hợp từ khách hàng đã mua sản phẩm.</p><button type="button" class="btn btn--white btn--sm" data-write-review>Viết đánh giá</button></div>`
      : `<div class="pd-review__score"><strong>–</strong><div class="stars">${stars(0)}</div><span>Chưa có đánh giá</span></div><div class="pd-review__text"><h4>Hãy là người đầu tiên đánh giá ${esc(p.name)}</h4><p>Chia sẻ trải nghiệm của bạn để giúp những khách hàng khác lựa chọn dễ dàng hơn.</p><button type="button" class="btn btn--white btn--sm" data-write-review>Viết đánh giá</button></div>`;
  }

  function cardHtml(p) {
    const badge = p.saving ? savingLabel(p.saving) : p.tag;
    const rating = p.rating
      ? `<p class="card__rating"><span class="star">★</span> ${String(p.rating).replace('.', ',')} (${p.reviews.toLocaleString('vi-VN')})</p>`
      : '<p class="card__rating">Chưa có đánh giá</p>';
    return `<article class="card"><div class="card__top"><span class="badge">${esc(badge)}</span></div><a class="card__img" href="${detailUrl(p)}"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" /></a><a class="card__name" href="${detailUrl(p)}">${esc(p.name)}</a><p class="card__spec">${esc(p.sub)}</p>${rating}<p class="card__price">${money(p.price)}${p.oldPrice ? `<del>${money(p.oldPrice)}</del>` : ''}</p><a class="btn btn--primary btn--sm btn--block" href="${detailUrl(p)}">Xem chi tiết</a></article>`;
  }

  function renderRelated() {
    const list = state.p?.related || [];
    $('pdRelated').innerHTML = list.map(cardHtml).join('');
  }

  function setActiveNav() {
    const href = (CATEGORY[state.p.cat] || CATEGORY.phone).href;
    document.querySelectorAll('.navigation a').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === href);
    });
  }

  function switchTab(name) {
    document.querySelectorAll('.pd-tabs button').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === name);
    });
    document.querySelectorAll('.pd-panel').forEach((panel) => {
      panel.hidden = panel.dataset.panel !== name;
    });
  }

  function syncVariantView() {
    const v = activeVariant();
    renderColors();
    renderVariants();
    renderPrice();
    renderStock();
    if (v?.imageUrl) {
      $('pdMainImg').src = v.imageUrl;
    }
  }

  function renderAll() {
    const p = state.p;
    document.title = `${p.name} | CTTSHOP`;
    renderBreadcrumb();
    renderGallery();
    renderInfo();
    syncVariantView();
    renderSpecs();
    renderReview();
    renderRelated();
    setActiveNav();
    switchTab('specs');
    refreshIcons();
  }

  // ---------- Giỏ hàng (lưu chính xác variantId + giá theo màu và dung lượng) ----------
  function addToCart() {
    const p = state.p;
    const v = activeVariant();
    if (!p || !v || v.stock <= 0) return false;

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.find((item) => item.variantId === v.id);
    if (existing) {
      existing.qty = Math.min(v.stock, (Number(existing.qty) || 1) + state.qty);
    } else {
      cart.push({
        productId: p.id,
        variantId: v.id,
        sku: v.sku,
        slug: p.slug,
        name: p.name,
        colorName: v.colorName,
        variantLabel: v.variantLabel,
        spec: `${v.variantLabel} · ${v.colorName}`,
        price: v.price,
        oldPrice: v.oldPrice || null,
        img: v.imageUrl || p.img,
        stock: v.stock,
        qty: state.qty,
        source: p.cat === 'phone' ? 'smartphone' : 'laptop'
      });
    }
    localStorage.setItem('cart', JSON.stringify(cart));

    const totalQty = cart.reduce((s, i) => s + (Number(i.qty) || 0), 0);
    document.querySelectorAll('#cartCount').forEach((badge) => {
      badge.textContent = totalQty;
    });
    return true;
  }

  function selectionText() {
    const v = activeVariant();
    return `${state.p.name} ${v?.variantLabel || ''} – ${v?.colorName || ''}`;
  }

  // ---------- Sự kiện ----------
  function bind() {
    if (state.bound) return;
    state.bound = true;

    const wrap = $('pdMainWrap');
    wrap.addEventListener('mousemove', (e) => {
      const r = wrap.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      $('pdMainImg').style.transformOrigin = `${x}% ${y}%`;
      wrap.classList.add('zoomed');
    });
    wrap.addEventListener('mouseleave', () => wrap.classList.remove('zoomed'));

    $('pdContent').addEventListener('click', (e) => {
      const t = e.target;

      const thumb = t.closest('.pd-thumb');
      if (thumb) {
        setMainImage(Number(thumb.dataset.index));
        return;
      }

      const sw = t.closest('[data-color-name]');
      if (sw) {
        state.colorName = sw.dataset.colorName;
        syncVariantView();
        return;
      }

      const chip = t.closest('[data-variant-label]');
      if (chip) {
        state.variantLabel = chip.dataset.variantLabel;
        syncVariantView();
        return;
      }

      const tab = t.closest('[data-tab]');
      if (tab) {
        switchTab(tab.dataset.tab);
        return;
      }

      const go = t.closest('[data-goto]');
      if (go) {
        e.preventDefault();
        switchTab(go.dataset.goto);
        document.querySelector('.pd-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      if (t.closest('[data-write-review]')) {
        toast('Tính năng viết đánh giá sẽ sớm ra mắt.');
      }
    });

    $('pdQtyMinus').addEventListener('click', () => {
      state.qty = Math.max(1, state.qty - 1);
      renderQty();
    });
    $('pdQtyPlus').addEventListener('click', () => {
      state.qty += 1;
      renderQty();
    });

    $('pdAdd').addEventListener('click', () => {
      if (addToCart()) {
        toast(`Đã thêm ${state.qty} × ${selectionText()} vào giỏ hàng`);
      }
    });

    $('pdBuy').addEventListener('click', () => {
      if (addToCart()) {
        window.location.href = '/Frontend/Pages/checkout.html';
      }
    });

    $('pdWish').addEventListener('click', async function () {
      const on = this.classList.toggle('active');
      if (!getToken()) {
        toast(on ? 'Đăng nhập để đồng bộ sản phẩm yêu thích vào tài khoản.' : 'Đã bỏ yêu thích.');
        return;
      }
      try {
        const v = activeVariant();
        if (on) {
          await addWishlist(state.p.id, v ? v.id : null);
          toast('Đã thêm vào danh sách yêu thích');
        } else {
          await removeWishlist(state.p.id);
          toast('Đã bỏ khỏi danh sách yêu thích');
        }
      } catch (err) {
        toast(err.message);
      }
    });

    $('pdShare').addEventListener('click', () => {
      const url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(
          () => toast('Đã sao chép liên kết sản phẩm'),
          () => toast(url)
        );
      } else {
        toast(url);
      }
    });

    const searchInput = $('searchInput');
    if (searchInput) {
      searchInput.addEventListener('keydown', async (e) => {
        if (e.key === 'Enter') {
          const q = searchInput.value.trim();
          if (!q) return;
          try {
            const res = await getAllProducts({ search: q });
            const found = res.items && res.items[0];
            if (found) {
              window.location.href = detailUrl(found);
            } else {
              toast(`Không tìm thấy sản phẩm phù hợp với "${q}"`);
            }
          } catch (err) {
            toast(err.message);
          }
        }
      });
    }

    if (!window.moveAIAssistant) {
      window.moveAIAssistant = function () {
        window.location.href = '/Frontend/Pages/Assistant.html';
      };
    }
  }

  // ---------- Khởi tạo ----------
  async function init() {
    const idParam = new URLSearchParams(window.location.search).get('id');
    try {
      let product;
      if (idParam) {
        product = await getProductByIdOrSlug(idParam);
      } else {
        const list = await getAllProducts({ limit: 1 });
        product = list.items && list.items[0] ? await getProductByIdOrSlug(list.items[0].slug) : null;
      }

      if (!product) {
        throw new Error('NOT_FOUND');
      }

      state.p = product;
      const defVar = product.defaultVariant || (product.variants && product.variants[0]);
      state.colorName = defVar ? defVar.colorName : (product.colors?.[0]?.name || '');
      state.variantLabel = defVar ? defVar.variantLabel : (product.variantLabels?.[0] || '');

      $('pdNotFound').hidden = true;
      $('pdContent').hidden = false;
      bind();
      renderAll();
    } catch (_err) {
      $('pdNotFound').hidden = false;
      $('pdContent').hidden = true;
      $('pdBreadcrumb').innerHTML = '<a href="../index.html">Trang chủ</a> / <span>Không tìm thấy sản phẩm</span>';
      document.title = 'Không tìm thấy sản phẩm | CTTSHOP';
      refreshIcons();
    }
  }

  init();
})();
