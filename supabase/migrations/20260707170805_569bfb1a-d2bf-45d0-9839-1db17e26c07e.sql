
-- 1) Restrict site_settings public read to exclude any admin_pin key (defense in depth)
DROP POLICY IF EXISTS "public read site_settings" ON public.site_settings;
CREATE POLICY "public read site_settings" ON public.site_settings
  FOR SELECT TO anon, authenticated
  USING (key <> 'admin_pin');

-- Remove any legacy admin_pin row that was publicly readable
DELETE FROM public.site_settings WHERE key = 'admin_pin';

-- 2) Private table for admin PIN, not exposed via Data API (private schema)
CREATE TABLE IF NOT EXISTS private.admin_secrets (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE private.admin_secrets ENABLE ROW LEVEL SECURITY;
-- No policies => no direct access; only SECURITY DEFINER functions can read/write.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 3) Admin PIN functions (SECURITY DEFINER, admin-gated)
CREATE OR REPLACE FUNCTION public.admin_pin_exists()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, private
AS $$
  SELECT EXISTS (SELECT 1 FROM private.admin_secrets WHERE key = 'admin_pin');
$$;

CREATE OR REPLACE FUNCTION public.verify_admin_pin(_pin text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, private
AS $$
DECLARE
  stored text;
BEGIN
  IF NOT private.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  SELECT value INTO stored FROM private.admin_secrets WHERE key = 'admin_pin';
  IF stored IS NULL THEN
    RETURN true; -- no PIN configured
  END IF;
  RETURN stored = crypt(_pin, stored);
END;
$$;

CREATE OR REPLACE FUNCTION public.set_admin_pin(_current_pin text, _new_pin text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private
AS $$
DECLARE
  stored text;
BEGIN
  IF NOT private.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF _new_pin IS NULL OR length(_new_pin) < 4 THEN
    RAISE EXCEPTION 'pin too short';
  END IF;
  SELECT value INTO stored FROM private.admin_secrets WHERE key = 'admin_pin';
  IF stored IS NOT NULL THEN
    IF _current_pin IS NULL OR stored <> crypt(_current_pin, stored) THEN
      RAISE EXCEPTION 'current pin invalid';
    END IF;
  END IF;
  INSERT INTO private.admin_secrets(key, value, updated_at)
  VALUES ('admin_pin', crypt(_new_pin, gen_salt('bf', 10)), now())
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
END;
$$;

CREATE OR REPLACE FUNCTION public.clear_admin_pin(_current_pin text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private
AS $$
DECLARE
  stored text;
BEGIN
  IF NOT private.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  SELECT value INTO stored FROM private.admin_secrets WHERE key = 'admin_pin';
  IF stored IS NULL THEN RETURN; END IF;
  IF _current_pin IS NULL OR stored <> crypt(_current_pin, stored) THEN
    RAISE EXCEPTION 'current pin invalid';
  END IF;
  DELETE FROM private.admin_secrets WHERE key = 'admin_pin';
END;
$$;

REVOKE ALL ON FUNCTION public.admin_pin_exists() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.verify_admin_pin(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.set_admin_pin(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.clear_admin_pin(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_pin_exists() TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_admin_pin(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_admin_pin(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clear_admin_pin(text) TO authenticated;

-- 4) Restrict site-images bucket reads to admins only (signed URLs still work for the public site)
DROP POLICY IF EXISTS "authenticated read site-images" ON storage.objects;
CREATE POLICY "admin read site-images" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'site-images' AND private.has_role(auth.uid(), 'admin'::app_role));
