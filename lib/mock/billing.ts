export interface DispatchedOrderForBilling {
  order_id: string;
  order_number: string;
  distributor_id: string;
  distributor_name: string;
  whatsapp_number: string;
  status: string;
  subtotal: number;
  total: number;
  items_count: number;
  created_at: string;
  dispatched_at: string;
  entitled_discount?: {
    type: "flat" | "percentage";
    value: number;
  } | null;
}

export interface BillingInvoiceRecord {
  id: string;
  order_id: string;
  invoice_number: string;
  order_number: string;
  distributor_name: string;
  subtotal: number;
  discount_applied: number;
  final_total: number;
  pdf_url: string | null;
  sent_at: string | null;
  created_at: string;
}

export const mockDispatchedOrders: DispatchedOrderForBilling[] = [
  {
    order_id: "ord-1",
    order_number: "ORD-2026-001",
    distributor_id: "dist-1",
    distributor_name: "Apex Pharma Distributors",
    whatsapp_number: "+919876543210",
    status: "dispatched",
    subtotal: 1450.0,
    total: 1450.0,
    items_count: 2,
    created_at: "2026-07-21T14:30:00Z",
    dispatched_at: "2026-07-21T15:10:00Z",
    entitled_discount: {
      type: "percentage",
      value: 5,
    },
  },
];

export const mockInvoices: BillingInvoiceRecord[] = [
  {
    id: "inv-101",
    order_id: "ord-100",
    invoice_number: "INV-2026-0001",
    order_number: "ORD-2026-0000",
    distributor_name: "Apex Pharma Distributors",
    subtotal: 2500.0,
    discount_applied: 125.0,
    final_total: 2375.0,
    pdf_url: "/invoices/INV-2026-0001.pdf",
    sent_at: "2026-07-21T12:00:00Z",
    created_at: "2026-07-21T11:45:00Z",
  },
];
