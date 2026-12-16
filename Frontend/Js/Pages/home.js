/* CTTSHOP – Trang chủ: tải các sản phẩm nổi bật từ PostgreSQL API và nối sự kiện thêm giỏ hàng */
import { getAllProducts } from '../../Service/ProductService.js';

(async function () {
  'use strict';

  const grid = document.querySelector('.bestseller-grid');
  if (!grid) return;

  const money = (n) => `${(Number(n) || 0).toLocaleString('vi-VN')}₫`;
  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

  try {
    const res = await getAllProducts({ sort: 'rating' });
    const all = res.items || [];
    if (all.length === 0) return;

    const pickedSlugs = ['macbook-air-13', 'iphone-17-pro', 'asus-zenbook-14-oled', 'samsung-galaxy-s26'];
    const featured = pickedSlugs
      .map((slug) => all.find((p) => p.slug === slug))
      .filter(Boolean);

    const list = featured.length === 4 ? featured : all.slice(0, 4);

    grid.innerHTML = list
      .map(
        (p) => `
      <article class="product-card" data-slug="${esc(p.slug)}">
        <div class="merchandising">
          <div class="status">${esc(p.tag || 'Bán chạy')}</div>
          <i data-lucide="heart"></i>
        </div>
        <a href="/Frontend/Pages/productdetail.html?id=${encodeURIComponent(p.slug)}" style="display:block;text-decoration:none;">
          <img src="${esc(p.img)}" alt="${esc(p.name)}" class="product-image">
        </a>
        <h4 class="product-name">
          <a href="/Frontend/Pages/productdetail.html?id=${encodeURIComponent(p.slug)}" style="color:inherit;text-decoration:none;">${esc(p.name)}</a>
        </h4>
        <p class="product-specs">${esc(p.spec)}</p>
        <div class="product-price">
          <span class="current-price">${money(p.price)}</span>
          ${p.oldPrice ? `<span class="old-price">${money(p.oldPrice)}</span>` : ''}
        </div>
        <button type="button" class="product-action" data-home-add="${esc(p.slug)}">
          <i data-lucide="plus"></i>
          Thêm vào giỏ
        </button>
      </article>`
      )
      .join('');

    if (window.lucide) window.lucide.createIcons();

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-home-add]');
      if (!btn) return;
      const slug = btn.getAttribute('data-home-add');
      const product = list.find((p) => p.slug === slug);
      if (!product) return;

      const defVar = product.defaultVariant || (product.variants && product.variants[0]) || null;
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      const existing = cart.find((item) => (defVar ? item.variantId === defVar.id : item.name === product.name));
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({
          productId: product.id,
          variantId: defVar ? defVar.id : null,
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
          source: product.cat === 'phone' ? 'smartphone' : 'laptop'
        });
      }
      localStorage.setItem('cart', JSON.stringify(cart));
      const totalQty = cart.reduce((s, i) => s + (Number(i.qty) || 0), 0);
      document.querySelectorAll('#cartCount').forEach((badge) => {
        badge.textContent = totalQty;
      });
    });
  } catch (_err) {
    // Keep initial static markup if backend is offline
  }
})();
