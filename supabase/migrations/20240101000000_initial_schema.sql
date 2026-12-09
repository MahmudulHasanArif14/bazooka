-- ============================================================
-- Bazooka Bagz — Complete Database Schema
-- Matches actual Supabase DB as of 2026-12-08
-- ============================================================

-- ============================================================
-- EXTENSIONS
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- HELPER: auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- HELPER: is_admin()
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public;

-- ============================================================
-- TABLE: profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID NOT NULL,
  full_name   TEXT,
  email       TEXT,
  phone       TEXT,
  role        TEXT NOT NULL DEFAULT 'customer'
              CHECK (role IN ('customer', 'admin', 'staff')),
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: site_settings
-- ============================================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  id          UUID NOT NULL DEFAULT gen_random_uuid(),
  key         TEXT NOT NULL UNIQUE,
  value       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  type        TEXT NOT NULL DEFAULT 'string',
  category    TEXT NOT NULL DEFAULT 'general',
  description TEXT,
  CONSTRAINT site_settings_pkey PRIMARY KEY (id)
);

DROP TRIGGER IF EXISTS site_settings_updated_at ON public.site_settings;
CREATE TRIGGER site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: categories
-- ============================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id          UUID NOT NULL DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url   TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT categories_pkey PRIMARY KEY (id)
);

DROP TRIGGER IF EXISTS categories_updated_at ON public.categories;
CREATE TRIGGER categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: products
-- ============================================================
CREATE TABLE IF NOT EXISTS public.products (
  id                UUID NOT NULL DEFAULT gen_random_uuid(),
  name              TEXT NOT NULL,
  slug              TEXT NOT NULL UNIQUE,
  description       TEXT,
  short_description TEXT,
  base_price        NUMERIC NOT NULL,
  compare_at_price  NUMERIC,
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  featured          BOOLEAN NOT NULL DEFAULT FALSE,
  gender            TEXT CHECK (gender IN ('men', 'women', 'unisex')),
  category_id       UUID,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT products_pkey PRIMARY KEY (id),
  CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active   ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_featured    ON public.products(featured);
CREATE INDEX IF NOT EXISTS idx_products_slug        ON public.products(slug);

DROP TRIGGER IF EXISTS products_updated_at ON public.products;
CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: product_variants
-- ============================================================
CREATE TABLE IF NOT EXISTS public.product_variants (
  id                  UUID NOT NULL DEFAULT gen_random_uuid(),
  product_id          UUID NOT NULL,
  sku                 TEXT UNIQUE,
  price               NUMERIC,
  stock_quantity      INTEGER NOT NULL DEFAULT 0,
  color_name          TEXT,
  color_hex           TEXT,
  size_name           TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  CONSTRAINT product_variants_pkey PRIMARY KEY (id),
  CONSTRAINT product_variants_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON public.product_variants(product_id);

DROP TRIGGER IF EXISTS product_variants_updated_at ON public.product_variants;
CREATE TRIGGER product_variants_updated_at
  BEFORE UPDATE ON public.product_variants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: product_images
-- ============================================================
CREATE TABLE IF NOT EXISTS public.product_images (
  id         UUID NOT NULL DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL,
  image_url  TEXT NOT NULL,
  alt_text   TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  color_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT product_images_pkey PRIMARY KEY (id),
  CONSTRAINT product_images_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON public.product_images(product_id);

-- ============================================================
-- TABLE: coupons
-- ============================================================
CREATE TABLE IF NOT EXISTS public.coupons (
  id                   UUID NOT NULL DEFAULT gen_random_uuid(),
  code                 TEXT NOT NULL UNIQUE,
  description          TEXT,
  type                 TEXT NOT NULL CHECK (type IN ('percentage', 'fixed')),
  value                NUMERIC NOT NULL,
  minimum_order_amount NUMERIC NOT NULL DEFAULT 0,
  maximum_discount     NUMERIC,
  usage_limit          INTEGER,
  used_count           INTEGER NOT NULL DEFAULT 0,
  starts_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at           TIMESTAMPTZ,
  is_active            BOOLEAN NOT NULL DEFAULT TRUE,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT coupons_pkey PRIMARY KEY (id)
);

DROP TRIGGER IF EXISTS coupons_updated_at ON public.coupons;
CREATE TRIGGER coupons_updated_at
  BEFORE UPDATE ON public.coupons
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: orders
-- ============================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id           UUID NOT NULL DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  user_id      UUID,
  guest_email  TEXT,
  guest_phone  TEXT,
  status       TEXT NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending','confirmed','processing','packed',
                                  'dispatched','delivered','cancelled','returned')),
  subtotal     NUMERIC NOT NULL,
  delivery_fee NUMERIC NOT NULL DEFAULT 0,
  discount     NUMERIC NOT NULL DEFAULT 0,
  total        NUMERIC NOT NULL,
  notes        TEXT,
  coupon_id    UUID,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT orders_pkey PRIMARY KEY (id),
  CONSTRAINT orders_user_id_fkey  FOREIGN KEY (user_id)   REFERENCES auth.users(id)      ON DELETE SET NULL,
  CONSTRAINT orders_coupon_id_fkey FOREIGN KEY (coupon_id) REFERENCES public.coupons(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id      ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status       ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON public.orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_created_at   ON public.orders(created_at DESC);

DROP TRIGGER IF EXISTS orders_updated_at ON public.orders;
CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: order_items
-- ============================================================
CREATE TABLE IF NOT EXISTS public.order_items (
  id           UUID NOT NULL DEFAULT gen_random_uuid(),
  order_id     UUID NOT NULL,
  product_id   UUID,
  variant_id   UUID,
  product_name TEXT NOT NULL,
  variant_name TEXT,
  sku          TEXT,
  unit_price   NUMERIC NOT NULL,
  quantity     INTEGER NOT NULL,
  line_total   NUMERIC NOT NULL,
  CONSTRAINT order_items_pkey      PRIMARY KEY (id),
  CONSTRAINT order_items_order_id_fkey   FOREIGN KEY (order_id)   REFERENCES public.orders(id)           ON DELETE CASCADE,
  CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id)         ON DELETE SET NULL,
  CONSTRAINT order_items_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variants(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);

-- ============================================================
-- TABLE: order_addresses
-- ============================================================
CREATE TABLE IF NOT EXISTS public.order_addresses (
  id               UUID NOT NULL DEFAULT gen_random_uuid(),
  order_id         UUID NOT NULL UNIQUE,
  full_name        TEXT NOT NULL,
  phone            TEXT NOT NULL,
  email            TEXT,
  address_line1    TEXT NOT NULL,
  city             TEXT NOT NULL,
  postal_code      TEXT,
  delivery_notes   TEXT,
  delivery_ward    INTEGER,
  delivery_mahalla TEXT,
  CONSTRAINT order_addresses_pkey     PRIMARY KEY (id),
  CONSTRAINT order_addresses_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: wishlists
-- ============================================================
CREATE TABLE IF NOT EXISTS public.wishlists (
  id         UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT wishlists_pkey PRIMARY KEY (id),
  CONSTRAINT wishlists_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: wishlist_items
-- ============================================================
CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id          UUID NOT NULL DEFAULT gen_random_uuid(),
  wishlist_id UUID NOT NULL,
  product_id  UUID NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT wishlist_items_pkey            PRIMARY KEY (id),
  CONSTRAINT wishlist_items_wishlist_id_fkey FOREIGN KEY (wishlist_id) REFERENCES public.wishlists(id)  ON DELETE CASCADE,
  CONSTRAINT wishlist_items_product_id_fkey  FOREIGN KEY (product_id)  REFERENCES public.products(id)   ON DELETE CASCADE,
  UNIQUE(wishlist_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_wishlist_items_wishlist_id ON public.wishlist_items(wishlist_id);

-- ============================================================
-- TABLE: reviews
-- ============================================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id                   UUID NOT NULL DEFAULT gen_random_uuid(),
  product_id           UUID NOT NULL,
  user_id              UUID NOT NULL,
  rating               INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title                TEXT,
  comment              TEXT NOT NULL,
  is_approved          BOOLEAN NOT NULL DEFAULT FALSE,
  is_verified_purchase BOOLEAN NOT NULL DEFAULT FALSE,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  order_id             UUID,
  CONSTRAINT reviews_pkey            PRIMARY KEY (id),
  CONSTRAINT reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE,
  CONSTRAINT reviews_user_id_fkey    FOREIGN KEY (user_id)    REFERENCES auth.users(id)       ON DELETE CASCADE,
  CONSTRAINT reviews_order_id_fkey   FOREIGN KEY (order_id)   REFERENCES public.orders(id)   ON DELETE SET NULL,
  UNIQUE(product_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id    ON public.reviews(user_id);

DROP TRIGGER IF EXISTS reviews_updated_at ON public.reviews;
CREATE TRIGGER reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: review_images
-- ============================================================
CREATE TABLE IF NOT EXISTS public.review_images (
  id         UUID NOT NULL DEFAULT gen_random_uuid(),
  review_id  UUID NOT NULL,
  image_url  TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT review_images_pkey           PRIMARY KEY (id),
  CONSTRAINT review_images_review_id_fkey FOREIGN KEY (review_id) REFERENCES public.reviews(id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: review_replies
-- ============================================================
CREATE TABLE IF NOT EXISTS public.review_replies (
  id             UUID NOT NULL DEFAULT gen_random_uuid(),
  review_id      UUID NOT NULL,
  user_id        UUID NOT NULL,
  reply          TEXT NOT NULL,
  is_admin_reply BOOLEAN NOT NULL DEFAULT FALSE,
  is_visible     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT review_replies_pkey           PRIMARY KEY (id),
  CONSTRAINT review_replies_review_id_fkey FOREIGN KEY (review_id) REFERENCES public.reviews(id)  ON DELETE CASCADE,
  CONSTRAINT review_replies_user_id_fkey   FOREIGN KEY (user_id)   REFERENCES auth.users(id)       ON DELETE CASCADE
);

DROP TRIGGER IF EXISTS review_replies_updated_at ON public.review_replies;
CREATE TRIGGER review_replies_updated_at
  BEFORE UPDATE ON public.review_replies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- TABLE: newsletter_subscribers
-- ============================================================
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id         UUID NOT NULL DEFAULT gen_random_uuid(),
  email      TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT newsletter_subscribers_pkey PRIMARY KEY (id)
);

-- ============================================================
-- TABLE: analytics_events
-- ============================================================
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id         UUID NOT NULL DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  session_id TEXT,
  page_url   TEXT,
  metadata   JSONB NOT NULL DEFAULT '{}',
  user_agent TEXT,
  referrer   TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT analytics_events_pkey PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON public.analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_name       ON public.analytics_events(event_name);

-- ============================================================
-- TABLE: inventory_movements
-- ============================================================
CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id           UUID NOT NULL DEFAULT gen_random_uuid(),
  variant_id   UUID NOT NULL,
  type         TEXT NOT NULL CHECK (type IN ('purchase','adjustment','damage','sale','return')),
  quantity     INTEGER NOT NULL,
  stock_before INTEGER NOT NULL,
  stock_after  INTEGER NOT NULL,
  reason       TEXT,
  created_by   UUID,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT inventory_movements_pkey           PRIMARY KEY (id),
  CONSTRAINT inventory_movements_variant_id_fkey  FOREIGN KEY (variant_id)  REFERENCES public.product_variants(id) ON DELETE CASCADE,
  CONSTRAINT inventory_movements_created_by_fkey  FOREIGN KEY (created_by)  REFERENCES auth.users(id)              ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_inventory_movements_variant_id ON public.inventory_movements(variant_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_addresses       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_images         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_replies        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements   ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS POLICIES: profiles
-- ============================================================
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_admin" ON public.profiles;
CREATE POLICY "profiles_delete_admin" ON public.profiles
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: site_settings
-- ============================================================
DROP POLICY IF EXISTS "settings_read_all" ON public.site_settings;
CREATE POLICY "settings_read_all" ON public.site_settings
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "settings_write_admin" ON public.site_settings;
CREATE POLICY "settings_write_admin" ON public.site_settings
  FOR ALL USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: categories
-- ============================================================
DROP POLICY IF EXISTS "categories_read_active_or_admin" ON public.categories;
CREATE POLICY "categories_read_active_or_admin" ON public.categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "categories_write_admin" ON public.categories;
CREATE POLICY "categories_write_admin" ON public.categories
  FOR ALL USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: products
-- ============================================================
DROP POLICY IF EXISTS "products_read_active_or_admin" ON public.products;
CREATE POLICY "products_read_active_or_admin" ON public.products
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "products_write_admin" ON public.products;
CREATE POLICY "products_write_admin" ON public.products
  FOR ALL USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: product_variants
-- ============================================================
DROP POLICY IF EXISTS "variants_read" ON public.product_variants;
CREATE POLICY "variants_read" ON public.product_variants
  FOR SELECT USING (
    public.is_admin() OR
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "variants_write_admin" ON public.product_variants;
CREATE POLICY "variants_write_admin" ON public.product_variants
  FOR ALL USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: product_images
-- ============================================================
DROP POLICY IF EXISTS "product_images_read_all" ON public.product_images;
CREATE POLICY "product_images_read_all" ON public.product_images
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "product_images_write_admin" ON public.product_images;
CREATE POLICY "product_images_write_admin" ON public.product_images
  FOR ALL USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: coupons
-- ============================================================
DROP POLICY IF EXISTS "coupons_read_active_or_admin" ON public.coupons;
CREATE POLICY "coupons_read_active_or_admin" ON public.coupons
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "coupons_write_admin" ON public.coupons;
CREATE POLICY "coupons_write_admin" ON public.coupons
  FOR ALL USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: orders
-- ============================================================
DROP POLICY IF EXISTS "orders_read_own_or_admin" ON public.orders;
CREATE POLICY "orders_read_own_or_admin" ON public.orders
  FOR SELECT USING (
    (auth.uid() IS NOT NULL AND auth.uid() = user_id) OR public.is_admin()
  );

DROP POLICY IF EXISTS "orders_insert_anyone" ON public.orders;
CREATE POLICY "orders_insert_anyone" ON public.orders
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "orders_update_own_or_admin" ON public.orders;
CREATE POLICY "orders_update_own_or_admin" ON public.orders
  FOR UPDATE USING (
    (auth.uid() IS NOT NULL AND auth.uid() = user_id
      AND status IN ('pending', 'confirmed'))
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "orders_delete_admin" ON public.orders;
CREATE POLICY "orders_delete_admin" ON public.orders
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: order_items
-- ============================================================
DROP POLICY IF EXISTS "order_items_read_own_or_admin" ON public.order_items;
CREATE POLICY "order_items_read_own_or_admin" ON public.order_items
  FOR SELECT USING (
    public.is_admin() OR
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND auth.uid() IS NOT NULL AND auth.uid() = o.user_id
    )
  );

DROP POLICY IF EXISTS "order_items_insert_rpc" ON public.order_items;
CREATE POLICY "order_items_insert_rpc" ON public.order_items
  FOR INSERT WITH CHECK (TRUE);

-- ============================================================
-- RLS POLICIES: order_addresses
-- ============================================================
DROP POLICY IF EXISTS "order_addresses_read_own_or_admin" ON public.order_addresses;
CREATE POLICY "order_addresses_read_own_or_admin" ON public.order_addresses
  FOR SELECT USING (
    public.is_admin() OR
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND auth.uid() IS NOT NULL AND auth.uid() = o.user_id
    )
  );

DROP POLICY IF EXISTS "order_addresses_insert_rpc" ON public.order_addresses;
CREATE POLICY "order_addresses_insert_rpc" ON public.order_addresses
  FOR INSERT WITH CHECK (TRUE);

-- ============================================================
-- RLS POLICIES: wishlists
-- ============================================================
DROP POLICY IF EXISTS "wishlists_read_own_or_admin" ON public.wishlists;
CREATE POLICY "wishlists_read_own_or_admin" ON public.wishlists
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "wishlists_insert_own" ON public.wishlists;
CREATE POLICY "wishlists_insert_own" ON public.wishlists
  FOR INSERT WITH CHECK (auth.uid() = user_id AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "wishlists_delete_own_or_admin" ON public.wishlists;
CREATE POLICY "wishlists_delete_own_or_admin" ON public.wishlists
  FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- ============================================================
-- RLS POLICIES: wishlist_items
-- ============================================================
DROP POLICY IF EXISTS "wishlist_items_read_own_or_admin" ON public.wishlist_items;
CREATE POLICY "wishlist_items_read_own_or_admin" ON public.wishlist_items
  FOR SELECT USING (
    public.is_admin() OR
    EXISTS (
      SELECT 1 FROM public.wishlists w
      WHERE w.id = wishlist_id AND auth.uid() = w.user_id
    )
  );

DROP POLICY IF EXISTS "wishlist_items_insert_own" ON public.wishlist_items;
CREATE POLICY "wishlist_items_insert_own" ON public.wishlist_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.wishlists w
      WHERE w.id = wishlist_id AND auth.uid() = w.user_id
    )
  );

DROP POLICY IF EXISTS "wishlist_items_delete_own_or_admin" ON public.wishlist_items;
CREATE POLICY "wishlist_items_delete_own_or_admin" ON public.wishlist_items
  FOR DELETE USING (
    public.is_admin() OR
    EXISTS (
      SELECT 1 FROM public.wishlists w
      WHERE w.id = wishlist_id AND auth.uid() = w.user_id
    )
  );

-- ============================================================
-- RLS POLICIES: reviews
-- ============================================================
DROP POLICY IF EXISTS "reviews_read_approved_or_own_or_admin" ON public.reviews;
CREATE POLICY "reviews_read_approved_or_own_or_admin" ON public.reviews
  FOR SELECT USING (
    is_approved = TRUE OR auth.uid() = user_id OR public.is_admin()
  );

DROP POLICY IF EXISTS "reviews_insert_authenticated" ON public.reviews;
CREATE POLICY "reviews_insert_authenticated" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "reviews_update_own_or_admin" ON public.reviews;
CREATE POLICY "reviews_update_own_or_admin" ON public.reviews
  FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "reviews_delete_own_or_admin" ON public.reviews;
CREATE POLICY "reviews_delete_own_or_admin" ON public.reviews
  FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- ============================================================
-- RLS POLICIES: review_images
-- ============================================================
DROP POLICY IF EXISTS "review_images_read_all" ON public.review_images;
CREATE POLICY "review_images_read_all" ON public.review_images
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "review_images_insert_own" ON public.review_images;
CREATE POLICY "review_images_insert_own" ON public.review_images
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM public.reviews r
      WHERE r.id = review_id AND r.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "review_images_delete_own_or_admin" ON public.review_images;
CREATE POLICY "review_images_delete_own_or_admin" ON public.review_images
  FOR DELETE USING (
    public.is_admin() OR
    EXISTS (
      SELECT 1 FROM public.reviews r
      WHERE r.id = review_id AND r.user_id = auth.uid()
    )
  );

-- ============================================================
-- RLS POLICIES: review_replies
-- ============================================================
DROP POLICY IF EXISTS "review_replies_read_visible_or_admin" ON public.review_replies;
CREATE POLICY "review_replies_read_visible_or_admin" ON public.review_replies
  FOR SELECT USING (is_visible = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "review_replies_all_admin" ON public.review_replies;
CREATE POLICY "review_replies_all_admin" ON public.review_replies
  FOR ALL USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: newsletter_subscribers
-- ============================================================
DROP POLICY IF EXISTS "newsletter_insert_anyone" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_insert_anyone" ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "newsletter_read_admin" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_read_admin" ON public.newsletter_subscribers
  FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "newsletter_all_admin" ON public.newsletter_subscribers;
CREATE POLICY "newsletter_all_admin" ON public.newsletter_subscribers
  FOR ALL USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: analytics_events
-- ============================================================
DROP POLICY IF EXISTS "analytics_insert_anyone" ON public.analytics_events;
CREATE POLICY "analytics_insert_anyone" ON public.analytics_events
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "analytics_read_admin" ON public.analytics_events;
CREATE POLICY "analytics_read_admin" ON public.analytics_events
  FOR SELECT USING (public.is_admin());

-- ============================================================
-- RLS POLICIES: inventory_movements
-- ============================================================
DROP POLICY IF EXISTS "inventory_all_admin" ON public.inventory_movements;
CREATE POLICY "inventory_all_admin" ON public.inventory_movements
  FOR ALL USING (public.is_admin());

-- ============================================================
-- STORAGE: buckets
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('product-images', 'product-images', TRUE,  5242880,
   ARRAY['image/jpeg','image/png','image/webp','image/avif','image/gif']),
  ('avatars',        'avatars',        TRUE,  2097152,
   ARRAY['image/jpeg','image/png','image/webp']),
  ('review-images',  'review-images',  TRUE,  5242880,
   ARRAY['image/jpeg','image/png','image/webp','image/avif'])
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: product-images
DROP POLICY IF EXISTS "product_images_public_read" ON storage.objects;
CREATE POLICY "product_images_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "product_images_admin_insert" ON storage.objects;
CREATE POLICY "product_images_admin_insert" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'product-images' AND auth.uid() IS NOT NULL AND public.is_admin()
  );

DROP POLICY IF EXISTS "product_images_admin_update" ON storage.objects;
CREATE POLICY "product_images_admin_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "product_images_admin_delete" ON storage.objects;
CREATE POLICY "product_images_admin_delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images' AND public.is_admin());

-- Storage RLS: avatars
DROP POLICY IF EXISTS "avatars_public_read" ON storage.objects;
CREATE POLICY "avatars_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_user_insert" ON storage.objects;
CREATE POLICY "avatars_user_insert" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars' AND auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::TEXT
  );

DROP POLICY IF EXISTS "avatars_user_update" ON storage.objects;
CREATE POLICY "avatars_user_update" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars' AND auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::TEXT
  );

DROP POLICY IF EXISTS "avatars_user_delete" ON storage.objects;
CREATE POLICY "avatars_user_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars' AND auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Storage RLS: review-images
DROP POLICY IF EXISTS "review_images_public_read" ON storage.objects;
CREATE POLICY "review_images_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'review-images');

DROP POLICY IF EXISTS "review_images_user_insert" ON storage.objects;
CREATE POLICY "review_images_user_insert" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'review-images' AND auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::TEXT
  );

DROP POLICY IF EXISTS "review_images_user_delete" ON storage.objects;
CREATE POLICY "review_images_user_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'review-images' AND auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- ============================================================
-- RPC: create_order_transaction
-- ============================================================
CREATE OR REPLACE FUNCTION public.create_order_transaction(
  p_order_data   JSONB,
  p_order_items  JSONB,
  p_address_data JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id     UUID;
  v_order_number TEXT;
  v_item         JSONB;
  v_variant_id   UUID;
  v_stock_before INTEGER;
  v_qty          INTEGER;
BEGIN
  INSERT INTO public.orders (
    order_number, user_id, guest_email, guest_phone,
    subtotal, delivery_fee, discount, total, notes
  )
  VALUES (
    p_order_data->>'order_number',
    NULLIF(p_order_data->>'user_id', '')::UUID,
    p_order_data->>'guest_email',
    p_order_data->>'guest_phone',
    (p_order_data->>'subtotal')::NUMERIC,
    (p_order_data->>'delivery_fee')::NUMERIC,
    COALESCE((p_order_data->>'discount')::NUMERIC, 0),
    (p_order_data->>'total')::NUMERIC,
    NULLIF(p_order_data->>'notes', '')
  )
  RETURNING id, order_number INTO v_order_id, v_order_number;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_order_items)
  LOOP
    v_variant_id := (v_item->>'variant_id')::UUID;
    v_qty        := (v_item->>'quantity')::INTEGER;

    SELECT stock_quantity INTO v_stock_before
    FROM public.product_variants
    WHERE id = v_variant_id
    FOR UPDATE;

    IF v_stock_before IS NULL THEN
      RAISE EXCEPTION 'Variant % not found', v_variant_id;
    END IF;

    IF v_stock_before < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for variant %. Available: %, Requested: %',
        v_variant_id, v_stock_before, v_qty;
    END IF;

    UPDATE public.product_variants
    SET stock_quantity = stock_quantity - v_qty
    WHERE id = v_variant_id;

    INSERT INTO public.inventory_movements (
      variant_id, type, quantity, stock_before, stock_after, reason
    ) VALUES (
      v_variant_id, 'sale', -v_qty,
      v_stock_before,
      v_stock_before - v_qty,
      'Order ' || v_order_number
    );

    INSERT INTO public.order_items (
      order_id, product_id, variant_id, product_name, variant_name,
      sku, unit_price, quantity, line_total
    ) VALUES (
      v_order_id,
      NULLIF(v_item->>'product_id', '')::UUID,
      v_variant_id,
      v_item->>'product_name',
      NULLIF(v_item->>'variant_name', ''),
      NULLIF(v_item->>'sku', ''),
      (v_item->>'unit_price')::NUMERIC,
      v_qty,
      (v_item->>'line_total')::NUMERIC
    );
  END LOOP;

  INSERT INTO public.order_addresses (
    order_id, full_name, phone, email,
    address_line1, city, postal_code,
    delivery_notes, delivery_ward, delivery_mahalla
  ) VALUES (
    v_order_id,
    p_address_data->>'full_name',
    p_address_data->>'phone',
    NULLIF(p_address_data->>'email', ''),
    p_address_data->>'address_line1',
    p_address_data->>'city',
    NULLIF(p_address_data->>'postal_code', ''),
    NULLIF(p_address_data->>'delivery_notes', ''),
    NULLIF(p_address_data->>'delivery_ward', '')::INTEGER,
    NULLIF(p_address_data->>'delivery_mahalla', '')
  );

  RETURN jsonb_build_object(
    'order_id',     v_order_id,
    'order_number', v_order_number
  );
END;
$$;

-- ============================================================
-- RPC: increment_coupon_usage
-- ============================================================
CREATE OR REPLACE FUNCTION public.increment_coupon_usage(coupon_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.coupons
  SET used_count = used_count + 1,
      updated_at = NOW()
  WHERE id = coupon_id;
END;
$$;

-- ============================================================
-- RPC: get_order_by_number
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_order_by_number(p_order_number TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order  public.orders%ROWTYPE;
  v_items  JSONB;
  v_addr   JSONB;
BEGIN
  SELECT * INTO v_order
  FROM public.orders
  WHERE order_number = UPPER(TRIM(p_order_number));

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT jsonb_agg(
    jsonb_build_object(
      'product_name', oi.product_name,
      'variant_name', oi.variant_name,
      'quantity',     oi.quantity,
      'unit_price',   oi.unit_price,
      'line_total',   oi.line_total
    ) ORDER BY oi.id
  ) INTO v_items
  FROM public.order_items oi
  WHERE oi.order_id = v_order.id;

  SELECT jsonb_build_object(
    'full_name',     oa.full_name,
    'phone',         oa.phone,
    'address_line1', oa.address_line1,
    'city',          oa.city,
    'postal_code',   oa.postal_code
  ) INTO v_addr
  FROM public.order_addresses oa
  WHERE oa.order_id = v_order.id;

  RETURN jsonb_build_object(
    'id',           v_order.id,
    'order_number', v_order.order_number,
    'status',       v_order.status,
    'subtotal',     v_order.subtotal,
    'delivery_fee', v_order.delivery_fee,
    'discount',     v_order.discount,
    'total',        v_order.total,
    'created_at',   v_order.created_at,
    'items',        COALESCE(v_items, '[]'::JSONB),
    'address',      COALESCE(v_addr,  '{}'::JSONB)
  );
END;
$$;

-- ============================================================
-- RPC: increment_stock
-- ============================================================
CREATE OR REPLACE FUNCTION public.increment_stock(variant_id UUID, quantity INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.product_variants
  SET stock_quantity = stock_quantity + quantity
  WHERE id = variant_id;
END;
$$;

-- ============================================================
-- RPC: decrement_stock
-- ============================================================
CREATE OR REPLACE FUNCTION public.decrement_stock(variant_id UUID, quantity INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE product_variants
  SET stock_quantity = stock_quantity - quantity
  WHERE id = variant_id AND stock_quantity >= quantity;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient stock for variant %', variant_id;
  END IF;
END;
$$;

-- ============================================================
-- Trigger: check_review_spam
-- ============================================================
CREATE OR REPLACE FUNCTION public.check_review_spam()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  recent_count INTEGER;
  banned_words TEXT[] := ARRAY['viagra', 'casino', 'free money', 'click here'];
  word TEXT;
BEGIN
  SELECT COUNT(*) INTO recent_count
  FROM reviews
  WHERE user_id = NEW.user_id
    AND created_at > now() - interval '1 hour';

  IF recent_count >= 5 THEN
    NEW.is_approved := false;
  END IF;

  FOREACH word IN ARRAY banned_words
  LOOP
    IF LOWER(NEW.comment) LIKE '%' || word || '%' THEN
      NEW.is_approved := false;
      EXIT;
    END IF;
  END LOOP;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS reviews_spam_check ON public.reviews;
CREATE TRIGGER reviews_spam_check
  BEFORE INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.check_review_spam();

-- ============================================================
-- Trigger: set_review_verified_purchase
-- ============================================================
CREATE OR REPLACE FUNCTION public.set_review_verified_purchase()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    WHERE o.user_id = NEW.user_id
      AND oi.product_id = NEW.product_id
      AND o.status NOT IN ('cancelled', 'returned')
  ) INTO NEW.is_verified_purchase;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS reviews_set_verified ON public.reviews;
CREATE TRIGGER reviews_set_verified
  BEFORE INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_review_verified_purchase();

-- ============================================================
-- DEFAULT SITE SETTINGS
-- ============================================================
INSERT INTO public.site_settings (key, value, type, category, description) VALUES
  ('store_name',                   'Bazooka Bagz',                                                              'string',  'general',  'Store name shown in header/footer'),
  ('store_email',                  'info@bazookabagz.com',                                                      'string',  'general',  'Contact email'),
  ('store_phone',                  '+8801356101032',                                                            'string',  'general',  'Contact phone'),
  ('store_address',                'Sylhet, Bangladesh',                                                        'string',  'general',  'Physical address'),
  ('store_logo_url',               '',                                                                          'image',   'general',  'Logo image URL (leave empty to use text logo)'),
  ('currency',                     'TK - ',                                                                     'string',  'general',  'Currency symbol'),
  ('footer_text',                  'Premium bags and accessories for the modern lifestyle.',                    'string',  'general',  'Short footer tagline'),
  ('announcement_enabled',         'true',                                                                      'boolean', 'general',  'Show the top announcement bar'),
  ('announcement_text',            'ELEVATE YOUR EVERYDAY',                                                     'string',  'general',  'Text shown in announcement bar'),
  ('announcement_bg_color',        '#000000',                                                                   'string',  'general',  'Announcement bar background'),
  ('announcement_text_color',      '#ffffff',                                                                   'string',  'general',  'Announcement bar text color'),
  ('sylhet_free_delivery_enabled', 'true',                                                                      'string',  'general',  NULL),
  ('seo_title',                    'Bazooka Bagz | Premium Bags, Accessories & Everyday Essentials',           'string',  'seo',      'Default page title'),
  ('seo_description',              'Discover a curated collection of premium bags, accessories and everyday essentials at Bazooka Bagz. Combining quality, style and affordability for the modern lifestyle.', 'string', 'seo', 'Default meta description'),
  ('delivery_charge',              '100',                                                                       'number',  'shipping', 'Default delivery charge'),
  ('free_delivery_threshold',      '5000',                                                                      'number',  'shipping', 'Order amount above which delivery is free'),
  ('delivery_time',                '3-5 business days',                                                         'string',  'shipping', 'Estimated delivery time'),
  ('return_policy_days',           '7',                                                                         'number',  'shipping', 'Return window in days'),
  ('facebook_url',                 '',                                                                          'string',  'social',   'Facebook page URL'),
  ('instagram_url',                '',                                                                          'string',  'social',   'Instagram profile URL'),
  ('tiktok_url',                   '',                                                                          'string',  'social',   'TikTok profile URL'),
  ('whatsapp_number',              '',                                                                          'string',  'social',   'WhatsApp contact number'),
  ('youtube_url',                  '',                                                                          'string',  'social',   'YouTube channel URL')
ON CONFLICT (key) DO NOTHING;
