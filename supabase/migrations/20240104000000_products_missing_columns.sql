-- ============================================================
-- products — add brand, sku, cost_price columns that the
-- admin product form expects but were missing from the initial
-- schema definition.
-- ============================================================

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS brand      TEXT,
  ADD COLUMN IF NOT EXISTS sku        TEXT,
  ADD COLUMN IF NOT EXISTS cost_price NUMERIC;
