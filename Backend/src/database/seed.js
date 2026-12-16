const { pool, withTransaction } = require('../config/database');
const { runSchema } = require('./initDb');
const { SEED_PRODUCTS, SEED_USERS, SEED_ORDERS } = require('./seedData');
const { hashPassword } = require('../utils/password.util');
const { slugify, makeSkuCode } = require('../utils/slug.util');

async function seedDatabase() {
  await runSchema();

  const summary = {
    products: 0,
    variants: 0,
    users: 0,
    orders: 0
  };

  await withTransaction(async (client) => {
    const productMap = new Map(); // name -> { id, slug, category, images, variants[] }

    // 1. Seed Products + Product Variants (per color + capacity/config pricing)
    for (const p of SEED_PRODUCTS) {
      const slug = slugify(p.name);
      const prodRes = await client.query(
        `INSERT INTO products (
          slug, sku, category, name, brand, tag, sub, spec_summary, os, screen_size_group,
          rating, reviews_count, src, story_title, description, images, key_highlights, specs,
          status, display_order
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
        ON CONFLICT (slug) DO UPDATE SET
          sku = EXCLUDED.sku,
          category = EXCLUDED.category,
          name = EXCLUDED.name,
          brand = EXCLUDED.brand,
          tag = EXCLUDED.tag,
          sub = EXCLUDED.sub,
          spec_summary = EXCLUDED.spec_summary,
          os = EXCLUDED.os,
          screen_size_group = EXCLUDED.screen_size_group,
          rating = EXCLUDED.rating,
          reviews_count = EXCLUDED.reviews_count,
          src = EXCLUDED.src,
          story_title = EXCLUDED.story_title,
          description = EXCLUDED.description,
          images = EXCLUDED.images,
          key_highlights = EXCLUDED.key_highlights,
          specs = EXCLUDED.specs,
          status = EXCLUDED.status,
          display_order = EXCLUDED.display_order
        RETURNING id, slug, category, images`,
        [
          slug,
          p.sku,
          p.cat,
          p.name,
          p.brand,
          p.tag || '',
          p.sub || '',
          p.spec || '',
          p.os || '',
          p.size || '',
          p.rating,
          p.reviews || 0,
          p.src || 'tgdd',
          p.storyTitle || '',
          p.desc || '',
          JSON.stringify(p.images || []),
          JSON.stringify(p.keys || []),
          JSON.stringify(p.specs || []),
          p.status || 'Published',
          p.displayOrder || 0
        ]
      );

      const productRow = prodRes.rows[0];
      summary.products += 1;

      const insertedVariants = [];
      for (let idx = 0; idx < p.variants.length; idx++) {
        const v = p.variants[idx];
        const variantSku = makeSkuCode(p.sku, [v.storage, v.ram, v.colorName, String(idx + 1)]);
        const varRes = await client.query(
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
          RETURNING *`,
          [
            productRow.id,
            variantSku,
            v.colorName,
            v.colorHex,
            v.variantLabel,
            v.ram || '',
            v.storage || '',
            v.listPrice,
            v.salePrice,
            v.stock,
            v.imageUrl || (p.images && p.images[0]) || '',
            Boolean(v.isDefault)
          ]
        );
        insertedVariants.push(varRes.rows[0]);
        summary.variants += 1;
      }

      productMap.set(p.name, {
        ...productRow,
        variants: insertedVariants
      });
    }

    // 2. Seed Users (passwords hashed with bcrypt before saving to PostgreSQL)
    const userMap = new Map(); // email -> id
    for (const u of SEED_USERS) {
      const passwordHash = await hashPassword(u.passwordPlain);
      const userRes = await client.query(
        `INSERT INTO users (
          customer_code, first_name, last_name, full_name, email, phone, password_hash,
          role, birthday, gender, location, segment, notes
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        ON CONFLICT (email) DO UPDATE SET
          full_name = EXCLUDED.full_name,
          phone = EXCLUDED.phone,
          role = EXCLUDED.role,
          location = EXCLUDED.location,
          segment = EXCLUDED.segment,
          notes = EXCLUDED.notes
        RETURNING id, email`,
        [
          u.customerCode,
          u.firstName,
          u.lastName,
          u.fullName,
          u.email.toLowerCase(),
          u.phone || '',
          passwordHash,
          u.role || 'customer',
          u.birthday || null,
          u.gender || 'Khác',
          u.location || 'Hà Nội',
          u.segment || 'New',
          u.notes || ''
        ]
      );

      const userId = userRes.rows[0].id;
      userMap.set(u.email.toLowerCase(), userId);
      summary.users += 1;

      if (Array.isArray(u.addresses) && u.addresses.length > 0) {
        const existingAddr = await client.query(
          'SELECT COUNT(*)::int AS cnt FROM user_addresses WHERE user_id = $1',
          [userId]
        );
        if (existingAddr.rows[0].cnt === 0) {
          for (const addr of u.addresses) {
            await client.query(
              `INSERT INTO user_addresses (user_id, label, recipient, phone, address, is_default)
               VALUES ($1,$2,$3,$4,$5,$6)`,
              [userId, addr.label, addr.recipient, addr.phone, addr.address, Boolean(addr.isDefault)]
            );
          }
        }
      }

      if (Array.isArray(u.wishlistNames) && u.wishlistNames.length > 0) {
        for (const pName of u.wishlistNames) {
          const prod = productMap.get(pName);
          if (!prod) continue;
          const defVar = prod.variants.find((v) => v.is_default) || prod.variants[0];
          await client.query(
            `INSERT INTO wishlists (user_id, product_id, variant_id)
             VALUES ($1,$2,$3)
             ON CONFLICT (user_id, product_id) DO NOTHING`,
            [userId, prod.id, defVar ? defVar.id : null]
          );
        }
      }
    }

    // 3. Seed Sample Orders + Items + Shipper Comments
    for (const o of SEED_ORDERS) {
      const existingOrder = await client.query('SELECT id FROM orders WHERE order_code = $1', [
        o.orderCode
      ]);
      if (existingOrder.rowCount > 0) continue;

      const userId = userMap.get(o.customerEmail.toLowerCase()) || null;
      const resolvedItems = [];
      let subtotal = 0;

      for (const item of o.items) {
        const prod = productMap.get(item.productName);
        if (!prod) continue;
        const variant =
          prod.variants.find(
            (v) => v.variant_label === item.variantLabel && v.color_name === item.colorName
          ) ||
          prod.variants.find((v) => v.is_default) ||
          prod.variants[0];

        const unitPrice = Number(variant.sale_price ?? variant.list_price);
        const qty = Number(item.qty) || 1;
        const lineTotal = unitPrice * qty;
        subtotal += lineTotal;

        resolvedItems.push({
          productId: prod.id,
          variantId: variant.id,
          productName: item.productName,
          productSlug: prod.slug,
          category: prod.category,
          variantSpec: `${variant.variant_label} · ${variant.color_name}`,
          colorName: variant.color_name,
          variantLabel: variant.variant_label,
          imageUrl: variant.image_url || (Array.isArray(prod.images) ? prod.images[0] : '') || '',
          unitPrice,
          quantity: qty,
          lineTotal
        });
      }

      const shippingFee = Number(o.shippingFee) || 0;
      const totalAmount = subtotal + shippingFee;

      const orderRes = await client.query(
        `INSERT INTO orders (
          order_code, user_id, customer_name, customer_email, customer_phone,
          shipping_address, delivery_method, delivery_label, shipping_fee,
          payment_type, payment_method, payment_status, order_status,
          status_note, tracking_code, subtotal, total_amount, created_at
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
        RETURNING id`,
        [
          o.orderCode,
          userId,
          o.customerName,
          o.customerEmail.toLowerCase(),
          o.customerPhone,
          o.shippingAddress,
          o.deliveryMethod,
          o.deliveryLabel,
          shippingFee,
          o.paymentType,
          o.paymentMethod,
          o.paymentStatus,
          o.orderStatus,
          o.statusNote || '',
          o.trackingCode || '',
          subtotal,
          totalAmount,
          o.createdAt || new Date().toISOString()
        ]
      );

      const orderId = orderRes.rows[0].id;
      summary.orders += 1;

      for (const it of resolvedItems) {
        await client.query(
          `INSERT INTO order_items (
            order_id, product_id, variant_id, product_name, product_slug, category,
            variant_spec, color_name, variant_label, image_url, unit_price, quantity, line_total
          )
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [
            orderId,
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
      }

      if (Array.isArray(o.shipperComments)) {
        for (const sc of o.shipperComments) {
          await client.query(
            `INSERT INTO shipper_comments (
              order_id, order_code, shipper_name, shipper_code, category,
              priority, message, admin_status, created_at
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
            [
              orderId,
              o.orderCode,
              sc.shipperName,
              sc.shipperCode || '',
              sc.category || 'update',
              sc.priority || 'normal',
              sc.message,
              sc.adminStatus || 'pending',
              sc.createdAt || new Date().toISOString()
            ]
          );
        }
      }
    }
  });

  console.log(
    `[DB Seed] Complete: ${summary.products} products, ${summary.variants} variants, ${summary.users} users, ${summary.orders} new orders.`
  );
  return summary;
}

if (require.main === module) {
  seedDatabase()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[DB Seed] Error:', err);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}

module.exports = { seedDatabase };
