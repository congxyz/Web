const { query, withTransaction } = require('../config/database');
const { slugify, makeSkuCode } = require('../utils/slug.util');

const MIN_SAVING = 100000;

function formatVariant(v, fallbackImg = '') {
  const listPrice = Number(v.list_price) || 0;
  const salePrice = v.sale_price != null ? Number(v.sale_price) : null;
  const hasSale = salePrice != null && listPrice - salePrice >= MIN_SAVING;
  const price = hasSale ? salePrice : listPrice;
  const oldPrice = hasSale ? listPrice : null;
  const saving = hasSale ? listPrice - salePrice : 0;

  return {
    id: v.id,
    productId: v.product_id,
    sku: v.sku,
    colorName: v.color_name,
    colorHex: v.color_hex || '#1f1f22',
    variantLabel: v.variant_label,
    ram: v.ram || '',
    storage: v.storage || '',
    listPrice,
    salePrice,
    price,
    oldPrice,
    saving,
    stock: Number(v.stock) || 0,
    inStock: (Number(v.stock) || 0) > 0,
    imageUrl: v.image_url || fallbackImg || '',
    isDefault: Boolean(v.is_default)
  };
}

function formatProduct(row, variantRows = []) {
  const images = Array.isArray(row.images) ? row.images : [];
  const fallbackImg = images[0] || '';
  const variants = variantRows.map((v) => formatVariant(v, fallbackImg));
  const defaultVariant = variants.find((v) => v.isDefault) || variants[0] || null;

  // Distinct colors preserving order
  const colors = [];
  const colorSeen = new Set();
  for (const v of variants) {
    if (!colorSeen.has(v.colorName)) {
      colorSeen.add(v.colorName);
      colors.push({ name: v.colorName, hex: v.colorHex });
    }
  }

  // Distinct variant labels, storages, rams preserving order
  const variantLabels = [];
  const storages = [];
  const rams = [];
  for (const v of variants) {
    if (v.variantLabel && !variantLabels.includes(v.variantLabel)) variantLabels.push(v.variantLabel);
    if (v.storage && !storages.includes(v.storage)) storages.push(v.storage);
    if (v.ram && !rams.includes(v.ram)) rams.push(v.ram);
  }

  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
  const prices = variants.map((v) => v.price);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;

  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    category: row.category,
    cat: row.category,
    adminCategory: row.category === 'phone' ? 'Smartphone' : 'Laptop',
    name: row.name,
    brand: row.brand,
    tag: row.tag || '',
    sub: row.sub || '',
    spec: row.spec_summary || (defaultVariant ? `${defaultVariant.variantLabel} · ${defaultVariant.colorName}` : ''),
    os: row.os || '',
    size: row.screen_size_group || '',
    rating: row.rating != null ? Number(row.rating) : null,
    reviews: Number(row.reviews_count) || 0,
    src: row.src || 'tgdd',
    storyTitle: row.story_title || '',
    desc: row.description || '',
    images,
    img: defaultVariant?.imageUrl || fallbackImg,
    keys: Array.isArray(row.key_highlights) ? row.key_highlights : [],
    specs: Array.isArray(row.specs) ? row.specs : [],
    status: row.status,
    order: Number(row.display_order) || 0,
    // Pricing & stock summary (default variant + range across all color/capacity variants)
    price: defaultVariant ? defaultVariant.price : 0,
    listPrice: defaultVariant ? defaultVariant.listPrice : 0,
    salePrice: defaultVariant ? defaultVariant.salePrice : null,
    oldPrice: defaultVariant ? defaultVariant.oldPrice : null,
    saving: defaultVariant ? defaultVariant.saving : 0,
    minPrice,
    maxPrice,
    stock: totalStock,
    defaultStock: defaultVariant ? defaultVariant.stock : 0,
    inStock: totalStock > 0,
    // Filter arrays & complete variant pricing matrix
    colors,
    storages,
    rams,
    ram: defaultVariant?.ram || rams[0] || '',
    storage: defaultVariant?.storage || storages[0] || '',
    variantLabels,
    defaultVariant,
    variants,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function fetchVariantsByProductIds(productIds) {
  if (!productIds || productIds.length === 0) return new Map();
  const res = await query(
    `SELECT * FROM product_variants
     WHERE product_id = ANY($1::int[])
     ORDER BY is_default DESC, id ASC`,
    [productIds]
  );
  const map = new Map();
  for (const row of res.rows) {
    if (!map.has(row.product_id)) map.set(row.product_id, []);
    map.get(row.product_id).push(row);
  }
  return map;
}

async function findAll({
  category = null,
  brand = [],
  os = [],
  storage = [],
  ram = [],
  size = [],
  minPrice = null,
  maxPrice = null,
  availability = [],
  status = 'Published',
  includeDraft = false,
  search = '',
  sort = 'featured'
} = {}) {
  const where = [];
  const params = [];
  let idx = 1;

  if (category) {
    where.push(`category = $${idx++}`);
    params.push(category);
  }
  if (!includeDraft && status && status !== 'All') {
    where.push(`status = $${idx++}`);
    params.push(status);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const prodRes = await query(
    `SELECT * FROM products ${whereSql} ORDER BY display_order ASC, id ASC`,
    params
  );

  const ids = prodRes.rows.map((r) => r.id);
  const variantsMap = await fetchVariantsByProductIds(ids);
  const allProducts = prodRes.rows.map((r) => formatProduct(r, variantsMap.get(r.id) || []));

  // Compute global facets for this category before applying active filters
  const prices = allProducts.map((p) => p.price).filter((n) => n > 0);
  const facets = {
    brands: [...new Set(allProducts.map((p) => p.brand))],
    oses: [...new Set(allProducts.map((p) => p.os).filter(Boolean))],
    storages: [...new Set(allProducts.flatMap((p) => p.storages))],
    rams: [...new Set(allProducts.flatMap((p) => p.rams))],
    sizes: [...new Set(allProducts.map((p) => p.size).filter(Boolean))],
    priceMin: prices.length ? Math.min(...prices) : 0,
    priceMax: prices.length ? Math.max(...prices) : 0,
    totalInCatalog: allProducts.length
  };

  const toList = (v) =>
    Array.isArray(v)
      ? v.filter(Boolean)
      : String(v || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

  const brandFilter = toList(brand);
  const osFilter = toList(os);
  const storageFilter = toList(storage);
  const ramFilter = toList(ram);
  const sizeFilter = toList(size);
  const availFilter = toList(availability);
  const q = String(search || '').trim().toLowerCase();

  const filtered = allProducts.filter((p) => {
    if (brandFilter.length && !brandFilter.includes(p.brand)) return false;
    if (osFilter.length && !osFilter.includes(p.os)) return false;
    if (storageFilter.length && !storageFilter.some((s) => p.storages.includes(s))) return false;
    if (ramFilter.length && !ramFilter.some((r) => p.rams.includes(r))) return false;
    if (sizeFilter.length && !sizeFilter.includes(p.size)) return false;
    if (availFilter.includes('instock') && !p.inStock) return false;
    if (availFilter.includes('onsale') && !p.variants.some((v) => v.saving > 0)) return false;
    if (minPrice != null && !Number.isNaN(Number(minPrice)) && p.price < Number(minPrice)) return false;
    if (maxPrice != null && !Number.isNaN(Number(maxPrice)) && p.price > Number(maxPrice)) return false;
    if (q) {
      const hay = `${p.name} ${p.brand} ${p.sku} ${p.sub} ${p.spec}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorters = {
    featured: (a, b) => a.order - b.order || a.id - b.id,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => (b.rating || 0) - (a.rating || 0) || b.reviews - a.reviews,
    newest: (a, b) => b.id - a.id
  };
  filtered.sort(sorters[sort] || sorters.featured);

  return { items: filtered, facets, allItems: allProducts };
}

async function findByIdOrSlug(identifier, category = null) {
  const raw = String(identifier || '').trim();
  if (!raw) return null;

  const isNumeric = /^\d+$/.test(raw);
  const params = [];
  let sql = 'SELECT * FROM products WHERE ';

  if (isNumeric) {
    params.push(Number(raw));
    sql += 'id = $1';
  } else {
    const normalizedSlug = slugify(raw);
    params.push(raw, normalizedSlug);
    sql += '(slug = $1 OR slug = $2 OR LOWER(sku) = LOWER($1))';
  }

  if (category) {
    params.push(category);
    sql += ` AND category = $${params.length}`;
  }
  sql += ' LIMIT 1';

  const res = await query(sql, params);
  if (res.rowCount === 0) return null;

  const row = res.rows[0];
  const variantsMap = await fetchVariantsByProductIds([row.id]);
  return formatProduct(row, variantsMap.get(row.id) || []);
}

async function findRelated(product, limit = 4) {
  const { items } = await findAll({ category: product.category, status: 'Published' });
  return items
    .filter((x) => x.id !== product.id)
    .sort((a, b) => {
      const sa = a.brand === product.brand ? 0 : 1;
      const sb = b.brand === product.brand ? 0 : 1;
      return sa - sb || Math.abs(a.price - product.price) - Math.abs(b.price - product.price);
    })
    .slice(0, limit);
}

function normalizeVariantInput(v, idx, baseSku, fallbackImg) {
  const colorName = String(v.colorName || v.color_name || 'Đen').trim();
  const colorHex = String(v.colorHex || v.color_hex || '#1f1f22').trim();
  const storage = String(v.storage || v.variantLabel || v.variant_label || '256GB').trim();
  const variantLabel = String(v.variantLabel || v.variant_label || storage).trim();
  const ram = String(v.ram || '').trim();
  const listPrice = Number(v.listPrice ?? v.list_price ?? v.price ?? 0);
  const salePriceRaw = v.salePrice ?? v.sale_price;
  const salePrice =
    salePriceRaw !== undefined && salePriceRaw !== null && salePriceRaw !== ''
      ? Number(salePriceRaw)
      : null;
  const stock = Math.max(0, parseInt(v.stock ?? 0, 10) || 0);
  const sku = String(v.sku || makeSkuCode(baseSku, [storage, colorName, String(idx + 1)])).trim();
  const imageUrl = String(v.imageUrl || v.image_url || fallbackImg || '').trim();
  const isDefault = Boolean(v.isDefault ?? v.is_default ?? idx === 0);

  return {
    sku,
    colorName,
    colorHex,
    variantLabel,
    ram,
    storage,
    listPrice,
    salePrice,
    stock,
    imageUrl,
    isDefault
  };
}

async function createProduct(payload) {
  return withTransaction(async (client) => {
    const category = payload.category === 'Smartphone' ? 'phone' : payload.category === 'Laptop' ? 'laptop' : payload.category;
    const name = String(payload.name).trim();
    const baseSlug = slugify(payload.slug || name);
    let slug = baseSlug;

    const slugCheck = await client.query(`SELECT 1 FROM products WHERE slug = $1`, [slug]);
    if (slugCheck.rowCount > 0) {
      slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const sku = String(payload.sku || makeSkuCode('CTT', [name, String(Date.now()).slice(-4)])).trim();
    const images = Array.isArray(payload.images)
      ? payload.images
      : payload.img
        ? [payload.img]
        : [];

    const prodRes = await client.query(
      `INSERT INTO products (
        slug, sku, category, name, brand, tag, sub, spec_summary, os, screen_size_group,
        rating, reviews_count, src, story_title, description, images, key_highlights, specs,
        status, display_order
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
      RETURNING *`,
      [
        slug,
        sku,
        category,
        name,
        String(payload.brand || 'CTTSHOP').trim(),
        payload.tag || '',
        payload.sub || '',
        payload.spec || payload.specSummary || '',
        payload.os || (category === 'phone' ? 'Android' : 'Windows'),
        payload.size || payload.screenSizeGroup || (category === 'laptop' ? '13-14' : ''),
        payload.rating ?? null,
        Number(payload.reviews) || 0,
        payload.src || 'tgdd',
        payload.storyTitle || name,
        payload.desc || payload.description || '',
        JSON.stringify(images),
        JSON.stringify(payload.keys || []),
        JSON.stringify(payload.specs || []),
        payload.status || 'Published',
        Number(payload.order ?? payload.displayOrder) || 99
      ]
    );

    const productRow = prodRes.rows[0];

    const rawVariants =
      Array.isArray(payload.variants) && payload.variants.length > 0
        ? payload.variants
        : [
            {
              colorName: payload.colorName || 'Đen',
              colorHex: payload.colorHex || '#1f1f22',
              variantLabel: payload.variantLabel || (category === 'phone' ? '256GB' : '16GB · 512GB'),
              ram: payload.ram || (category === 'laptop' ? '16GB' : '12GB'),
              storage: payload.storage || (category === 'phone' ? '256GB' : '512GB'),
              listPrice: Number(payload.listPrice ?? payload.price ?? 0),
              salePrice: payload.salePrice ?? null,
              stock: Number(payload.stock ?? 0),
              imageUrl: images[0] || '',
              isDefault: true
            }
          ];

    const insertedVariants = [];
    for (let i = 0; i < rawVariants.length; i++) {
      const v = normalizeVariantInput(rawVariants[i], i, sku, images[0] || '');
      const varRes = await client.query(
        `INSERT INTO product_variants (
          product_id, sku, color_name, color_hex, variant_label, ram, storage,
          list_price, sale_price, stock, image_url, is_default
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
        RETURNING *`,
        [
          productRow.id,
          v.sku,
          v.colorName,
          v.colorHex,
          v.variantLabel,
          v.ram,
          v.storage,
          v.listPrice,
          v.salePrice,
          v.stock,
          v.imageUrl,
          v.isDefault
        ]
      );
      insertedVariants.push(varRes.rows[0]);
    }

    return formatProduct(productRow, insertedVariants);
  });
}

async function updateProduct(id, payload) {
  return withTransaction(async (client) => {
    const existingRes = await client.query(`SELECT * FROM products WHERE id = $1`, [id]);
    if (existingRes.rowCount === 0) return null;
    const existing = existingRes.rows[0];

    const category =
      payload.category === 'Smartphone'
        ? 'phone'
        : payload.category === 'Laptop'
          ? 'laptop'
          : payload.category || existing.category;

    const images =
      payload.images !== undefined
        ? payload.images
        : payload.img !== undefined
          ? [payload.img]
          : existing.images;

    const prodRes = await client.query(
      `UPDATE products SET
        sku = $1,
        category = $2,
        name = $3,
        brand = $4,
        tag = $5,
        sub = $6,
        spec_summary = $7,
        os = $8,
        screen_size_group = $9,
        rating = $10,
        reviews_count = $11,
        story_title = $12,
        description = $13,
        images = $14,
        key_highlights = $15,
        specs = $16,
        status = $17
      WHERE id = $18
      RETURNING *`,
      [
        payload.sku !== undefined ? String(payload.sku).trim() : existing.sku,
        category,
        payload.name !== undefined ? String(payload.name).trim() : existing.name,
        payload.brand !== undefined ? String(payload.brand).trim() : existing.brand,
        payload.tag !== undefined ? payload.tag : existing.tag,
        payload.sub !== undefined ? payload.sub : existing.sub,
        payload.spec !== undefined ? payload.spec : existing.spec_summary,
        payload.os !== undefined ? payload.os : existing.os,
        payload.size !== undefined ? payload.size : existing.screen_size_group,
        payload.rating !== undefined ? payload.rating : existing.rating,
        payload.reviews !== undefined ? Number(payload.reviews) : existing.reviews_count,
        payload.storyTitle !== undefined ? payload.storyTitle : existing.story_title,
        payload.desc !== undefined ? payload.desc : existing.description,
        JSON.stringify(images || []),
        JSON.stringify(payload.keys !== undefined ? payload.keys : existing.key_highlights || []),
        JSON.stringify(payload.specs !== undefined ? payload.specs : existing.specs || []),
        payload.status !== undefined ? payload.status : existing.status,
        id
      ]
    );

    const updatedProduct = prodRes.rows[0];

    if (Array.isArray(payload.variants) && payload.variants.length > 0) {
      // Sync variants: keep existing IDs when provided, insert new ones, delete removed ones
      const keptIds = [];
      for (let i = 0; i < payload.variants.length; i++) {
        const rawV = payload.variants[i];
        const v = normalizeVariantInput(rawV, i, updatedProduct.sku, (images && images[0]) || '');
        if (rawV.id) {
          const upd = await client.query(
            `UPDATE product_variants SET
              color_name = $1, color_hex = $2, variant_label = $3, ram = $4, storage = $5,
              list_price = $6, sale_price = $7, stock = $8, image_url = $9, is_default = $10
             WHERE id = $11 AND product_id = $12
             RETURNING id`,
            [
              v.colorName,
              v.colorHex,
              v.variantLabel,
              v.ram,
              v.storage,
              v.listPrice,
              v.salePrice,
              v.stock,
              v.imageUrl,
              v.isDefault,
              rawV.id,
              id
            ]
          );
          if (upd.rowCount > 0) keptIds.push(upd.rows[0].id);
        } else {
          const ins = await client.query(
            `INSERT INTO product_variants (
              product_id, sku, color_name, color_hex, variant_label, ram, storage,
              list_price, sale_price, stock, image_url, is_default
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
            ON CONFLICT (product_id, color_name, variant_label) DO UPDATE SET
              color_hex = EXCLUDED.color_hex,
              ram = EXCLUDED.ram,
              storage = EXCLUDED.storage,
              list_price = EXCLUDED.list_price,
              sale_price = EXCLUDED.sale_price,
              stock = EXCLUDED.stock,
              image_url = EXCLUDED.image_url,
              is_default = EXCLUDED.is_default
            RETURNING id`,
            [
              id,
              v.sku,
              v.colorName,
              v.colorHex,
              v.variantLabel,
              v.ram,
              v.storage,
              v.listPrice,
              v.salePrice,
              v.stock,
              v.imageUrl,
              v.isDefault
            ]
          );
          keptIds.push(ins.rows[0].id);
        }
      }
      if (keptIds.length > 0 && payload.replaceVariants !== false) {
        await client.query(
          `DELETE FROM product_variants WHERE product_id = $1 AND NOT (id = ANY($2::int[]))`,
          [id, keptIds]
        );
      }
    } else if (payload.price !== undefined || payload.stock !== undefined) {
      // Quick admin update of default variant price / stock
      const defVar = await client.query(
        `SELECT id, list_price, sale_price, stock FROM product_variants
         WHERE product_id = $1 ORDER BY is_default DESC, id ASC LIMIT 1`,
        [id]
      );
      if (defVar.rowCount > 0) {
        const dv = defVar.rows[0];
        const nextPrice = payload.price !== undefined ? Number(payload.price) : Number(dv.sale_price ?? dv.list_price);
        const nextListPrice =
          payload.listPrice !== undefined
            ? Number(payload.listPrice)
            : nextPrice > Number(dv.list_price)
              ? nextPrice
              : Number(dv.list_price);
        const nextSalePrice = nextPrice < nextListPrice ? nextPrice : null;
        const nextStock = payload.stock !== undefined ? Math.max(0, Number(payload.stock)) : dv.stock;

        await client.query(
          `UPDATE product_variants SET list_price = $1, sale_price = $2, stock = $3 WHERE id = $4`,
          [nextListPrice, nextSalePrice, nextStock, dv.id]
        );
      }
    }

    const varRes = await client.query(
      `SELECT * FROM product_variants WHERE product_id = $1 ORDER BY is_default DESC, id ASC`,
      [id]
    );
    return formatProduct(updatedProduct, varRes.rows);
  });
}

async function deleteProduct(id) {
  const res = await query(`DELETE FROM products WHERE id = $1 RETURNING id`, [id]);
  return res.rowCount > 0;
}

async function addVariant(productId, payload) {
  const prodRes = await query(`SELECT id, sku, images FROM products WHERE id = $1`, [productId]);
  if (prodRes.rowCount === 0) return null;
  const prod = prodRes.rows[0];
  const fallbackImg = Array.isArray(prod.images) ? prod.images[0] : '';
  const v = normalizeVariantInput(payload, Date.now() % 1000, prod.sku, fallbackImg);

  const res = await query(
    `INSERT INTO product_variants (
      product_id, sku, color_name, color_hex, variant_label, ram, storage,
      list_price, sale_price, stock, image_url, is_default
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
    RETURNING *`,
    [
      productId,
      v.sku,
      v.colorName,
      v.colorHex,
      v.variantLabel,
      v.ram,
      v.storage,
      v.listPrice,
      v.salePrice,
      v.stock,
      v.imageUrl,
      Boolean(payload.isDefault)
    ]
  );
  return formatVariant(res.rows[0], fallbackImg);
}

async function updateVariant(productId, variantId, payload) {
  const cur = await query(
    `SELECT * FROM product_variants WHERE id = $1 AND product_id = $2`,
    [variantId, productId]
  );
  if (cur.rowCount === 0) return null;
  const row = cur.rows[0];

  const res = await query(
    `UPDATE product_variants SET
      color_name = $1,
      color_hex = $2,
      variant_label = $3,
      ram = $4,
      storage = $5,
      list_price = $6,
      sale_price = $7,
      stock = $8,
      image_url = $9,
      is_default = $10
     WHERE id = $11 AND product_id = $12
     RETURNING *`,
    [
      payload.colorName ?? row.color_name,
      payload.colorHex ?? row.color_hex,
      payload.variantLabel ?? row.variant_label,
      payload.ram ?? row.ram,
      payload.storage ?? row.storage,
      payload.listPrice !== undefined ? Number(payload.listPrice) : row.list_price,
      payload.salePrice !== undefined ? (payload.salePrice === null ? null : Number(payload.salePrice)) : row.sale_price,
      payload.stock !== undefined ? Math.max(0, Number(payload.stock)) : row.stock,
      payload.imageUrl ?? row.image_url,
      payload.isDefault !== undefined ? Boolean(payload.isDefault) : row.is_default,
      variantId,
      productId
    ]
  );
  return formatVariant(res.rows[0]);
}

async function deleteVariant(productId, variantId) {
  const res = await query(
    `DELETE FROM product_variants WHERE id = $1 AND product_id = $2 RETURNING id`,
    [variantId, productId]
  );
  return res.rowCount > 0;
}

module.exports = {
  formatVariant,
  formatProduct,
  findAll,
  findByIdOrSlug,
  findRelated,
  createProduct,
  updateProduct,
  deleteProduct,
  addVariant,
  updateVariant,
  deleteVariant
};
