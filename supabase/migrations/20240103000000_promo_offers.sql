-- ============================================================
-- promo_offers — admin-managed promotional offer cards
-- ============================================================

CREATE TABLE IF NOT EXISTS public.promo_offers (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  badge_text   TEXT,
  title        TEXT        NOT NULL,
  subtitle     TEXT,
  description  TEXT,
  promo_code   TEXT,
  cta_text     TEXT        NOT NULL DEFAULT 'Shop now',
  cta_link     TEXT        NOT NULL DEFAULT '/products',
  image_url    TEXT,
  bg_color     TEXT        NOT NULL DEFAULT '#1B4332',
  text_color   TEXT        NOT NULL DEFAULT '#ffffff',
  is_active    BOOLEAN     NOT NULL DEFAULT true,
  sort_order   INTEGER     NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- updated_at trigger
DROP TRIGGER IF EXISTS promo_offers_updated_at ON public.promo_offers;
CREATE TRIGGER promo_offers_updated_at
  BEFORE UPDATE ON public.promo_offers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS
ALTER TABLE public.promo_offers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "promo_offers_public_read" ON public.promo_offers;
CREATE POLICY "promo_offers_public_read"
  ON public.promo_offers FOR SELECT
  USING (is_active = true);

DROP POLICY IF EXISTS "promo_offers_admin_all" ON public.promo_offers;
CREATE POLICY "promo_offers_admin_all"
  ON public.promo_offers FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- Storage bucket for promo images (idempotent via ON CONFLICT)
INSERT INTO storage.buckets (id, name, public)
VALUES ('promo-images', 'promo-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "promo_images_public_read" ON storage.objects;
CREATE POLICY "promo_images_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'promo-images');

DROP POLICY IF EXISTS "promo_images_admin_upload" ON storage.objects;
CREATE POLICY "promo_images_admin_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'promo-images'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "promo_images_admin_delete" ON storage.objects;
CREATE POLICY "promo_images_admin_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'promo-images'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );
