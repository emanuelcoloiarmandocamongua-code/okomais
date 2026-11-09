ALTER TABLE public.products
  ADD COLUMN low_stock_threshold integer NOT NULL DEFAULT 3;

ALTER TABLE public.orders
  ADD COLUMN logistics_status text NOT NULL DEFAULT 'aguardando',
  ADD COLUMN carrier text,
  ADD COLUMN tracking_code text,
  ADD COLUMN logistics_notes text;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_logistics_status_check
  CHECK (logistics_status IN ('aguardando', 'preparando', 'enviado', 'entregue'));

CREATE TABLE public.inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  quantity_change integer NOT NULL,
  stock_before integer NOT NULL,
  stock_after integer NOT NULL,
  reason text NOT NULL,
  changed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.inventory_movements TO authenticated;
GRANT ALL ON public.inventory_movements TO service_role;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read inventory movements"
  ON public.inventory_movements FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.admin_order_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  order_code text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);
GRANT SELECT, UPDATE ON public.admin_order_notifications TO authenticated;
GRANT ALL ON public.admin_order_notifications TO service_role;
ALTER TABLE public.admin_order_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read order notifications"
  ON public.admin_order_notifications FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins update order notifications"
  ON public.admin_order_notifications FOR UPDATE TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.record_product_stock_movement()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  previous_quantity integer := 0;
  movement_reason text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.stock > 0 THEN
      INSERT INTO public.inventory_movements (product_id, product_name, quantity_change, stock_before, stock_after, reason, changed_by)
      VALUES (NEW.id, NEW.name, NEW.stock, 0, NEW.stock, 'Stock inicial', auth.uid());
    END IF;
    RETURN NEW;
  END IF;
  IF NEW.stock IS DISTINCT FROM OLD.stock THEN
    movement_reason := COALESCE(NULLIF(current_setting('oko.stock_reason', true), ''), 'Ajuste de stock');
    INSERT INTO public.inventory_movements (product_id, product_name, quantity_change, stock_before, stock_after, reason, changed_by)
    VALUES (NEW.id, NEW.name, NEW.stock - OLD.stock, OLD.stock, NEW.stock, movement_reason, auth.uid());
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.record_product_stock_movement() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER products_record_stock_movement
  AFTER INSERT OR UPDATE OF stock ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.record_product_stock_movement();

CREATE OR REPLACE FUNCTION public.adjust_product_stock(_product_id uuid, _delta integer, _reason text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private
AS $$
DECLARE
  current_quantity integer;
  updated_quantity integer;
BEGIN
  IF NOT private.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF _delta = 0 OR NULLIF(trim(_reason), '') IS NULL THEN
    RAISE EXCEPTION 'quantity change and reason are required';
  END IF;
  SELECT stock INTO current_quantity FROM public.products WHERE id = _product_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'product not found';
  END IF;
  updated_quantity := current_quantity + _delta;
  IF updated_quantity < 0 THEN
    RAISE EXCEPTION 'stock cannot be negative';
  END IF;
  PERFORM set_config('oko.stock_reason', trim(_reason), true);
  UPDATE public.products SET stock = updated_quantity WHERE id = _product_id;
  RETURN updated_quantity;
END;
$$;
REVOKE ALL ON FUNCTION public.adjust_product_stock(uuid, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.adjust_product_stock(uuid, integer, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.create_admin_order_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.admin_order_notifications (order_id, order_code)
  VALUES (NEW.id, NEW.code)
  ON CONFLICT (order_id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.create_admin_order_notification() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER orders_create_admin_notification
  AFTER INSERT ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.create_admin_order_notification();

ALTER PUBLICATION supabase_realtime ADD TABLE public.admin_order_notifications;