const { query, withTransaction } = require('../config/database');

const SAFE_USER_COLUMNS = `
  id, customer_code, first_name, last_name, full_name, email, phone, role,
  birthday, gender, location, segment, notes, security_prefs, marketing_opt_in,
  created_at, updated_at
`;

function formatUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    customerCode: row.customer_code,
    firstName: row.first_name,
    lastName: row.last_name,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || '',
    role: row.role,
    birthday: row.birthday ? new Date(row.birthday).toISOString().slice(0, 10) : '',
    gender: row.gender || 'Khác',
    location: row.location || 'Hà Nội',
    segment: row.segment || 'New',
    notes: row.notes || '',
    securityPrefs: row.security_prefs || {
      twoFactor: true,
      orderAlerts: true,
      promoEmails: false
    },
    marketingOptIn: Boolean(row.marketing_opt_in),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function findByEmail(email) {
  const res = await query(
    `SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [String(email).trim()]
  );
  return res.rows[0] || null;
}

async function findById(id) {
  const res = await query(`SELECT ${SAFE_USER_COLUMNS} FROM users WHERE id = $1 LIMIT 1`, [id]);
  return formatUser(res.rows[0]);
}

async function findAuthById(id) {
  const res = await query(`SELECT * FROM users WHERE id = $1 LIMIT 1`, [id]);
  return res.rows[0] || null;
}

async function createUser({
  firstName = '',
  lastName = '',
  fullName,
  email,
  phone = '',
  passwordHash,
  role = 'customer',
  marketingOptIn = false,
  location = 'Hà Nội'
}) {
  return withTransaction(async (client) => {
    const seqRes = await client.query(`SELECT COALESCE(MAX(id), 0) + 1001 AS next_num FROM users`);
    const customerCode = role === 'admin' ? `AD-${seqRes.rows[0].next_num}` : `KH-${seqRes.rows[0].next_num}`;
    const resolvedFullName = (fullName || `${firstName} ${lastName}`).trim();

    const res = await client.query(
      `INSERT INTO users (
        customer_code, first_name, last_name, full_name, email, phone, password_hash,
        role, location, segment, marketing_opt_in
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'New',$10)
      RETURNING ${SAFE_USER_COLUMNS}`,
      [
        customerCode,
        firstName.trim(),
        lastName.trim(),
        resolvedFullName,
        email.trim().toLowerCase(),
        phone.trim(),
        passwordHash,
        role,
        location,
        Boolean(marketingOptIn)
      ]
    );
    return formatUser(res.rows[0]);
  });
}

async function updateProfile(userId, { fullName, email, phone, birthday, gender, location }) {
  const fields = [];
  const params = [];
  let idx = 1;

  if (fullName !== undefined) {
    const parts = String(fullName).trim().split(/\s+/);
    const firstName = parts.length > 1 ? parts.slice(0, -1).join(' ') : parts[0] || '';
    const lastName = parts.length > 1 ? parts[parts.length - 1] : '';
    fields.push(`full_name = $${idx++}`, `first_name = $${idx++}`, `last_name = $${idx++}`);
    params.push(String(fullName).trim(), firstName, lastName);
  }
  if (email !== undefined) {
    fields.push(`email = $${idx++}`);
    params.push(String(email).trim().toLowerCase());
  }
  if (phone !== undefined) {
    fields.push(`phone = $${idx++}`);
    params.push(String(phone).trim());
  }
  if (birthday !== undefined) {
    fields.push(`birthday = $${idx++}`);
    params.push(birthday ? birthday : null);
  }
  if (gender !== undefined) {
    fields.push(`gender = $${idx++}`);
    params.push(String(gender));
  }
  if (location !== undefined) {
    fields.push(`location = $${idx++}`);
    params.push(String(location).trim());
  }

  if (fields.length === 0) return findById(userId);

  params.push(userId);
  const res = await query(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${idx} RETURNING ${SAFE_USER_COLUMNS}`,
    params
  );
  return formatUser(res.rows[0]);
}

async function updatePassword(userId, passwordHash) {
  await query(`UPDATE users SET password_hash = $1 WHERE id = $2`, [passwordHash, userId]);
}

async function updateSecurityPrefs(userId, prefs) {
  const res = await query(
    `UPDATE users
     SET security_prefs = COALESCE(security_prefs, '{}'::jsonb) || $1::jsonb
     WHERE id = $2
     RETURNING ${SAFE_USER_COLUMNS}`,
    [JSON.stringify(prefs), userId]
  );
  return formatUser(res.rows[0]);
}

// ---------- Addresses ----------
async function listAddresses(userId) {
  const res = await query(
    `SELECT id, user_id, label, recipient, phone, address, is_default, created_at
     FROM user_addresses
     WHERE user_id = $1
     ORDER BY is_default DESC, created_at DESC`,
    [userId]
  );
  return res.rows.map((r) => ({
    id: r.id,
    label: r.label,
    recipient: r.recipient,
    phone: r.phone,
    address: r.address,
    isDefault: r.is_default,
    createdAt: r.created_at
  }));
}

async function createAddress(userId, { label, recipient, phone, address, isDefault }) {
  return withTransaction(async (client) => {
    const countRes = await client.query(
      `SELECT COUNT(*)::int AS cnt FROM user_addresses WHERE user_id = $1`,
      [userId]
    );
    const shouldBeDefault = Boolean(isDefault) || countRes.rows[0].cnt === 0;

    if (shouldBeDefault) {
      await client.query(`UPDATE user_addresses SET is_default = FALSE WHERE user_id = $1`, [userId]);
    }

    const res = await client.query(
      `INSERT INTO user_addresses (user_id, label, recipient, phone, address, is_default)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, label, recipient, phone, address, is_default, created_at`,
      [userId, label.trim(), recipient.trim(), phone.trim(), address.trim(), shouldBeDefault]
    );
    const r = res.rows[0];
    return {
      id: r.id,
      label: r.label,
      recipient: r.recipient,
      phone: r.phone,
      address: r.address,
      isDefault: r.is_default,
      createdAt: r.created_at
    };
  });
}

async function setDefaultAddress(userId, addressId) {
  return withTransaction(async (client) => {
    const check = await client.query(
      `SELECT id FROM user_addresses WHERE id = $1 AND user_id = $2`,
      [addressId, userId]
    );
    if (check.rowCount === 0) return null;

    await client.query(`UPDATE user_addresses SET is_default = FALSE WHERE user_id = $1`, [userId]);
    const res = await client.query(
      `UPDATE user_addresses SET is_default = TRUE WHERE id = $1 AND user_id = $2 RETURNING *`,
      [addressId, userId]
    );
    return res.rows[0];
  });
}

async function deleteAddress(userId, addressId) {
  return withTransaction(async (client) => {
    const res = await client.query(
      `DELETE FROM user_addresses WHERE id = $1 AND user_id = $2 RETURNING is_default`,
      [addressId, userId]
    );
    if (res.rowCount === 0) return false;

    if (res.rows[0].is_default) {
      await client.query(
        `UPDATE user_addresses
         SET is_default = TRUE
         WHERE id = (
           SELECT id FROM user_addresses WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1
         )`,
        [userId]
      );
    }
    return true;
  });
}

// ---------- Wishlists ----------
async function listWishlist(userId) {
  const res = await query(
    `SELECT
      w.id AS wishlist_id,
      w.product_id,
      w.variant_id,
      p.slug,
      p.name,
      p.category,
      p.tag,
      p.spec_summary,
      p.images,
      COALESCE(v.id, dv.id) AS resolved_variant_id,
      COALESCE(v.variant_label, dv.variant_label) AS variant_label,
      COALESCE(v.color_name, dv.color_name) AS color_name,
      COALESCE(v.list_price, dv.list_price, 0) AS list_price,
      COALESCE(v.sale_price, dv.sale_price) AS sale_price,
      COALESCE(v.stock, dv.stock, 0) AS stock,
      COALESCE(NULLIF(v.image_url, ''), NULLIF(dv.image_url, ''), p.images->>0, '') AS img
     FROM wishlists w
     JOIN products p ON p.id = w.product_id
     LEFT JOIN product_variants v ON v.id = w.variant_id
     LEFT JOIN LATERAL (
       SELECT * FROM product_variants
       WHERE product_id = p.id
       ORDER BY is_default DESC, id ASC
       LIMIT 1
     ) dv ON TRUE
     WHERE w.user_id = $1
     ORDER BY w.created_at DESC`,
    [userId]
  );

  return res.rows.map((r) => {
    const listPrice = Number(r.list_price) || 0;
    const salePrice = r.sale_price != null ? Number(r.sale_price) : null;
    const hasSale = salePrice != null && listPrice - salePrice >= 100000;
    return {
      id: r.wishlist_id,
      productId: r.product_id,
      variantId: r.resolved_variant_id,
      slug: r.slug,
      name: r.name,
      category: r.category,
      source: r.category === 'phone' ? 'smartphone' : 'laptop',
      tag: r.tag || 'Yêu thích',
      spec: r.spec_summary || `${r.variant_label || ''} · ${r.color_name || ''}`.trim(),
      price: hasSale ? salePrice : listPrice,
      oldPrice: hasSale ? listPrice : null,
      stock: Number(r.stock) || 0,
      img: r.img
    };
  });
}

async function addWishlist(userId, productId, variantId = null) {
  await query(
    `INSERT INTO wishlists (user_id, product_id, variant_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, product_id) DO UPDATE SET variant_id = COALESCE(EXCLUDED.variant_id, wishlists.variant_id)`,
    [userId, productId, variantId]
  );
  return listWishlist(userId);
}

async function removeWishlist(userId, productId) {
  await query(`DELETE FROM wishlists WHERE user_id = $1 AND product_id = $2`, [userId, productId]);
  return listWishlist(userId);
}

// ---------- Admin User / Customer Management ----------
async function listCustomersForAdmin({ segment = 'All', search = '', sort = 'recent', includeAdmins = false } = {}) {
  const where = [];
  const params = [];
  let idx = 1;

  if (!includeAdmins) {
    where.push(`u.role = 'customer'`);
  }
  if (segment && segment !== 'All') {
    where.push(`u.segment = $${idx++}`);
    params.push(segment);
  }
  if (search && search.trim()) {
    where.push(
      `(u.full_name ILIKE $${idx} OR u.email ILIKE $${idx} OR u.location ILIKE $${idx} OR u.customer_code ILIKE $${idx} OR u.phone ILIKE $${idx})`
    );
    params.push(`%${search.trim()}%`);
    idx++;
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const sql = `
    SELECT
      u.id,
      u.customer_code,
      u.full_name,
      u.email,
      u.phone,
      u.role,
      u.location,
      u.segment,
      u.notes,
      u.created_at,
      (COUNT(o.id) FILTER (WHERE o.order_status <> 'cancelled'))::int AS orders_count,
      COALESCE(SUM(o.total_amount) FILTER (WHERE o.order_status <> 'cancelled'), 0)::bigint AS total_spent,
      MAX(o.created_at) AS last_order_at,
      (
        SELECT CONCAT(
          STRING_AGG(oi.product_name, ' + '),
          ' (', lo.order_code, ')'
        )
        FROM orders lo
        JOIN order_items oi ON oi.order_id = lo.id
        WHERE lo.user_id = u.id OR LOWER(lo.customer_email) = LOWER(u.email)
        GROUP BY lo.id, lo.order_code, lo.created_at
        ORDER BY lo.created_at DESC
        LIMIT 1
      ) AS recent_item
    FROM users u
    LEFT JOIN orders o
      ON o.user_id = u.id OR LOWER(o.customer_email) = LOWER(u.email)
    ${whereSql}
    GROUP BY u.id
  `;

  const res = await query(sql, params);
  const rows = res.rows.map((r) => {
    const parts = String(r.full_name || '').trim().split(/\s+/).filter(Boolean);
    const initials =
      parts.length === 0
        ? 'KH'
        : parts.length === 1
          ? parts[0].slice(0, 2).toUpperCase()
          : (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();

    const lastDate = r.last_order_at ? new Date(r.last_order_at) : null;
    const lastOrder = lastDate
      ? `${String(lastDate.getDate()).padStart(2, '0')}/${String(lastDate.getMonth() + 1).padStart(2, '0')}/${lastDate.getFullYear()}`
      : 'Chưa có đơn';

    return {
      id: r.id,
      customerCode: r.customer_code || `KH-${1000 + r.id}`,
      name: r.full_name,
      initials,
      email: r.email,
      phone: r.phone || '',
      role: r.role,
      location: r.location || 'Hà Nội',
      orders: Number(r.orders_count) || 0,
      totalSpent: Number(r.total_spent) || 0,
      segment: r.segment || 'New',
      lastOrder,
      lastOrderTs: lastDate ? lastDate.getTime() : new Date(r.created_at).getTime(),
      recentItem: r.recent_item || 'Chưa có đơn hàng',
      notes: r.notes || '',
      createdAt: r.created_at
    };
  });

  if (sort === 'spent_desc') {
    rows.sort((a, b) => b.totalSpent - a.totalSpent);
  } else if (sort === 'orders_desc') {
    rows.sort((a, b) => b.orders - a.orders || b.totalSpent - a.totalSpent);
  } else if (sort === 'name_asc') {
    rows.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  } else {
    rows.sort((a, b) => b.lastOrderTs - a.lastOrderTs);
  }

  return rows;
}

async function updateCustomerByAdmin(userId, { location, segment, notes, role, fullName, phone }) {
  const fields = [];
  const params = [];
  let idx = 1;

  if (location !== undefined) {
    fields.push(`location = $${idx++}`);
    params.push(String(location).trim());
  }
  if (segment !== undefined) {
    fields.push(`segment = $${idx++}`);
    params.push(segment);
  }
  if (notes !== undefined) {
    fields.push(`notes = $${idx++}`);
    params.push(String(notes));
  }
  if (role !== undefined) {
    fields.push(`role = $${idx++}`);
    params.push(role);
  }
  if (fullName !== undefined) {
    fields.push(`full_name = $${idx++}`);
    params.push(String(fullName).trim());
  }
  if (phone !== undefined) {
    fields.push(`phone = $${idx++}`);
    params.push(String(phone).trim());
  }

  if (fields.length === 0) return findById(userId);

  params.push(userId);
  const res = await query(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${idx} RETURNING ${SAFE_USER_COLUMNS}`,
    params
  );
  return formatUser(res.rows[0]);
}

async function deleteUser(userId) {
  const res = await query(`DELETE FROM users WHERE id = $1 RETURNING id`, [userId]);
  return res.rowCount > 0;
}

module.exports = {
  formatUser,
  findByEmail,
  findById,
  findAuthById,
  createUser,
  updateProfile,
  updatePassword,
  updateSecurityPrefs,
  listAddresses,
  createAddress,
  setDefaultAddress,
  deleteAddress,
  listWishlist,
  addWishlist,
  removeWishlist,
  listCustomersForAdmin,
  updateCustomerByAdmin,
  deleteUser
};
