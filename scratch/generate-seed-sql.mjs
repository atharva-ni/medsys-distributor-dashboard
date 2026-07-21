import fs from "fs";

// Helper to generate UUIDs with a base pattern to keep them clean
function makeUuid(type, index) {
  const hexIndex = index.toString(16).padStart(4, "0");
  if (type === "staff") return `a0eebc99-9c0b-4ef8-bb6d-6bb9bd38${hexIndex}`;
  if (type === "distributor") return `d1eebc99-9c0b-4ef8-bb6d-6bb9bd38${hexIndex}`;
  if (type === "medicine") return `m1eebc99-9c0b-4ef8-bb6d-6bb9bd38${hexIndex}`;
  if (type === "order") return `01eebc99-9c0b-4ef8-bb6d-6bb9bd38${hexIndex}`;
  if (type === "item") return `71eebc99-9c0b-4ef8-bb6d-6bb9bd38${hexIndex}`;
  if (type === "invoice") return `e1eebc99-9c0b-4ef8-bb6d-6bb9bd38${hexIndex}`;
  if (type === "print") return `p1eebc99-9c0b-4ef8-bb6d-6bb9bd38${hexIndex}`;
  if (type === "conv") return `c1eebc99-9c0b-4ef8-bb6d-6bb9bd38${hexIndex}`;
  if (type === "msg") return `b1eebc99-9c0b-4ef8-bb6d-6bb9bd38${hexIndex}`;
  return `f1eebc99-9c0b-4ef8-bb6d-6bb9bd38${hexIndex}`;
}

const DISTRIBUTORS = [
  { name: "Test Distributor", number: "919876543210" },
  { name: "Shree Medical Agencies", number: "919812345678" },
  { name: "Apex Pharma Distributors", number: "919900112233" },
  { name: "Rajlaxmi Enterprises", number: "919845098450" },
  { name: "Sunrise Drug House", number: "919888776655" }
];

const MEDICINES = [
  { name: "Paracetamol 500mg", base_price: 12.50, unit: "Strip (10 tabs)", hsn: "30049011" },
  { name: "Amoxicillin 250mg", base_price: 45.00, unit: "Strip (6 caps)", hsn: "30041010" },
  { name: "Cetirizine 10mg", base_price: 8.00, unit: "Strip (10 tabs)", hsn: "30049039" },
  { name: "Azithromycin 500mg", base_price: 120.00, unit: "Strip (3 tabs)", hsn: "30041090" },
  { name: "ORS Sachet", base_price: 15.00, unit: "Sachet", hsn: "30049099" }
];

const WAREHOUSES = ["Main Warehouse", "Cold Storage", "Annex B"];

function getDaysAgoString(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function getDaysFutureString(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

let sql = `-- SQL Seed Script for MediDash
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
('${makeUuid("staff", 1)}', 'Admin User', 'admin', NOW());

-- 2. Insert Distributors
INSERT INTO public.distributors (id, name, whatsapp_number, contact_person, address, gst_number, credit_limit, payment_terms_days, is_active, created_at) VALUES
`;

DISTRIBUTORS.forEach((d, i) => {
  const id = makeUuid("distributor", i + 1);
  const comma = i === DISTRIBUTORS.length - 1 ? ";" : ",";
  sql += `('${id}', '${d.name}', '${d.number}', 'Contact Person ${i+1}', 'Address ${i+1}', '27AAAAA0000A1Z${i}', 250000, 30, true, NOW())${comma}\n`;
});

// 3. Insert Medicines
sql += `\n-- 3. Insert Medicines\nINSERT INTO public.medicines (id, name, generic_name, manufacturer, unit, hsn_code, base_price, requires_prescription, is_active, created_at) VALUES\n`;
MEDICINES.forEach((m, i) => {
  const id = makeUuid("medicine", i + 1);
  const comma = i === MEDICINES.length - 1 ? ";" : ",";
  sql += `('${id}', '${m.name}', '${m.name.split(" ")[0]} Generic', 'PharmaCorp', '${m.unit}', '${m.hsn}', ${m.base_price}, false, true, NOW())${comma}\n`;
});

// 4. Insert Inventory Batches
sql += `\n-- 4. Insert Inventory Batches\nINSERT INTO public.inventory_batches (id, medicine_id, batch_number, quantity, expiry_date, warehouse_location, created_at) VALUES\n`;
const batches = [
  { medIdx: 1, batch: "PCM-24A", qty: 420, days: 200, whIdx: 0 },
  { medIdx: 2, batch: "AMX-11B", qty: 15, days: 10, whIdx: 1 },
  { medIdx: 3, batch: "CTZ-09C", qty: 0, days: 400, whIdx: 0 },
  { medIdx: 4, batch: "AZM-33D", qty: 260, days: -5, whIdx: 2 },
  { medIdx: 5, batch: "ORS-02E", qty: 8, days: 25, whIdx: 0 },
  { medIdx: 1, batch: "PCM-25F", qty: 180, days: 150, whIdx: 1 }
];
batches.forEach((b, i) => {
  const id = `b1eebc99-9c0b-4ef8-bb6d-6bb9bd38000${i+1}`;
  const medId = makeUuid("medicine", b.medIdx);
  const exp = getDaysFutureString(b.days);
  const comma = i === batches.length - 1 ? ";" : ",";
  sql += `('${id}', '${medId}', '${b.batch}', ${b.qty}, '${exp}', '${WAREHOUSES[b.whIdx]}', NOW())${comma}\n`;
});

// 5. Generate Orders & Order Items
const STATUSES = ["confirmed", "dispatched", "billed", "delivered", "cancelled"];
const INVOICE_STATUSES = ["pending", "generated", "sent"];
const PRINT_STATUSES = ["pending", "printed", "failed"];

sql += `\n-- 5. Insert Orders & Order Items & Invoices & Print Jobs\n`;

let orderInserts = [];
let itemInserts = [];
let invoiceInserts = [];
let printInserts = [];

let itemGlobalIdx = 1;

for (let i = 0; i < 24; i++) {
  const orderId = makeUuid("order", i + 1);
  const orderNum = `ORD-${1050 - i}`;
  const distIdx = i % DISTRIBUTORS.length;
  const distId = makeUuid("distributor", distIdx + 1);
  const status = STATUSES[i % STATUSES.length];
  const invoiceStatus = INVOICE_STATUSES[i % INVOICE_STATUSES.length];
  const printStatus = PRINT_STATUSES[i % PRINT_STATUSES.length];
  const createdAt = getDaysAgoString(i);

  // Generate order items
  const itemCount = 2 + (i % 4);
  let orderTotal = 0;
  
  for (let j = 0; j < itemCount; j++) {
    const itemId = makeUuid("item", itemGlobalIdx++);
    const medIdx = (i + j) % MEDICINES.length;
    const medicine = MEDICINES[medIdx];
    const medId = makeUuid("medicine", medIdx + 1);
    const qty = 5 + (itemGlobalIdx % 20);
    const lineTotal = qty * medicine.base_price;
    orderTotal += lineTotal;

    itemInserts.push(`('${itemId}', '${orderId}', '${medId}', '${medicine.name}', ${qty}, ${medicine.base_price}, ${lineTotal})`);
  }

  orderInserts.push(`('${orderId}', '${orderNum}', '${distId}', '${status}', ${orderTotal}, '${createdAt}')`);

  // Generate Invoice if status is billed or delivered, or randomly generated
  if (status === "billed" || status === "delivered" || invoiceStatus !== "pending") {
    const invoiceId = makeUuid("invoice", i + 1);
    const invNum = `INV-${5000 + i}`;
    const sentAt = invoiceStatus === "sent" ? `'${createdAt}'` : "NULL";
    invoiceInserts.push(`('${invoiceId}', '${orderId}', '${invNum}', 0, ${orderTotal}, ${sentAt}, '${createdAt}')`);
  }

  // Generate Print Job
  if (status === "dispatched" || status === "delivered" || printStatus !== "pending") {
    const printId = makeUuid("print", i + 1);
    const printedAt = printStatus === "printed" ? `'${createdAt}'` : "NULL";
    const jobStatus = printStatus;
    printInserts.push(`('${printId}', '${orderId}', '${jobStatus}', '${createdAt}', ${printedAt})`);
  }
}

sql += `INSERT INTO public.orders (id, order_number, distributor_id, status, total, created_at) VALUES\n` + orderInserts.join(",\n") + ";\n\n";
sql += `INSERT INTO public.order_items (id, order_id, medicine_id, medicine_name, quantity, unit_price, line_total) VALUES\n` + itemInserts.join(",\n") + ";\n\n";

if (invoiceInserts.length > 0) {
  sql += `INSERT INTO public.invoices (id, order_id, invoice_number, discount_amount, total_after_discount, sent_at, created_at) VALUES\n` + invoiceInserts.join(",\n") + ";\n\n";
}

if (printInserts.length > 0) {
  sql += `INSERT INTO public.print_jobs (id, order_id, status, created_at, printed_at) VALUES\n` + printInserts.join(",\n") + ";\n\n";
}

// 6. WhatsApp Conversations & Messages
sql += `-- 6. WhatsApp Conversations & Messages\n`;
let convInserts = [];
let msgInserts = [];
let msgGlobalIdx = 1;

const mockConversations = [
  {
    distIdx: 0, // Test Distributor
    status: "human_active",
    bot_step: "reviewing",
    messages: [
      { dir: "inbound", body: "Need 10 strips Paracetamol 500mg", button_id: "quick_order_pcm_500" },
      { dir: "outbound", body: "Sure! Anything else?", button_id: null },
      { dir: "inbound", body: "Also 5 boxes ORS Sachet", list_id: "ors_sachet_qty_5", list_title: "ORS Sachet (Qty: 5)" },
      { dir: "outbound", body: "Got it, confirming your order now.", button_id: null }
    ]
  },
  {
    distIdx: 1, // Shree Medical Agencies
    status: "bot",
    bot_step: "awaiting_quantity",
    messages: [
      { dir: "inbound", body: "Hi, need Azithromycin 500mg", button_id: null },
      { dir: "outbound", body: "How many strips would you like?", button_id: null }
    ]
  },
  {
    distIdx: 2, // Apex Pharma Distributors
    status: "bot",
    bot_step: "menu",
    messages: [
      { dir: "inbound", body: "Hello", button_id: null },
      { dir: "outbound", body: "Welcome! Reply with a medicine name to order.", button_id: null }
    ]
  },
  {
    distIdx: 3, // Rajlaxmi Enterprises
    status: "human_active",
    bot_step: "awaiting_billing",
    messages: [
      { dir: "inbound", body: "When will my invoice be ready?", button_id: null },
      { dir: "outbound", body: "Generating it now, will share shortly.", button_id: null }
    ]
  },
  {
    distIdx: 4, // Sunrise Drug House
    status: "bot",
    bot_step: "menu",
    messages: [
      { dir: "inbound", body: "Thank you!", button_id: "acknowledged" }
    ]
  }
];

mockConversations.forEach((c, idx) => {
  const convId = makeUuid("conv", idx + 1);
  const distId = makeUuid("distributor", c.distIdx + 1);
  const updatedAt = getDaysAgoString(0);
  
  convInserts.push(`('${convId}', '${distId}', '${c.status}', '${c.bot_step}', '{}'::jsonb, '${updatedAt}')`);

  c.messages.forEach((msg, mIdx) => {
    const msgId = makeUuid("msg", msgGlobalIdx++);
    const createdAt = getDaysAgoString(0);
    const btn = msg.button_id ? `'${msg.button_id}'` : "NULL";
    const lstId = msg.list_id ? `'${msg.list_id}'` : "NULL";
    const lstTitle = msg.list_title ? `'${msg.list_title.replace(/'/g, "''")}'` : "NULL";
    
    msgInserts.push(`('${msgId}', '${convId}', '${msg.dir}', '${msg.body.replace(/'/g, "''")}', ${btn}, ${lstId}, ${lstTitle}, '${createdAt}')`);
  });
});

sql += `INSERT INTO public.whatsapp_conversations (id, distributor_id, status, bot_step, context, updated_at) VALUES\n` + convInserts.join(",\n") + ";\n\n";
sql += `INSERT INTO public.whatsapp_messages (id, conversation_id, direction, body, button_id, list_id, list_title, created_at) VALUES\n` + msgInserts.join(",\n") + ";\n\n";

fs.writeFileSync("seed.sql", sql);
console.log("seed.sql generated successfully!");
