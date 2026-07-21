-- SQL Seed Script for MediDash
-- Copy and execute this script inside your Supabase SQL Editor.

-- Disable triggers temporarily to insert clean seed data
SET session_replication_role = 'replica';

-- Clean existing data (Optional, but ensures clean slate)
TRUNCATE TABLE public.print_jobs CASCADE;
TRUNCATE TABLE public.invoices CASCADE;
TRUNCATE TABLE public.order_items CASCADE;
TRUNCATE TABLE public.orders CASCADE;
TRUNCATE TABLE public.bot_order_draft_items CASCADE;
TRUNCATE TABLE public.bot_order_drafts CASCADE;
TRUNCATE TABLE public.whatsapp_messages CASCADE;
TRUNCATE TABLE public.whatsapp_conversations CASCADE;
TRUNCATE TABLE public.inventory_batches CASCADE;
TRUNCATE TABLE public.distributor_pricing CASCADE;
TRUNCATE TABLE public.distributor_discounts CASCADE;
TRUNCATE TABLE public.medicines CASCADE;
TRUNCATE TABLE public.distributors CASCADE;
TRUNCATE TABLE public.staff CASCADE;

-- Re-enable normal trigger behavior
SET session_replication_role = 'origin';

-- 1. Insert Staff
INSERT INTO public.staff (id, name, role, created_at) VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Admin User', 'admin', NOW());

-- 2. Insert Distributors
INSERT INTO public.distributors (id, name, whatsapp_number, contact_person, address, gst_number, credit_limit, payment_terms_days, is_active, created_at) VALUES
('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Test Distributor', '919876543210', 'Contact Person 1', 'Address 1', '27AAAAA0000A1Z0', 250000, 30, true, NOW()),
('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Shree Medical Agencies', '919812345678', 'Contact Person 2', 'Address 2', '27AAAAA0000A1Z1', 250000, 30, true, NOW()),
('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Apex Pharma Distributors', '919900112233', 'Contact Person 3', 'Address 3', '27AAAAA0000A1Z2', 250000, 30, true, NOW()),
('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Rajlaxmi Enterprises', '919845098450', 'Contact Person 4', 'Address 4', '27AAAAA0000A1Z3', 250000, 30, true, NOW()),
('d1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'Sunrise Drug House', '919888776655', 'Contact Person 5', 'Address 5', '27AAAAA0000A1Z4', 250000, 30, true, NOW());

-- 3. Insert Medicines
INSERT INTO public.medicines (id, name, generic_name, manufacturer, unit, hsn_code, base_price, requires_prescription, is_active, created_at) VALUES
('m1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 'Paracetamol Generic', 'PharmaCorp', 'Strip (10 tabs)', '30049011', 12.5, false, true, NOW()),
('m1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 'Amoxicillin Generic', 'PharmaCorp', 'Strip (6 caps)', '30041010', 45, false, true, NOW()),
('m1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 'Cetirizine Generic', 'PharmaCorp', 'Strip (10 tabs)', '30049039', 8, false, true, NOW()),
('m1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 'Azithromycin Generic', 'PharmaCorp', 'Strip (3 tabs)', '30041090', 120, false, true, NOW()),
('m1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 'ORS Generic', 'PharmaCorp', 'Sachet', '30049099', 15, false, true, NOW());

-- 4. Insert Inventory Batches
INSERT INTO public.inventory_batches (id, medicine_id, batch_number, quantity, expiry_date, warehouse_location, created_at) VALUES
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'PCM-24A', 420, '2027-02-05', 'Main Warehouse', NOW()),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'AMX-11B', 15, '2026-07-30', 'Cold Storage', NOW()),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'CTZ-09C', 0, '2027-08-24', 'Main Warehouse', NOW()),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'AZM-33D', 260, '2026-07-15', 'Annex B', NOW()),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS-02E', 8, '2026-08-14', 'Main Warehouse', NOW()),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380006', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'PCM-25F', 180, '2026-12-17', 'Cold Storage', NOW());

-- 5. Insert Orders & Order Items & Invoices & Print Jobs
INSERT INTO public.orders (id, order_number, distributor_id, status, total, created_at) VALUES
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'ORD-1050', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'confirmed', 447.5, '2026-07-20T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'ORD-1049', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'dispatched', 1805, '2026-07-19T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'ORD-1048', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'billed', 2053.5, '2026-07-18T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'ORD-1047', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'delivered', 3415, '2026-07-17T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORD-1046', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'cancelled', 590, '2026-07-16T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380006', 'ORD-1045', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'confirmed', 1407.5, '2026-07-15T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380007', 'ORD-1044', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'dispatched', 1421, '2026-07-14T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380008', 'ORD-1043', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'billed', 2372.5, '2026-07-13T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380009', 'ORD-1042', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'delivered', 2040, '2026-07-12T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd38000a', 'ORD-1041', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'cancelled', 1335, '2026-07-11T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', 'ORD-1040', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'confirmed', 4131, '2026-07-10T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', 'ORD-1039', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'dispatched', 2045, '2026-07-09T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd38000d', 'ORD-1038', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'billed', 1272, '2026-07-08T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd38000e', 'ORD-1037', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'delivered', 1662.5, '2026-07-07T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd38000f', 'ORD-1036', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'cancelled', 1253.5, '2026-07-06T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380010', 'ORD-1035', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'confirmed', 4090, '2026-07-05T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380011', 'ORD-1034', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'dispatched', 1227, '2026-07-04T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380012', 'ORD-1033', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'billed', 865, '2026-07-03T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380013', 'ORD-1032', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'delivered', 1715, '2026-07-02T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380014', 'ORD-1031', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'cancelled', 3012.5, '2026-07-01T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380015', 'ORD-1030', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'confirmed', 1022.5, '2026-06-30T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380016', 'ORD-1029', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'dispatched', 3535, '2026-06-29T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380017', 'ORD-1028', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'billed', 3358.5, '2026-06-28T17:56:50.921Z'),
('01eebc99-9c0b-4ef8-bb6d-6bb9bd380018', 'ORD-1027', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'delivered', 1410, '2026-06-27T17:56:50.921Z');

INSERT INTO public.order_items (id, order_id, medicine_id, medicine_name, quantity, unit_price, line_total) VALUES
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380001', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 7, 12.5, 87.5),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380002', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 8, 45, 360),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380003', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 9, 45, 405),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380004', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 10, 8, 80),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380005', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 11, 120, 1320),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380006', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 12, 8, 96),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380007', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 13, 120, 1560),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380008', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 14, 15, 210),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380009', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 15, 12.5, 187.5),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38000a', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 16, 120, 1920),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 17, 15, 255),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 18, 12.5, 225),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38000d', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 19, 45, 855),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38000e', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 20, 8, 160),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38000f', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 21, 15, 315),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380010', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 22, 12.5, 275),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380011', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380006', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 23, 12.5, 287.5),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380012', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380006', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 24, 45, 1080),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380013', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380006', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 5, 8, 40),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380014', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380007', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 6, 45, 270),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380015', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380007', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 7, 8, 56),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380016', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380007', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 8, 120, 960),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380017', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380007', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 9, 15, 135),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380018', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380008', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 10, 8, 80),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380019', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380008', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 11, 120, 1320),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38001a', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380008', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 12, 15, 180),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38001b', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380008', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 13, 12.5, 162.5),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38001c', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380008', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 14, 45, 630),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38001d', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380009', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 15, 120, 1800),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38001e', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380009', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 16, 15, 240),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38001f', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000a', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 17, 15, 255),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380020', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000a', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 18, 12.5, 225),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380021', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000a', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 19, 45, 855),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380022', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 20, 12.5, 250),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380023', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 21, 45, 945),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380024', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 22, 8, 176),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380025', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 23, 120, 2760),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380026', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 24, 45, 1080),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380027', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 5, 8, 40),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380028', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 6, 120, 720),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380029', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 7, 15, 105),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38002a', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 8, 12.5, 100),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38002b', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000d', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 9, 8, 72),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38002c', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000d', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 10, 120, 1200),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38002d', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000e', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 11, 120, 1320),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38002e', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000e', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 12, 15, 180),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38002f', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000e', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 13, 12.5, 162.5),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380030', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000f', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 14, 15, 210),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380031', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000f', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 15, 12.5, 187.5),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380032', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000f', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 16, 45, 720),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380033', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000f', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 17, 8, 136),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380034', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380010', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 18, 12.5, 225),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380035', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380010', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 19, 45, 855),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380036', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380010', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 20, 8, 160),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380037', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380010', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 21, 120, 2520),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380038', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380010', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 22, 15, 330),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380039', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380011', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 23, 45, 1035),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38003a', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380011', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 24, 8, 192),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38003b', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380012', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 5, 8, 40),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38003c', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380012', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 6, 120, 720),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38003d', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380012', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 7, 15, 105),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38003e', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380013', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 8, 120, 960),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38003f', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380013', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 9, 15, 135),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380040', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380013', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 10, 12.5, 125),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380041', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380013', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 11, 45, 495),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380042', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380014', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 12, 15, 180),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380043', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380014', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 13, 12.5, 162.5),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380044', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380014', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 14, 45, 630),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380045', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380014', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 15, 8, 120),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380046', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380014', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 16, 120, 1920),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380047', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380015', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 17, 12.5, 212.5),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380048', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380015', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 18, 45, 810),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380049', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380016', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 19, 45, 855),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38004a', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380016', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 20, 8, 160),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38004b', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380016', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 21, 120, 2520),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38004c', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380017', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 22, 8, 176),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38004d', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380017', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 23, 120, 2760),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38004e', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380017', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 24, 15, 360),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd38004f', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380017', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 5, 12.5, 62.5),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380050', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380018', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'Azithromycin 500mg', 6, 120, 720),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380051', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380018', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'ORS Sachet', 7, 15, 105),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380052', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380018', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'Paracetamol 500mg', 8, 12.5, 100),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380053', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380018', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'Amoxicillin 250mg', 9, 45, 405),
('71eebc99-9c0b-4ef8-bb6d-6bb9bd380054', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380018', 'm1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'Cetirizine 10mg', 10, 8, 80);

INSERT INTO public.invoices (id, order_id, invoice_number, discount_amount, total_after_discount, sent_at, created_at) VALUES
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'INV-5001', 0, 1805, NULL, '2026-07-19T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'INV-5002', 0, 2053.5, '2026-07-18T17:56:50.921Z', '2026-07-18T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'INV-5003', 0, 3415, NULL, '2026-07-17T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'INV-5004', 0, 590, NULL, '2026-07-16T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380006', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380006', 'INV-5005', 0, 1407.5, '2026-07-15T17:56:50.921Z', '2026-07-15T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380008', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380008', 'INV-5007', 0, 2372.5, NULL, '2026-07-13T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380009', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380009', 'INV-5008', 0, 2040, '2026-07-12T17:56:50.921Z', '2026-07-12T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', 'INV-5010', 0, 4131, NULL, '2026-07-10T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', 'INV-5011', 0, 2045, '2026-07-09T17:56:50.921Z', '2026-07-09T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd38000d', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000d', 'INV-5012', 0, 1272, NULL, '2026-07-08T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd38000e', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000e', 'INV-5013', 0, 1662.5, NULL, '2026-07-07T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd38000f', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000f', 'INV-5014', 0, 1253.5, '2026-07-06T17:56:50.921Z', '2026-07-06T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380011', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380011', 'INV-5016', 0, 1227, NULL, '2026-07-04T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380012', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380012', 'INV-5017', 0, 865, '2026-07-03T17:56:50.921Z', '2026-07-03T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380013', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380013', 'INV-5018', 0, 1715, NULL, '2026-07-02T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380014', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380014', 'INV-5019', 0, 3012.5, NULL, '2026-07-01T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380015', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380015', 'INV-5020', 0, 1022.5, '2026-06-30T17:56:50.921Z', '2026-06-30T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380017', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380017', 'INV-5022', 0, 3358.5, NULL, '2026-06-28T17:56:50.921Z'),
('e1eebc99-9c0b-4ef8-bb6d-6bb9bd380018', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380018', 'INV-5023', 0, 1410, '2026-06-27T17:56:50.921Z', '2026-06-27T17:56:50.921Z');

INSERT INTO public.print_jobs (id, order_id, status, created_at, printed_at) VALUES
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'printed', '2026-07-19T17:56:50.921Z', '2026-07-19T17:56:50.921Z'),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'failed', '2026-07-18T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'pending', '2026-07-17T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'printed', '2026-07-16T17:56:50.921Z', '2026-07-16T17:56:50.921Z'),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380006', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380006', 'failed', '2026-07-15T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380007', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380007', 'pending', '2026-07-14T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380008', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380008', 'printed', '2026-07-13T17:56:50.921Z', '2026-07-13T17:56:50.921Z'),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380009', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380009', 'failed', '2026-07-12T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', 'printed', '2026-07-10T17:56:50.921Z', '2026-07-10T17:56:50.921Z'),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000c', 'failed', '2026-07-09T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd38000e', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000e', 'printed', '2026-07-07T17:56:50.921Z', '2026-07-07T17:56:50.921Z'),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd38000f', '01eebc99-9c0b-4ef8-bb6d-6bb9bd38000f', 'failed', '2026-07-06T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380011', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380011', 'printed', '2026-07-04T17:56:50.921Z', '2026-07-04T17:56:50.921Z'),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380012', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380012', 'failed', '2026-07-03T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380013', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380013', 'pending', '2026-07-02T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380014', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380014', 'printed', '2026-07-01T17:56:50.921Z', '2026-07-01T17:56:50.921Z'),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380015', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380015', 'failed', '2026-06-30T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380016', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380016', 'pending', '2026-06-29T17:56:50.921Z', NULL),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380017', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380017', 'printed', '2026-06-28T17:56:50.921Z', '2026-06-28T17:56:50.921Z'),
('p1eebc99-9c0b-4ef8-bb6d-6bb9bd380018', '01eebc99-9c0b-4ef8-bb6d-6bb9bd380018', 'failed', '2026-06-27T17:56:50.921Z', NULL);

-- 6. WhatsApp Conversations & Messages
INSERT INTO public.whatsapp_conversations (id, distributor_id, status, bot_step, context, updated_at) VALUES
('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'human_active', 'reviewing', '{}'::jsonb, '2026-07-20T17:56:50.921Z'),
('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'bot', 'awaiting_quantity', '{}'::jsonb, '2026-07-20T17:56:50.921Z'),
('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'bot', 'menu', '{}'::jsonb, '2026-07-20T17:56:50.921Z'),
('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'human_active', 'awaiting_billing', '{}'::jsonb, '2026-07-20T17:56:50.921Z'),
('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'd1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'bot', 'menu', '{}'::jsonb, '2026-07-20T17:56:50.921Z');

INSERT INTO public.whatsapp_messages (id, conversation_id, direction, body, button_id, list_id, list_title, created_at) VALUES
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'inbound', 'Need 10 strips Paracetamol 500mg', 'quick_order_pcm_500', NULL, NULL, '2026-07-20T17:56:50.921Z'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'outbound', 'Sure! Anything else?', NULL, NULL, NULL, '2026-07-20T17:56:50.921Z'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'inbound', 'Also 5 boxes ORS Sachet', NULL, 'ors_sachet_qty_5', 'ORS Sachet (Qty: 5)', '2026-07-20T17:56:50.921Z'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380001', 'outbound', 'Got it, confirming your order now.', NULL, NULL, NULL, '2026-07-20T17:56:50.921Z'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'inbound', 'Hi, need Azithromycin 500mg', NULL, NULL, NULL, '2026-07-20T17:56:50.921Z'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380006', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380002', 'outbound', 'How many strips would you like?', NULL, NULL, NULL, '2026-07-20T17:56:50.921Z'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380007', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'inbound', 'Hello', NULL, NULL, NULL, '2026-07-20T17:56:50.921Z'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380008', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380003', 'outbound', 'Welcome! Reply with a medicine name to order.', NULL, NULL, NULL, '2026-07-20T17:56:50.921Z'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380009', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'inbound', 'When will my invoice be ready?', NULL, NULL, NULL, '2026-07-20T17:56:50.921Z'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd38000a', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380004', 'outbound', 'Generating it now, will share shortly.', NULL, NULL, NULL, '2026-07-20T17:56:50.921Z'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd38000b', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380005', 'inbound', 'Thank you!', 'acknowledged', NULL, NULL, '2026-07-20T17:56:50.921Z');

