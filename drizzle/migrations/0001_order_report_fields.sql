ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS customer_email text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS province text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS report_generated_at timestamptz;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS report_filename text;
CREATE UNIQUE INDEX IF NOT EXISTS orders_code_key ON public.orders (code);