-- Phase 1 Schema Migration

-- Create custom enums/types
CREATE TYPE staff_role AS ENUM ('admin', 'accountant', 'delivery', 'sales');
CREATE TYPE discount_type AS ENUM ('flat', 'percentage');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'dispatched', 'billed', 'delivered', 'cancelled');
CREATE TYPE print_job_status AS ENUM ('queued', 'printed', 'failed');
CREATE TYPE whatsapp_conv_status AS ENUM ('bot_active', 'human_active');
CREATE TYPE whatsapp_msg_direction AS ENUM ('inbound', 'outbound');

-- 1. Staff Table (linked to auth.users)
CREATE TABLE public.staff (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role staff_role NOT NULL DEFAULT 'admin',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Distributors Table
CREATE TABLE public.distributors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    whatsapp_number TEXT UNIQUE NOT NULL,
    contact_person TEXT,
    address TEXT,
    gst_number TEXT,
    credit_limit NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    payment_terms_days INTEGER NOT NULL DEFAULT 30,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Medicines Table
CREATE TABLE public.medicines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    generic_name TEXT,
    manufacturer TEXT,
    unit TEXT, -- e.g., 'strip', 'bottle', 'vial'
    hsn_code TEXT,
    base_price NUMERIC(10,2) NOT NULL CHECK (base_price >= 0),
    requires_prescription BOOLEAN NOT NULL DEFAULT false,
    low_stock_threshold INTEGER NOT NULL DEFAULT 10,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Inventory Batches Table
CREATE TABLE public.inventory_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    medicine_id UUID NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
    batch_number TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity >= 0),
    expiry_date DATE NOT NULL,
    warehouse_location TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Distributor Pricing Overrides Table
CREATE TABLE public.distributor_pricing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    distributor_id UUID NOT NULL REFERENCES public.distributors(id) ON DELETE CASCADE,
    medicine_id UUID NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    CONSTRAINT unique_distributor_medicine UNIQUE (distributor_id, medicine_id)
);

-- 6. Distributor Discounts Reference Table (not auto-applied)
CREATE TABLE public.distributor_discounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    distributor_id UUID NOT NULL REFERENCES public.distributors(id) ON DELETE CASCADE,
    discount_type discount_type NOT NULL,
    value NUMERIC(10,2) NOT NULL CHECK (value >= 0),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Orders Table
CREATE TABLE public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    distributor_id UUID NOT NULL REFERENCES public.distributors(id) ON DELETE CASCADE,
    status order_status NOT NULL DEFAULT 'pending',
    subtotal NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    total NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    confirmed_at TIMESTAMP WITH TIME ZONE,
    dispatched_at TIMESTAMP WITH TIME ZONE,
    billed_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE
);

-- Indexing for search/filtering performance (Phase 5 hardening)
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_distributor_id ON public.orders(distributor_id);
CREATE INDEX idx_orders_created_at ON public.orders(created_at);

-- 8. Order Items Table
CREATE TABLE public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    medicine_id UUID NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0)
);

-- 9. Invoices Table
CREATE TABLE public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    invoice_number TEXT UNIQUE NOT NULL,
    discount_applied NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    final_total NUMERIC(10,2) NOT NULL CHECK (final_total >= 0),
    pdf_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE
);

-- 10. WhatsApp Conversations Table
CREATE TABLE public.whatsapp_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    distributor_id UUID REFERENCES public.distributors(id) ON DELETE SET NULL,
    phone_number TEXT UNIQUE NOT NULL,
    status whatsapp_conv_status NOT NULL DEFAULT 'bot_active',
    last_message_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 11. WhatsApp Messages Table
CREATE TABLE public.whatsapp_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.whatsapp_conversations(id) ON DELETE CASCADE,
    direction whatsapp_msg_direction NOT NULL,
    body TEXT NOT NULL,
    sent_by UUID REFERENCES public.staff(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. Bot Order Drafts Table
CREATE TABLE public.bot_order_drafts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.whatsapp_conversations(id) ON DELETE CASCADE,
    order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
    draft_items JSONB NOT NULL DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'collecting_items',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 13. Print Jobs Table
CREATE TABLE public.print_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    status print_job_status NOT NULL DEFAULT 'queued',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    printed_at TIMESTAMP WITH TIME ZONE
);


-- DB Functions & Triggers

-- 1. Helper to retrieve current staff's role
CREATE OR REPLACE FUNCTION public.current_staff_role()
RETURNS TEXT AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role::TEXT INTO v_role
  FROM public.staff
  WHERE id = auth.uid() AND is_active = true;
  RETURN v_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. available_stock(medicine_id)
-- Sums unexpired inventory quantity (FR-6)
CREATE OR REPLACE FUNCTION public.available_stock(p_medicine_id UUID)
RETURNS INTEGER AS $$
DECLARE
  v_stock INTEGER;
BEGIN
  SELECT COALESCE(SUM(quantity), 0) INTO v_stock
  FROM public.inventory_batches
  WHERE medicine_id = p_medicine_id AND expiry_date > CURRENT_DATE;
  RETURN v_stock;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. resolve_unit_price(distributor_id, medicine_id)
-- Resolves distributor overrides, falls back to base price (FR-9, FR-10)
CREATE OR REPLACE FUNCTION public.resolve_unit_price(p_distributor_id UUID, p_medicine_id UUID)
RETURNS NUMERIC AS $$
DECLARE
  v_price NUMERIC;
BEGIN
  -- Override Price Check
  SELECT price INTO v_price
  FROM public.distributor_pricing
  WHERE distributor_id = p_distributor_id AND medicine_id = p_medicine_id;
  
  -- Base Price Fallback
  IF v_price IS NULL THEN
    SELECT base_price INTO v_price
    FROM public.medicines
    WHERE id = p_medicine_id;
  END IF;
  
  IF v_price IS NULL THEN
    RAISE EXCEPTION 'Price could not be resolved for medicine % and distributor %', p_medicine_id, p_distributor_id;
  END IF;
  
  RETURN v_price;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Trigger to resolve and snapshot price on order item insert (FR-13)
CREATE OR REPLACE FUNCTION public.populate_order_item_price()
RETURNS TRIGGER AS $$
DECLARE
  v_distributor_id UUID;
BEGIN
  SELECT distributor_id INTO v_distributor_id
  FROM public.orders
  WHERE id = NEW.order_id;
  
  IF NEW.unit_price IS NULL OR NEW.unit_price = 0.00 THEN
    NEW.unit_price := public.resolve_unit_price(v_distributor_id, NEW.medicine_id);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_populate_order_item_price
BEFORE INSERT ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.populate_order_item_price();

-- 5. FEFO Stock Deduction function (FR-7)
-- Deducts stock from unexpired batches ordered by expiry_date ASC
CREATE OR REPLACE FUNCTION public.deduct_stock_fefo(p_medicine_id UUID, p_quantity INTEGER)
RETURNS VOID AS $$
DECLARE
  r_batch RECORD;
  v_remaining INTEGER := p_quantity;
BEGIN
  -- Verify sufficient stock exists
  IF public.available_stock(p_medicine_id) < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock for medicine % (requested %, available %)',
      p_medicine_id, p_quantity, public.available_stock(p_medicine_id);
  END IF;

  FOR r_batch IN 
    SELECT id, quantity 
    FROM public.inventory_batches 
    WHERE medicine_id = p_medicine_id AND expiry_date > CURRENT_DATE AND quantity > 0
    ORDER BY expiry_date ASC, created_at ASC
  LOOP
    IF v_remaining <= 0 THEN
      EXIT;
    END IF;

    IF r_batch.quantity >= v_remaining THEN
      UPDATE public.inventory_batches 
      SET quantity = quantity - v_remaining 
      WHERE id = r_batch.id;
      v_remaining := 0;
    ELSE
      v_remaining := v_remaining - r_batch.quantity;
      UPDATE public.inventory_batches 
      SET quantity = 0 
      WHERE id = r_batch.id;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Trigger to create print job when order.status -> confirmed (FR-20)
CREATE OR REPLACE FUNCTION public.create_print_job_on_confirm()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmed' AND (OLD.status IS NULL OR OLD.status != 'confirmed') THEN
    INSERT INTO public.print_jobs (order_id, status)
    VALUES (NEW.id, 'queued');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_create_print_job_on_confirm
AFTER UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.create_print_job_on_confirm();

-- 7. Auth User Trigger - Automatically map user registration to public.staff
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.staff (id, name, email, role, is_active)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::staff_role, 'admin'::staff_role),
    true
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- RLS Security Configuration

ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.distributors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.distributor_pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.distributor_discounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_order_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.print_jobs ENABLE ROW LEVEL SECURITY;

-- 1. Staff RLS
CREATE POLICY staff_select ON public.staff FOR SELECT
  USING (auth.uid() = id OR public.current_staff_role() = 'admin');

CREATE POLICY staff_all ON public.staff FOR ALL
  USING (public.current_staff_role() = 'admin')
  WITH CHECK (public.current_staff_role() = 'admin');

-- 2. Distributors RLS
CREATE POLICY distributors_select ON public.distributors FOR SELECT
  USING (public.current_staff_role() IN ('admin', 'accountant', 'sales'));

CREATE POLICY distributors_write ON public.distributors FOR ALL
  USING (public.current_staff_role() IN ('admin', 'sales', 'accountant'))
  WITH CHECK (public.current_staff_role() IN ('admin', 'sales', 'accountant'));

-- 3. Medicines RLS
CREATE POLICY medicines_select ON public.medicines FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY medicines_all ON public.medicines FOR ALL
  USING (public.current_staff_role() = 'admin')
  WITH CHECK (public.current_staff_role() = 'admin');

-- 4. Inventory Batches RLS
CREATE POLICY inventory_select ON public.inventory_batches FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY inventory_all ON public.inventory_batches FOR ALL
  USING (public.current_staff_role() = 'admin')
  WITH CHECK (public.current_staff_role() = 'admin');

-- 5. Distributor Pricing Overrides RLS
CREATE POLICY pricing_select ON public.distributor_pricing FOR SELECT
  USING (public.current_staff_role() IN ('admin', 'sales'));

CREATE POLICY pricing_all ON public.distributor_pricing FOR ALL
  USING (public.current_staff_role() IN ('admin', 'sales'))
  WITH CHECK (public.current_staff_role() IN ('admin', 'sales'));

-- 6. Distributor Discounts RLS
CREATE POLICY discounts_select ON public.distributor_discounts FOR SELECT
  USING (public.current_staff_role() IN ('admin', 'sales'));

CREATE POLICY discounts_all ON public.distributor_discounts FOR ALL
  USING (public.current_staff_role() IN ('admin', 'sales'))
  WITH CHECK (public.current_staff_role() IN ('admin', 'sales'));

-- 7. Orders RLS
CREATE POLICY orders_select ON public.orders FOR SELECT
  USING (public.current_staff_role() IN ('admin', 'accountant', 'delivery'));

CREATE POLICY orders_insert ON public.orders FOR INSERT
  WITH CHECK (public.current_staff_role() IN ('admin', 'accountant'));

CREATE POLICY orders_update ON public.orders FOR UPDATE
  USING (public.current_staff_role() IN ('admin', 'accountant', 'delivery'))
  WITH CHECK (
    public.current_staff_role() IN ('admin', 'accountant') OR 
    (public.current_staff_role() = 'delivery' AND status = 'dispatched')
  );

CREATE POLICY orders_delete ON public.orders FOR DELETE
  USING (public.current_staff_role() = 'admin');

-- 8. Order Items RLS
CREATE POLICY order_items_select ON public.order_items FOR SELECT
  USING (public.current_staff_role() IN ('admin', 'accountant', 'delivery'));

CREATE POLICY order_items_all ON public.order_items FOR ALL
  USING (public.current_staff_role() IN ('admin', 'accountant'))
  WITH CHECK (public.current_staff_role() IN ('admin', 'accountant'));

-- 9. Invoices RLS
CREATE POLICY invoices_select ON public.invoices FOR SELECT
  USING (public.current_staff_role() IN ('admin', 'accountant'));

CREATE POLICY invoices_all ON public.invoices FOR ALL
  USING (public.current_staff_role() IN ('admin', 'accountant'))
  WITH CHECK (public.current_staff_role() IN ('admin', 'accountant'));

-- 10. WhatsApp Conversations RLS
CREATE POLICY whatsapp_conversations_select ON public.whatsapp_conversations FOR SELECT
  USING (public.current_staff_role() IN ('admin', 'accountant'));

CREATE POLICY whatsapp_conversations_all ON public.whatsapp_conversations FOR ALL
  USING (public.current_staff_role() IN ('admin', 'accountant'))
  WITH CHECK (public.current_staff_role() IN ('admin', 'accountant'));

-- 11. WhatsApp Messages RLS
CREATE POLICY whatsapp_messages_select ON public.whatsapp_messages FOR SELECT
  USING (public.current_staff_role() IN ('admin', 'accountant'));

CREATE POLICY whatsapp_messages_all ON public.whatsapp_messages FOR ALL
  USING (public.current_staff_role() IN ('admin', 'accountant'))
  WITH CHECK (public.current_staff_role() IN ('admin', 'accountant'));

-- 12. Bot Order Drafts RLS
CREATE POLICY drafts_select ON public.bot_order_drafts FOR SELECT
  USING (public.current_staff_role() IN ('admin', 'accountant'));

CREATE POLICY drafts_all ON public.bot_order_drafts FOR ALL
  USING (public.current_staff_role() IN ('admin', 'accountant'))
  WITH CHECK (public.current_staff_role() IN ('admin', 'accountant'));

-- 13. Print Jobs RLS
CREATE POLICY print_jobs_select ON public.print_jobs FOR SELECT
  USING (public.current_staff_role() IN ('admin', 'delivery'));

CREATE POLICY print_jobs_all ON public.print_jobs FOR ALL
  USING (public.current_staff_role() IN ('admin', 'delivery'))
  WITH CHECK (public.current_staff_role() IN ('admin', 'delivery'));


-- Enable Supabase Realtime for needed tables
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END;
$$;

-- Alter publication can fail if already in publication, so we do it safely:
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.print_jobs;
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.whatsapp_messages;
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.whatsapp_conversations;
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END;
END;
$$;
