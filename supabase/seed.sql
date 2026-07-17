-- Seed Data for Phase 1 Testing

-- Add initial medicines
INSERT INTO public.medicines (id, name, generic_name, manufacturer, unit, hsn_code, base_price, requires_prescription, low_stock_threshold)
VALUES 
  ('a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'Paracetamol 500mg', 'Acetaminophen', 'GSK', 'strip', '30049011', 12.50, false, 20),
  ('b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e', 'Ibuprofen 400mg', 'Ibuprofen', 'Abbott', 'strip', '30049012', 18.00, false, 15),
  ('c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', 'Amoxicillin 500mg', 'Amoxicillin', 'Cipla', 'strip', '30041010', 45.50, true, 30);

-- Add a test distributor
INSERT INTO public.distributors (id, name, whatsapp_number, contact_person, address, gst_number, credit_limit, payment_terms_days)
VALUES 
  ('d1e2f3a4-b5c6-7d8e-9f0a-1b2c3d4e5f6a', 'Apex Pharmacy', '+1234567890', 'John Doe', '123 Health Street, Cityville', '27AAAAA1111A1Z1', 50000.00, 30);

-- Add distributor price overrides
-- Paracetamol has override price 10.00 (base is 12.50)
INSERT INTO public.distributor_pricing (distributor_id, medicine_id, price)
VALUES 
  ('d1e2f3a4-b5c6-7d8e-9f0a-1b2c3d4e5f6a', 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 10.00);

-- Add distributor discounts reference record (flat discount of 500, percentage 5%)
INSERT INTO public.distributor_discounts (distributor_id, discount_type, value, notes)
VALUES 
  ('d1e2f3a4-b5c6-7d8e-9f0a-1b2c3d4e5f6a', 'percentage', 5.00, 'Preferred client discount');

-- Add inventory batches
-- For Paracetamol:
-- Batch 1: Expired, quantity 100
INSERT INTO public.inventory_batches (medicine_id, batch_number, quantity, expiry_date, warehouse_location)
VALUES 
  ('a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'PARA-EXP-01', 100, '2025-01-01', 'Aisle 1, Shelf A');

-- Batch 2: Valid, expiry 2027-01-01, quantity 50
INSERT INTO public.inventory_batches (medicine_id, batch_number, quantity, expiry_date, warehouse_location)
VALUES 
  ('a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'PARA-VAL-01', 50, '2027-01-01', 'Aisle 1, Shelf B');

-- Batch 3: Valid, expiry 2027-06-01, quantity 50
INSERT INTO public.inventory_batches (medicine_id, batch_number, quantity, expiry_date, warehouse_location)
VALUES 
  ('a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'PARA-VAL-02', 50, '2027-06-01', 'Aisle 1, Shelf C');

-- For Ibuprofen:
-- Batch 1: Valid, quantity 10 (triggers low stock since threshold is 15)
INSERT INTO public.inventory_batches (medicine_id, batch_number, quantity, expiry_date, warehouse_location)
VALUES 
  ('b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e', 'IBU-VAL-01', 10, '2027-01-01', 'Aisle 2, Shelf A');
