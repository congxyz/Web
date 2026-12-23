-- CTTSHOP PostgreSQL Schema
-- Supports Users (JWT + Bcrypt), Smartphones, Laptops, Product Variants (price per color & capacity/config),
-- Wishlists, User Addresses, Orders, Order Items, and Shipper Comments.

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =========================================================
-- 1. USERS
-- =========================================================
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  customer_code VARCHAR(30) UNIQUE,
  first_name VARCHAR(100) NOT NULL DEFAULT '',
  last_name VARCHAR(100) NOT NULL DEFAULT '',
  full_name VARCHAR(200) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(30) DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'shipper')),
  birthday DATE,
  gender VARCHAR(20) DEFAULT 'Khác',
  location VARCHAR(150) DEFAULT 'Hà Nội',
  segment VARCHAR(20) NOT NULL DEFAULT 'New' CHECK (segment IN ('VIP', 'Returning', 'New')),
  notes TEXT DEFAULT '',
  security_prefs JSONB NOT NULL DEFAULT '{"twoFactor": true, "orderAlerts": true, "promoEmails": false}'::jsonb,
  marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS idx_users_email ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
CREATE INDEX IF NOT EXISTS idx_users_segment ON users (segment);

-- =========================================================
-- 2. USER ADDRESSES
-- =========================================================
CREATE TABLE IF NOT EXISTS user_addresses (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label VARCHAR(100) NOT NULL,
  recipient VARCHAR(200) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_addresses_user_id ON user_addresses (user_id);

-- =========================================================
-- 3. PRODUCTS (SMARTPHONES & LAPTOPS BASE INFO)
-- =========================================================
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(200) UNIQUE NOT NULL,
  sku VARCHAR(80) UNIQUE NOT NULL,
  category VARCHAR(20) NOT NULL CHECK (category IN ('phone', 'laptop')),
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  tag VARCHAR(100) DEFAULT '',
  sub TEXT DEFAULT '',
  spec_summary VARCHAR(255) DEFAULT '',
  os VARCHAR(50) DEFAULT '',
  screen_size_group VARCHAR(20) DEFAULT '',
  rating NUMERIC(2,1),
  reviews_count INTEGER NOT NULL DEFAULT 0,
  src VARCHAR(30) DEFAULT 'tgdd',
  story_title TEXT DEFAULT '',
  description TEXT DEFAULT '',
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  key_highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  specs JSONB NOT NULL DEFAULT '[]'::jsonb,
  status VARCHAR(20) NOT NULL DEFAULT 'Published' CHECK (status IN ('Published', 'Draft')),
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products (brand);
CREATE INDEX IF NOT EXISTS idx_products_status ON products (status);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products (slug);

-- =========================================================
-- 4. PRODUCT VARIANTS (PRICE PER COLOR + CAPACITY / CONFIG)
-- =========================================================
CREATE TABLE IF NOT EXISTS product_variants (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku VARCHAR(120) UNIQUE NOT NULL,
  color_name VARCHAR(100) NOT NULL,
  color_hex VARCHAR(20) NOT NULL DEFAULT '#1f1f22',
  variant_label VARCHAR(150) NOT NULL,
  ram VARCHAR(30) DEFAULT '',
  storage VARCHAR(30) NOT NULL DEFAULT '',
  list_price BIGINT NOT NULL CHECK (list_price >= 0),
  sale_price BIGINT CHECK (sale_price IS NULL OR sale_price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url TEXT DEFAULT '',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, color_name, variant_label)
);

DROP TRIGGER IF EXISTS trg_product_variants_updated_at ON product_variants;
CREATE TRIGGER trg_product_variants_updated_at
  BEFORE UPDATE ON product_variants
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON product_variants (product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_storage ON product_variants (storage);
CREATE INDEX IF NOT EXISTS idx_product_variants_ram ON product_variants (ram);
CREATE INDEX IF NOT EXISTS idx_product_variants_price ON product_variants (COALESCE(sale_price, list_price));

-- =========================================================
-- 5. WISHLISTS
-- =========================================================
CREATE TABLE IF NOT EXISTS wishlists (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id INTEGER REFERENCES product_variants(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_wishlists_user_id ON wishlists (user_id);

-- =========================================================
-- 6. ORDERS
-- =========================================================
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_code VARCHAR(30) UNIQUE NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  customer_name VARCHAR(200) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  shipping_address TEXT NOT NULL,
  address_note TEXT DEFAULT '',
  delivery_method VARCHAR(20) NOT NULL DEFAULT 'standard' CHECK (delivery_method IN ('standard', 'express')),
  delivery_label VARCHAR(120) NOT NULL DEFAULT 'Giao hàng tiêu chuẩn',
  shipping_fee BIGINT NOT NULL DEFAULT 0 CHECK (shipping_fee >= 0),
  payment_type VARCHAR(20) NOT NULL DEFAULT 'cod' CHECK (payment_type IN ('qr', 'cod', 'card', 'bank')),
  payment_method VARCHAR(120) NOT NULL DEFAULT 'Thanh toán trực tiếp (COD)',
  payment_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  payment_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
  order_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (order_status IN ('pending', 'in_transit', 'delivered', 'cancelled')),
  status_note TEXT DEFAULT '',
  tracking_code VARCHAR(60) DEFAULT '',
  subtotal BIGINT NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  total_amount BIGINT NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (order_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders (LOWER(customer_email));

-- =========================================================
-- 7. ORDER ITEMS
-- =========================================================
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  variant_id INTEGER REFERENCES product_variants(id) ON DELETE SET NULL,
  product_name VARCHAR(255) NOT NULL,
  product_slug VARCHAR(200) DEFAULT '',
  category VARCHAR(20) DEFAULT '',
  variant_spec VARCHAR(255) DEFAULT '',
  color_name VARCHAR(100) DEFAULT '',
  variant_label VARCHAR(150) DEFAULT '',
  image_url TEXT DEFAULT '',
  unit_price BIGINT NOT NULL CHECK (unit_price >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total BIGINT NOT NULL CHECK (line_total >= 0)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items (product_id);

-- =========================================================
-- 8. SHIPPER COMMENTS (SHIPPER -> ADMIN NOTES PER ORDER)
-- =========================================================
CREATE TABLE IF NOT EXISTS shipper_comments (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  order_code VARCHAR(30) NOT NULL,
  shipper_name VARCHAR(150) NOT NULL,
  shipper_code VARCHAR(50) DEFAULT '',
  category VARCHAR(30) NOT NULL DEFAULT 'update',
  priority VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'urgent')),
  message TEXT NOT NULL,
  admin_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (admin_status IN ('pending', 'acknowledged')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shipper_comments_order_id ON shipper_comments (order_id);
