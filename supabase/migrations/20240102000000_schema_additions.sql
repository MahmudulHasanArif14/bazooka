-- ============================================================
-- Schema additions — columns and functions added after initial
-- migration. All statements are idempotent.
-- ============================================================

-- ============================================================
-- site_settings — add type / category / description columns
-- ============================================================
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS type        TEXT NOT NULL DEFAULT 'string',
  ADD COLUMN IF NOT EXISTS category    TEXT NOT NULL DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS description TEXT;

-- ============================================================
-- product_variants — add is_active / low_stock_threshold
-- ============================================================
ALTER TABLE public.product_variants
  ADD COLUMN IF NOT EXISTS is_active          BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER NOT NULL DEFAULT 5;

-- ============================================================
-- reviews — add order_id / is_verified_purchase
-- ============================================================
ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS order_id            UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_verified_purchase BOOLEAN NOT NULL DEFAULT FALSE;

-- ============================================================
-- RPC: decrement_stock
-- Decrements stock, raises if insufficient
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
-- Trigger function: check_review_spam
-- Holds reviews for moderation when spam is detected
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
-- Trigger function: set_review_verified_purchase
-- Auto-marks a review as verified if the user ordered the product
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
