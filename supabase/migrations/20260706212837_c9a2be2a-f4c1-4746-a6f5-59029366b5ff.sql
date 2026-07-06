
-- Site settings table (banner, admin PIN, etc.)
CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT ALL ON public.site_settings TO service_role;
GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read site_settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin write site_settings" ON public.site_settings FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::app_role));

-- Storage policies for site-images bucket: admin write, anyone with signed URL reads (default)
CREATE POLICY "admin upload site-images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-images' AND private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "admin update site-images" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'site-images' AND private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "admin delete site-images" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'site-images' AND private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "authenticated read site-images" ON storage.objects FOR SELECT TO authenticated, anon
  USING (bucket_id = 'site-images');
