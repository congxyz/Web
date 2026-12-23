const { query, withTransaction } = require('../config/database');
const env = require('../config/env');
const { AppError } = require('../middlewares/error.middleware');
const { slugify } = require('../utils/slug.util');

const EXPRESS_SHIPPING_FEE = 50000;

function formatDateVi(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function mapAccountStatus(orderStatus) {
  if (orderStatus === 'pending') return 'processing';
  if (orderStatus === 'in_transit') return 'shipping';
  return orderStatus;
}

function formatOrder(row, items = [], shipperComments = []) {
  const createdIso = row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString();
  return {
    id: row.id,
    code: row.order_code,
    orderCode: row.order_code,
    userId: row.user_id,
    customerName: row.customer_name,
    recipient: row.customer_name,
    email: row.customer_email,
    phone: row.customer_phone,
    address: row.shipping_address,
    fullAddress: row.shipping_address,
    addressNote: row.address_note || '',
    delivery: row.delivery_method,
    deliveryMethod: row.delivery_method === 'express' ? 'Giao hàng hỏa tốc' : 'Giao hàng tiêu chuẩn',
    deliveryLabel: row.delivery_label,
    shippingFee: Number(row.shipping_fee) || 0,
    payment: row.payment_type,
    paymentMethod: row.payment_method,
    paymentLabel: row.payment_method,
    paymentDetails: row.payment_details || {},
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    // Account-page alias: processing / shipping / delivered / cancelled
    status: mapAccountStatus(row.order_status),
    statusNote: row.status_note || '',
    trackingCode: row.tracking_code || '',
    subtotal: Number(row.subtotal) || 0,
    total: Number(row.total_amount) || 0,
    totalAmount: Number(row.total_amount) || 0,
    date: createdIso.slice(0, 10),
    dateLabel: formatDateVi(createdIso),
    createdAt: createdIso,
    updatedAt: row.updated_at,
    items: items.map((it) => ({
      id: it.id,
      productId: it.product_id,
      variantId: it.variant_id,
      name: it.product_name,
      slug: it.product_slug || slugify(it.product_name),
      category: it.category || '',
      spec: it.variant_spec || '',
      colorName: it.color_name || '',
      variantLabel: it.variant_label || '',
      img: it.image_url || '',
      price: Number(it.unit_price) || 0,
      qty: Number(it.quantity) || 1,
      lineTotal: Number(it.line_total) || 0
    })),
    shipperComments: shipperComments.map((sc) => ({
      id: sc.id,
      orderId: sc.order_id,
      orderCode: sc.order_code,
      shipperName: sc.shipper_name,
      shipperCode: sc.shipper_code || '',
      category: sc.category,
      priority: sc.priority,
      message: sc.message,
      adminStatus: sc.admin_status,
      createdAt: sc.created_at
    }))
  };
}

async function hydrateOrders(orderRows) {
  if (!orderRows || orderRows.length === 0) return [];
  const orderIds = orderRows.map((o) => o.id);

  const [itemsRes, commentsRes] = await Promise.all([
    query(`SELECT * FROM order_items WHERE order_id = ANY($1::int[]) ORDER BY id ASC`, [orderIds]),
    query(
      `SELECT * FROM shipper_comments WHERE order_id = ANY($1::int[]) ORDER BY created_at DESC`,
      [orderIds]
    )
  ]);

  const itemsMap = new Map();
  for (const row of itemsRes.rows) {
    if (!itemsMap.has(row.order_id)) itemsMap.set(row.order_id, []);
    itemsMap.get(row.order_id).push(row);
  }

  const commentsMap = new Map();
  for (const row of commentsRes.rows) {
    if (!commentsMap.has(row.order_id)) commentsMap.set(row.order_id, []);
    commentsMap.get(row.order_id).push(row);
  }

  return orderRows.map((o) =>
    formatOrder(o, itemsMap.get(o.id) || [], commentsMap.get(o.id) || [])
  );
}

async function createOrder(payload, authUser = null) {
  return withTransaction(async (client) => {
    const customerName = String(payload.customerName || payload.fullName || authUser?.fullName || '').trim();
    const customerEmail = String(payload.customerEmail || payload.email || authUser?.email || '').trim().toLowerCase();
    const customerPhone = String(payload.customerPhone || payload.phone || authUser?.phone || '').trim();
    const shippingAddress = String(payload.shippingAddress || payload.fullAddress || payload.address || '').trim();
    const addressNote = String(payload.addressNote || '').trim();

    const deliveryMethod = payload.delivery === 'express' || payload.deliveryMethod === 'express' ? 'express' : 'standard';
    const shippingFee = deliveryMethod === 'express' ? EXPRESS_SHIPPING_FEE : 0;
    const deliveryLabel =
      deliveryMethod === 'express'
        ? 'Giao hàng hỏa tốc (50.000₫)'
        : 'Giao hàng tiêu chuẩn (Miễn phí)';

    const rawPayment = String(payload.payment || payload.paymentType || 'cod').toLowerCase();
    const paymentType = rawPayment === 'qr' ? 'qr' : 'cod';

    const qrPaid = paymentType === 'qr' && Boolean(payload.qrPaid);
    const paymentMethod =
      paymentType === 'qr'
        ? 'Thanh toán QR (Sandbox)'
        : 'Thanh toán trực tiếp (COD)';

    const paymentStatus = paymentType === 'qr' && qrPaid ? 'paid' : 'pending';

    // Resolve and lock each variant in PostgreSQL to ensure authoritative price and stock integrity
    const resolvedItems = [];
    let subtotal = 0;

    for (const reqItem of payload.items) {
      const qty = parseInt(reqItem.qty ?? reqItem.quantity ?? 1, 10);
      if (!Number.isInteger(qty) || qty <= 0) {
        throw new AppError('Số lượng sản phẩm không hợp lệ.', 400, 'INVALID_QUANTITY');
      }

      let variantRow = null;
      let productRow = null;

      if (reqItem.variantId || reqItem.variant_id) {
        const vRes = await client.query(
          `SELECT v.*, p.name AS p_name, p.slug AS p_slug, p.category AS p_category, p.images AS p_images
           FROM product_variants v
           JOIN products p ON p.id = v.product_id
           WHERE v.id = $1
           FOR UPDATE OF v`,
          [Number(reqItem.variantId || reqItem.variant_id)]
        );
        if (vRes.rowCount > 0) {
          variantRow = vRes.rows[0];
          productRow = {
            id: variantRow.product_id,
            name: variantRow.p_name,
            slug: variantRow.p_slug,
            category: variantRow.p_category,
            images: variantRow.p_images
          };
        }
      }

      if (!variantRow) {
        // Fallback lookup by productId / slug / name + optional color/variantLabel
        const lookupVal = reqItem.productId || reqItem.product_id || reqItem.slug || reqItem.name;
        const pRes = /^\d+$/.test(String(lookupVal))
          ? await client.query(`SELECT * FROM products WHERE id = $1 LIMIT 1`, [Number(lookupVal)])
          : await client.query(
              `SELECT * FROM products WHERE slug = $1 OR LOWER(name) = LOWER($2) LIMIT 1`,
              [slugify(lookupVal), String(lookupVal)]
            );

        if (pRes.rowCount === 0) {
          throw new AppError(`Không tìm thấy sản phẩm "${reqItem.name || lookupVal}" trong kho.`, 404, 'PRODUCT_NOT_FOUND');
        }
        productRow = pRes.rows[0];

        const vRes = await client.query(
          `SELECT * FROM product_variants
           WHERE product_id = $1
           ORDER BY
             CASE WHEN color_name = $2 AND variant_label = $3 THEN 0
                  WHEN is_default THEN 1
                  ELSE 2 END,
             id ASC
           LIMIT 1
           FOR UPDATE`,
          [productRow.id, reqItem.colorName || '', reqItem.variantLabel || '']
        );

        if (vRes.rowCount === 0) {
          throw new AppError(`Sản phẩm "${productRow.name}" hiện chưa có phiên bản để đặt mua.`, 400, 'VARIANT_NOT_FOUND');
        }
        variantRow = vRes.rows[0];
      }

      if (Number(variantRow.stock) < qty) {
        throw new AppError(
          `Sản phẩm "${productRow.name} (${variantRow.variant_label} - ${variantRow.color_name})" chỉ còn ${variantRow.stock} chiếc trong kho.`,
          400,
          'INSUFFICIENT_STOCK'
        );
      }

      // Deduct stock atomically
      await client.query(`UPDATE product_variants SET stock = stock - $1 WHERE id = $2`, [
        qty,
        variantRow.id
      ]);

      const listPrice = Number(variantRow.list_price);
      const salePrice = variantRow.sale_price != null ? Number(variantRow.sale_price) : null;
      const unitPrice = salePrice != null && listPrice - salePrice >= 100000 ? salePrice : listPrice;
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      const prodImages = Array.isArray(productRow.images) ? productRow.images : [];
      resolvedItems.push({
        productId: productRow.id,
        variantId: variantRow.id,
        productName: productRow.name,
        productSlug: productRow.slug,
        category: productRow.category,
        variantSpec: `${variantRow.variant_label} · ${variantRow.color_name}`,
        colorName: variantRow.color_name,
        variantLabel: variantRow.variant_label,
        imageUrl: variantRow.image_url || prodImages[0] || '',
        unitPrice,
        quantity: qty,
        lineTotal
      });
    }

    const totalAmount = subtotal + shippingFee;
    const randomSuffix = String(Date.now()).slice(-6);
    const orderCode = `#CTT-${randomSuffix}`;
    const trackingCode = `VN-CTT${randomSuffix}`;
    const paymentDetails =
      paymentType === 'qr'
        ? {
            provider: 'VietQR Sandbox',
            bankId: env.qrSandbox.bankId,
            accountNo: env.qrSandbox.accountNo,
            accountName: env.qrSandbox.accountName,
            transactionRef: String(payload.qrTransactionRef || `QR-SBX-${randomSuffix}`),
            transferContent: String(payload.qrTransferContent || `CTTSHOP CTT-${randomSuffix}`),
            paidAt: qrPaid ? new Date().toISOString() : null
          }
        : {};
    const statusNote =
      paymentType === 'qr' && qrPaid
        ? 'Đã thanh toán QR (Sandbox) · Đang chờ CTTSHOP đóng gói và bàn giao vận chuyển'
        : 'Đơn hàng mới đặt thành công · Đang chờ CTTSHOP đóng gói và bàn giao vận chuyển';

    const orderRes = await client.query(
      `INSERT INTO orders (
        order_code, user_id, customer_name, customer_email, customer_phone,
        shipping_address, address_note, delivery_method, delivery_label, shipping_fee,
        payment_type, payment_method, payment_details, payment_status, order_status,
        status_note, tracking_code, subtotal, total_amount
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'pending',$15,$16,$17,$18)
      RETURNING *`,
      [
        orderCode,
        authUser ? authUser.id : null,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        addressNote,
        deliveryMethod,
        deliveryLabel,
        shippingFee,
        paymentType,
        paymentMethod,
        JSON.stringify(paymentDetails),
        paymentStatus,
        statusNote,
        trackingCode,
        subtotal,
        totalAmount
      ]
    );

    const orderRow = orderRes.rows[0];
    const insertedItems = [];

    for (const it of resolvedItems) {
      const itRes = await client.query(
        `INSERT INTO order_items (
          order_id, product_id, variant_id, product_name, product_slug, category,
          variant_spec, color_name, variant_label, image_url, unit_price, quantity, line_total
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        RETURNING *`,
        [
          orderRow.id,
          it.productId,
          it.variantId,
          it.productName,
          it.productSlug,
          it.category,
          it.variantSpec,
          it.colorName,
          it.variantLabel,
          it.imageUrl,
          it.unitPrice,
          it.quantity,
          it.lineTotal
        ]
      );
      insertedItems.push(itRes.rows[0]);
    }

    // Automatically upgrade customer segment based on order history
    if (authUser) {
      const statsRes = await client.query(
        `SELECT
          COUNT(*)::int AS cnt,
          COALESCE(SUM(total_amount), 0)::bigint AS spent
         FROM orders
         WHERE (user_id = $1 OR LOWER(customer_email) = LOWER($2))
           AND order_status <> 'cancelled'`,
        [authUser.id, authUser.email]
      );
      const cnt = Number(statsRes.rows[0].cnt) || 0;
      const spent = Number(statsRes.rows[0].spent) || 0;
      const nextSegment = spent >= 150000000 || cnt >= 7 ? 'VIP' : cnt >= 2 ? 'Returning' : 'New';
      await client.query(`UPDATE users SET segment = $1 WHERE id = $2`, [nextSegment, authUser.id]);
    }

    return formatOrder(orderRow, insertedItems, []);
  });
}

async function findByUserId(userId, userEmail, { status = 'all' } = {}) {
  const params = [userId, String(userEmail || '').toLowerCase()];
  let sql = `
    SELECT * FROM orders
    WHERE (user_id = $1 OR LOWER(customer_email) = $2)
  `;

  if (status && status !== 'all') {
    const dbStatus = status === 'processing' ? 'pending' : status === 'shipping' ? 'in_transit' : status;
    params.push(dbStatus);
    sql += ` AND order_status = $${params.length}`;
  }

  sql += ` ORDER BY created_at DESC`;
  const res = await query(sql, params);
  return hydrateOrders(res.rows);
}

async function findAllAdmin({ status = 'all', month = 'all', exactDate = '', paymentMethod = 'all', search = '' } = {}) {
  const res = await query(`SELECT * FROM orders ORDER BY created_at DESC`);
  const all = await hydrateOrders(res.rows);

  const counts = {
    all: all.length,
    pending: all.filter((o) => o.orderStatus === 'pending').length,
    in_transit: all.filter((o) => o.orderStatus === 'in_transit').length,
    delivered: all.filter((o) => o.orderStatus === 'delivered').length,
    cancelled: all.filter((o) => o.orderStatus === 'cancelled').length
  };

  const filtered = all.filter((o) => {
    if (status && status !== 'all' && o.orderStatus !== status) return false;
    if (month && month !== 'all' && !String(o.date).startsWith(month)) return false;
    if (exactDate && String(o.date).slice(0, 10) !== exactDate) return false;
    if (paymentMethod && paymentMethod !== 'all' && !o.paymentMethod.startsWith(paymentMethod)) return false;
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      const itemNames = o.items.map((it) => it.name).join(' ');
      const hay = `${o.code} ${itemNames} ${o.customerName} ${o.email} ${o.phone}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return { items: filtered, counts };
}

async function findByIdOrCode(idOrCode) {
  const raw = String(idOrCode || '').trim();
  const isNumeric = /^\d+$/.test(raw);
  const res = isNumeric
    ? await query(`SELECT * FROM orders WHERE id = $1 LIMIT 1`, [Number(raw)])
    : await query(`SELECT * FROM orders WHERE order_code = $1 OR order_code = $2 LIMIT 1`, [
        raw,
        raw.startsWith('#') ? raw : `#${raw}`
      ]);

  if (res.rowCount === 0) return null;
  const hydrated = await hydrateOrders(res.rows);
  return hydrated[0];
}

async function updateStatus(idOrCode, { orderStatus, paymentStatus, statusNote }) {
  return withTransaction(async (client) => {
    const raw = String(idOrCode || '').trim();
    const isNumeric = /^\d+$/.test(raw);
    const curRes = isNumeric
      ? await client.query(`SELECT * FROM orders WHERE id = $1 FOR UPDATE`, [Number(raw)])
      : await client.query(
          `SELECT * FROM orders WHERE order_code = $1 OR order_code = $2 FOR UPDATE`,
          [raw, raw.startsWith('#') ? raw : `#${raw}`]
        );

    if (curRes.rowCount === 0) return null;
    const cur = curRes.rows[0];

    const nextOrderStatus = orderStatus || cur.order_status;
    let nextPaymentStatus = paymentStatus || cur.payment_status;
    let nextStatusNote = statusNote !== undefined ? statusNote : cur.status_note;

    if (nextOrderStatus === 'delivered' && cur.payment_status === 'pending' && !paymentStatus) {
      nextPaymentStatus = 'paid';
    }
    if (nextOrderStatus === 'cancelled' && cur.payment_status === 'paid' && !paymentStatus) {
      nextPaymentStatus = 'refunded';
    }

    if (statusNote === undefined && nextOrderStatus !== cur.order_status) {
      const defaultNotes = {
        pending: 'Đơn hàng đang chờ xác nhận và đóng gói',
        in_transit: 'Đơn hàng đang trên đường trung chuyển đến địa chỉ nhận hàng',
        delivered: `Đã giao thành công ngày ${formatDateVi(new Date().toISOString())}`,
        cancelled: 'Đơn hàng đã bị hủy'
      };
      nextStatusNote = defaultNotes[nextOrderStatus] || cur.status_note;
    }

    // Restore stock when transitioning into cancelled
    if (nextOrderStatus === 'cancelled' && cur.order_status !== 'cancelled') {
      const items = await client.query(
        `SELECT variant_id, quantity FROM order_items WHERE order_id = $1 AND variant_id IS NOT NULL`,
        [cur.id]
      );
      for (const it of items.rows) {
        await client.query(`UPDATE product_variants SET stock = stock + $1 WHERE id = $2`, [
          it.quantity,
          it.variant_id
        ]);
      }
    }

    await client.query(
      `UPDATE orders SET order_status = $1, payment_status = $2, status_note = $3 WHERE id = $4`,
      [nextOrderStatus, nextPaymentStatus, nextStatusNote, cur.id]
    );

    return cur.id;
  }).then(async (orderId) => {
    if (!orderId) return null;
    return findByIdOrCode(orderId);
  });
}

async function cancelByUser(idOrCode, user) {
  const order = await findByIdOrCode(idOrCode);
  if (!order) return { error: 'NOT_FOUND' };

  const ownsOrder =
    order.userId === user.id ||
    String(order.email).toLowerCase() === String(user.email).toLowerCase() ||
    user.role === 'admin';

  if (!ownsOrder) return { error: 'FORBIDDEN' };
  if (order.orderStatus === 'delivered' || order.orderStatus === 'cancelled') {
    return { error: 'NOT_CANCELLABLE' };
  }

  const updated = await updateStatus(order.id, {
    orderStatus: 'cancelled',
    statusNote: 'Đơn hàng đã được hủy theo yêu cầu của bạn.'
  });
  return { order: updated };
}

async function deleteOrder(idOrCode) {
  const raw = String(idOrCode || '').trim();
  const isNumeric = /^\d+$/.test(raw);
  const res = isNumeric
    ? await query(`DELETE FROM orders WHERE id = $1 RETURNING id`, [Number(raw)])
    : await query(`DELETE FROM orders WHERE order_code = $1 OR order_code = $2 RETURNING id`, [
        raw,
        raw.startsWith('#') ? raw : `#${raw}`
      ]);
  return res.rowCount > 0;
}

// ---------- Shipper Comments ----------
async function createShipperComment(orderId, orderCode, { shipperName, shipperCode = '', category = 'update', priority = 'normal', message }) {
  const res = await query(
    `INSERT INTO shipper_comments (order_id, order_code, shipper_name, shipper_code, category, priority, message)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING *`,
    [orderId, orderCode, shipperName.trim(), shipperCode.trim(), category, priority, message.trim()]
  );
  const sc = res.rows[0];
  return {
    id: sc.id,
    orderId: sc.order_id,
    orderCode: sc.order_code,
    shipperName: sc.shipper_name,
    shipperCode: sc.shipper_code || '',
    category: sc.category,
    priority: sc.priority,
    message: sc.message,
    adminStatus: sc.admin_status,
    createdAt: sc.created_at
  };
}

async function deleteShipperComment(commentId) {
  const res = await query(`DELETE FROM shipper_comments WHERE id = $1 RETURNING id`, [commentId]);
  return res.rowCount > 0;
}

async function acknowledgeShipperComment(commentId) {
  const res = await query(
    `UPDATE shipper_comments SET admin_status = 'acknowledged' WHERE id = $1 RETURNING *`,
    [commentId]
  );
  return res.rows[0] || null;
}

// ---------- Admin Overview Analytics ----------
async function getOverviewStats() {
  const [kpiRes, customerRes, lowStockRes, monthlyRes, categoryRes, recentRes] = await Promise.all([
    query(`
      SELECT
        COALESCE(SUM(total_amount) FILTER (WHERE order_status <> 'cancelled'), 0)::bigint AS total_revenue,
        COUNT(*)::int AS total_orders,
        (COUNT(*) FILTER (WHERE order_status = 'pending'))::int AS pending_orders,
        (COUNT(*) FILTER (WHERE order_status = 'in_transit'))::int AS in_transit_orders,
        (COUNT(*) FILTER (WHERE order_status = 'delivered'))::int AS delivered_orders
      FROM orders
    `),
    query(`SELECT COUNT(*)::int AS total_customers FROM users WHERE role = 'customer'`),
    query(`
      SELECT COUNT(*)::int AS low_stock_products
      FROM (
        SELECT product_id, SUM(stock) AS total_stock
        FROM product_variants
        GROUP BY product_id
        HAVING SUM(stock) <= 12
      ) s
    `),
    query(`
      SELECT
        EXTRACT(MONTH FROM created_at)::int AS month_num,
        EXTRACT(YEAR FROM created_at)::int AS year_num,
        COALESCE(SUM(total_amount) FILTER (WHERE order_status <> 'cancelled'), 0)::bigint AS amount,
        COUNT(*)::int AS orders_count
      FROM orders
      GROUP BY year_num, month_num
      ORDER BY year_num ASC, month_num ASC
    `),
    query(`
      SELECT
        COALESCE(oi.category, 'laptop') AS category,
        COALESCE(SUM(oi.line_total), 0)::bigint AS revenue,
        COALESCE(SUM(oi.quantity), 0)::int AS qty
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE o.order_status <> 'cancelled'
      GROUP BY COALESCE(oi.category, 'laptop')
    `),
    query(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 5`)
  ]);

  const recentOrders = await hydrateOrders(recentRes.rows);
  const kpi = kpiRes.rows[0];

  const monthlyMap = new Map();
  for (const r of monthlyRes.rows) {
    monthlyMap.set(Number(r.month_num), {
      amount: Number(r.amount) || 0,
      ordersCount: Number(r.orders_count) || 0,
      year: Number(r.year_num) || 2026
    });
  }

  const monthlyRevenue = [];
  for (let m = 1; m <= 12; m++) {
    const found = monthlyMap.get(m);
    monthlyRevenue.push({
      key: `T${m}`,
      month: m,
      full: `Tháng ${m}/${found?.year || 2026}`,
      amount: found ? found.amount : 0,
      ordersCount: found ? found.ordersCount : 0
    });
  }

  const maxMonthly = Math.max(...monthlyRevenue.map((m) => m.amount), 1);
  monthlyRevenue.forEach((m, idx) => {
    const prev = idx > 0 ? monthlyRevenue[idx - 1].amount : 0;
    const growthPct =
      prev > 0 ? (((m.amount - prev) / prev) * 100).toFixed(1).replace('.', ',') : m.amount > 0 ? '100,0' : '0,0';
    m.growth = `${Number(growthPct.replace(',', '.')) >= 0 ? '+' : ''}${growthPct}%`;
    m.height = m.amount > 0 ? Math.max(18, Math.round((m.amount / maxMonthly) * 150)) : 8;
  });

  const catTotals = { laptop: 0, phone: 0 };
  for (const r of categoryRes.rows) {
    if (r.category === 'laptop') catTotals.laptop += Number(r.revenue) || 0;
    else catTotals.phone += Number(r.revenue) || 0;
  }
  const catSum = catTotals.laptop + catTotals.phone || 1;

  return {
    totalRevenue: Number(kpi.total_revenue) || 0,
    totalOrders: Number(kpi.total_orders) || 0,
    pendingOrders: Number(kpi.pending_orders) || 0,
    inTransitOrders: Number(kpi.in_transit_orders) || 0,
    deliveredOrders: Number(kpi.delivered_orders) || 0,
    totalCustomers: Number(customerRes.rows[0].total_customers) || 0,
    lowStockProducts: Number(lowStockRes.rows[0].low_stock_products) || 0,
    categoryShare: {
      laptop: Math.round((catTotals.laptop / catSum) * 100),
      phone: Math.round((catTotals.phone / catSum) * 100),
      laptopRevenue: catTotals.laptop,
      phoneRevenue: catTotals.phone
    },
    monthlyRevenue,
    recentOrders
  };
}

async function confirmQrPayment(idOrCode, { transactionRef = '' } = {}) {
  return withTransaction(async (client) => {
    const raw = String(idOrCode || '').trim();
    const isNumeric = /^\d+$/.test(raw);
    const curRes = isNumeric
      ? await client.query(`SELECT * FROM orders WHERE id = $1 FOR UPDATE`, [Number(raw)])
      : await client.query(
          `SELECT * FROM orders WHERE order_code = $1 OR order_code = $2 FOR UPDATE`,
          [raw, raw.startsWith('#') ? raw : `#${raw}`]
        );

    if (curRes.rowCount === 0) return null;
    const cur = curRes.rows[0];
    if (cur.payment_type !== 'qr') {
      throw new AppError('Đơn hàng này không sử dụng phương thức thanh toán QR.', 400, 'INVALID_PAYMENT_TYPE');
    }

    const details = {
      ...(cur.payment_details || {}),
      transactionRef: transactionRef || cur.payment_details?.transactionRef || `QR-SBX-${Date.now().toString().slice(-6)}`,
      paidAt: new Date().toISOString()
    };

    const nextNote =
      cur.order_status === 'pending'
        ? 'Đã thanh toán QR (Sandbox) · Đang chờ CTTSHOP đóng gói và bàn giao vận chuyển'
        : cur.status_note;

    await client.query(
      `UPDATE orders SET payment_status = 'paid', payment_details = $1, status_note = $2 WHERE id = $3`,
      [JSON.stringify(details), nextNote, cur.id]
    );
    return cur.id;
  }).then(async (orderId) => {
    if (!orderId) return null;
    return findByIdOrCode(orderId);
  });
}

module.exports = {
  createOrder,
  findByUserId,
  findAllAdmin,
  findByIdOrCode,
  updateStatus,
  confirmQrPayment,
  cancelByUser,
  deleteOrder,
  createShipperComment,
  deleteShipperComment,
  acknowledgeShipperComment,
  getOverviewStats
};
