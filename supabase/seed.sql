-- ============================================================
-- VYRA / Bazooka Bagz — Demo Seed Data
-- Uses static images from /public — no storage upload needed.
-- Run with: supabase db seed  OR  psql < supabase/seed.sql
-- ============================================================

-- ============================================================
-- SITE SETTINGS
-- ============================================================
INSERT INTO public.site_settings (key, value) VALUES
  ('site_name',              'Bazooka Bagz'),
  ('site_tagline',           'Carry loud.'),
  ('site_email',             'hello@bazookabagz.com'),
  ('currency',               'BDT'),
  ('currency_symbol',        '৳'),
  ('hero_line1',             'Carry'),
  ('hero_line2',             'loud.'),
  ('hero_description',       'Waxed canvas bags, padded laptop sleeves and solid brass hardware — built in our Dhaka workshop for the streets you actually ride.'),
  ('hero_cta1',              'Shop collection'),
  ('hero_cta1_url',          '/products'),
  ('hero_cta2',              'Our story'),
  ('hero_cta2_url',          '/about'),
  ('hero_bg_word',           'BAZOOKA'),
  ('hero_image',             '/Product Model with 3D Bazooka Bagz.png'),
  ('delivery_charge',        '100'),
  ('free_delivery_threshold','5000')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- ============================================================
-- CATEGORIES  (images from /public folder)
-- ============================================================
INSERT INTO public.categories (id, name, slug, description, image_url, sort_order, is_active)
VALUES
  ('11111111-0001-0000-0000-000000000000',
   'Backpacks',       'backpacks',
   'Roll-top and laptop backpacks in waxed canvas',
   '/demo/metro-roll-top-backpack.webp', 1, TRUE),

  ('11111111-0002-0000-0000-000000000000',
   'Shoulder Bags',   'shoulder-bags',
   'Sling, crossbody and crescent shoulder bags',
   '/demo/crescent-shoulder-bag.webp',  2, TRUE),

  ('11111111-0003-0000-0000-000000000000',
   'Duffel Bags',     'duffel-bags',
   'Rugged canvas duffels for overnight trips',
   '/demo/olive-duffel.webp',           3, TRUE),

  ('11111111-0004-0000-0000-000000000000',
   'Tote Bags',       'tote-bags',
   'Minimalist canvas totes for everyday carry',
   '/demo/canvas-tote.webp',            4, TRUE),

  ('11111111-0005-0000-0000-000000000000',
   'Wallets & Purses','wallets-purses',
   'Zip wallets and coin purses in supple canvas',
   '/demo/pebble-coin-purse.webp',      5, TRUE),

  ('11111111-0006-0000-0000-000000000000',
   'Phone Cases',     'phone-cases',
   'Clear and canvas phone cases for daily protection',
   '/demo/clear-phone-case.webp',       6, TRUE)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PRODUCTS
-- ============================================================
INSERT INTO public.products
  (id, name, slug, short_description, description, base_price, compare_at_price,
   is_active, featured, gender, category_id)
VALUES

  ('22222222-0001-0000-0000-000000000000',
   'Metro Roll-Top Backpack', 'metro-roll-top-backpack',
   'Waxed canvas roll-top with padded 15" laptop sleeve.',
   'Hand-cut from 12oz waxed canvas in our Dhaka studio. Solid brass roller buckles, padded back panel, and a hidden zip pocket. Fits a 15" laptop and a full day of gear. Gets better with every scratch.',
   4800, 5600,
   TRUE, TRUE, 'unisex',
   '11111111-0001-0000-0000-000000000000'),

  ('22222222-0002-0000-0000-000000000000',
   'Olive Duffel Bag', 'olive-duffel-bag',
   'Olive waxed canvas overnight duffel with brass fittings.',
   'Big enough for a weekend, tight enough to carry on. 40L capacity, removable shoulder strap, two exterior slip pockets. Brass D-rings and rivets throughout. Waxable.',
   5200, 6000,
   TRUE, TRUE, 'unisex',
   '11111111-0003-0000-0000-000000000000'),

  ('22222222-0003-0000-0000-000000000000',
   'Field Sling Bag', 'field-sling-bag',
   'Compact sling bag for the essentials.',
   'Slim profile sits flat against your back. Phone pocket, card slip, zip main compartment. Adjustable strap with brass slide. Perfect for rickshaw rides, gallery hops and weekend markets.',
   2200, 2800,
   TRUE, FALSE, 'unisex',
   '11111111-0002-0000-0000-000000000000'),

  ('22222222-0004-0000-0000-000000000000',
   'Minimal Crossbody', 'minimal-crossbody',
   'Beige canvas crossbody — the one bag that goes everywhere.',
   'Soft natural canvas with an adjustable webbing strap. Front zip pocket, interior card slots, main zip compartment. Lightweight and low-profile. Pairs with everything.',
   2600, 3200,
   TRUE, TRUE, 'unisex',
   '11111111-0002-0000-0000-000000000000'),

  ('22222222-0005-0000-0000-000000000000',
   'Canvas Tote Bag', 'canvas-tote-bag',
   'Heavy-duty canvas tote for market days and commutes.',
   'Natural 14oz canvas with stitched base reinforcement. Interior zip pocket. Handles long enough to wear over the shoulder. Gets more character with use.',
   1600, 2000,
   TRUE, FALSE, 'unisex',
   '11111111-0004-0000-0000-000000000000'),

  ('22222222-0006-0000-0000-000000000000',
   'Crescent Shoulder Bag', 'crescent-shoulder-bag',
   'Ivory canvas crescent bag — effortless and elegant.',
   'Half-moon silhouette in undyed ivory canvas. Single zip top closure, interior card pocket. Adjustable strap with brass hardware. Designed in Dhaka for Dhaka summers.',
   2800, 3400,
   TRUE, TRUE, 'women',
   '11111111-0002-0000-0000-000000000000'),

  ('22222222-0007-0000-0000-000000000000',
   'Canvas Zip Wallet', 'canvas-zip-wallet',
   'Slim zip wallet in beige canvas with card slots.',
   'Eight card slots, two bill compartments, inner zip coin pocket. Waxed canvas body with vegetable-tanned trim. Fits every pocket.',
   900, 1200,
   TRUE, FALSE, 'unisex',
   '11111111-0005-0000-0000-000000000000'),

  ('22222222-0008-0000-0000-000000000000',
   'Pebble Coin Purse', 'pebble-coin-purse',
   'Rounded coin purse in premium canvas.',
   'Small enough to clip onto a keyring. Main zip compartment holds coins, cards and a folded bill. Available in natural beige. Great as a gift.',
   550, 700,
   TRUE, FALSE, 'unisex',
   '11111111-0005-0000-0000-000000000000'),

  ('22222222-0009-0000-0000-000000000000',
   'Clear Phone Case', 'clear-phone-case',
   'Transparent hard-shell case with brass corners.',
   'Crystal-clear polycarbonate body with hand-fitted brass corner guards. Protects without hiding your phone. Available for major models — specify on order.',
   650, 850,
   TRUE, FALSE, 'unisex',
   '11111111-0006-0000-0000-000000000000')

ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PRODUCT VARIANTS (one default variant per product)
-- ============================================================
INSERT INTO public.product_variants
  (id, product_id, sku, price, stock_quantity, color_name, color_hex, size_name)
VALUES
  ('33333333-0001-0000-0000-000000000000',
   '22222222-0001-0000-0000-000000000000',
   'BBZ-MRT-BLK-OS', NULL, 24, 'Black', '#1A1A1A', 'One Size'),

  ('33333333-0002-0000-0000-000000000000',
   '22222222-0002-0000-0000-000000000000',
   'BBZ-DUF-OLV-OS', NULL, 18, 'Olive', '#6B7645', 'One Size'),

  ('33333333-0003-0000-0000-000000000000',
   '22222222-0003-0000-0000-000000000000',
   'BBZ-FLD-TAN-OS', NULL, 32, 'Tan', '#C8A87A', 'One Size'),

  ('33333333-0004-0000-0000-000000000000',
   '22222222-0004-0000-0000-000000000000',
   'BBZ-XBD-BEG-OS', NULL, 28, 'Beige', '#D4C5A9', 'One Size'),

  ('33333333-0005-0000-0000-000000000000',
   '22222222-0005-0000-0000-000000000000',
   'BBZ-TOT-NAT-OS', NULL, 45, 'Natural', '#E8DCC8', 'One Size'),

  ('33333333-0006-0000-0000-000000000000',
   '22222222-0006-0000-0000-000000000000',
   'BBZ-CRS-IVR-OS', NULL, 20, 'Ivory', '#FAF7F0', 'One Size'),

  ('33333333-0007-0000-0000-000000000000',
   '22222222-0007-0000-0000-000000000000',
   'BBZ-WLT-BEG-OS', NULL, 50, 'Beige', '#D4C5A9', 'One Size'),

  ('33333333-0008-0000-0000-000000000000',
   '22222222-0008-0000-0000-000000000000',
   'BBZ-CON-NAT-OS', NULL, 60, 'Natural', '#E8DCC8', 'One Size'),

  ('33333333-0009-0000-0000-000000000000',
   '22222222-0009-0000-0000-000000000000',
   'BBZ-PHN-CLR-OS', NULL, 35, 'Clear', '#F0F0F0', 'One Size')

ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PRODUCT IMAGES  (using /demo/*.webp — served from Next.js /public)
-- ============================================================
INSERT INTO public.product_images
  (product_id, image_url, alt_text, is_primary, sort_order)
VALUES
  ('22222222-0001-0000-0000-000000000000',
   '/demo/metro-roll-top-backpack.webp',
   'Metro Roll-Top Backpack in black waxed canvas', TRUE, 0),

  ('22222222-0002-0000-0000-000000000000',
   '/demo/olive-duffel.webp',
   'Olive Duffel Bag in waxed canvas', TRUE, 0),

  ('22222222-0003-0000-0000-000000000000',
   '/demo/field-sling.webp',
   'Field Sling Bag in tan canvas', TRUE, 0),

  ('22222222-0004-0000-0000-000000000000',
   '/demo/minimal-crossbody.webp',
   'Minimal Crossbody in beige canvas', TRUE, 0),

  ('22222222-0005-0000-0000-000000000000',
   '/demo/canvas-tote.webp',
   'Canvas Tote Bag in natural canvas', TRUE, 0),

  ('22222222-0006-0000-0000-000000000000',
   '/demo/crescent-shoulder-bag.webp',
   'Crescent Shoulder Bag in ivory canvas', TRUE, 0),

  ('22222222-0007-0000-0000-000000000000',
   '/demo/canvas-zip-wallet.webp',
   'Canvas Zip Wallet in beige', TRUE, 0),

  ('22222222-0008-0000-0000-000000000000',
   '/demo/pebble-coin-purse.webp',
   'Pebble Coin Purse in natural canvas', TRUE, 0),

  ('22222222-0009-0000-0000-000000000000',
   '/demo/clear-phone-case.webp',
   'Clear Phone Case with brass corners', TRUE, 0)

ON CONFLICT DO NOTHING;

-- ============================================================
-- LAUNCH COUPON
-- ============================================================
INSERT INTO public.coupons
  (code, description, type, value, minimum_order_amount, usage_limit, is_active)
VALUES
  ('LAUNCH10', 'Launch promo — 10% off any order', 'percentage', 10, 1000, 500, TRUE)
ON CONFLICT (code) DO NOTHING;
