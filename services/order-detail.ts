import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import { mockOrders } from "@/lib/mock/orders";
import type { Distributor, OrderItem, OrderStatus, PrintJobStatus } from "@/types/database";

export interface OrderDetail {
  id: string;
  order_number: string;
  status: OrderStatus;
  total: number;
  created_at: string;
  distributor: Pick<Distributor, "id" | "name" | "whatsapp_number" | "contact_person" | "address">;
  items: OrderItem[];
  invoice: {
    invoice_number: string;
    discount_amount: number;
    total_after_discount: number;
    sent_at: string | null;
  } | null;
  print_status: PrintJobStatus | null;
}

const SEED_MEDICINES = [
  { name: "Paracetamol 500mg", price: 12 },
  { name: "Amoxicillin 250mg", price: 45 },
  { name: "Cetirizine 10mg", price: 18 },
  { name: "Azithromycin 500mg", price: 60 },
  { name: "ORS Sachet", price: 25 },
];

function buildMockDetail(id: string): OrderDetail | null {
  const order = mockOrders.find((o) => o.id === id);
  if (!order) return null;

  const items: OrderItem[] = Array.from({ length: order.item_count }, (_, i) => {
    const medicine = SEED_MEDICINES[i % SEED_MEDICINES.length];
    const quantity = 5 + i * 3;
    return {
      id: `${id}-item-${i}`,
      order_id: id,
      medicine_id: `medicine-${i % SEED_MEDICINES.length}`,
      medicine_name: medicine.name,
      quantity,
      unit_price: medicine.price,
      line_total: medicine.price * quantity,
    };
  });

  return {
    id: order.id,
    order_number: order.order_number,
    status: order.status,
    total: order.total,
    created_at: order.created_at,
    distributor: {
      id: `distributor-${order.distributor_name}`,
      name: order.distributor_name,
      whatsapp_number: "919876543210",
      contact_person: "Rakesh",
      address: "MG Road, Pune, Maharashtra",
    },
    invoice:
      order.invoice_status === "pending"
        ? null
        : {
            invoice_number: `INV-${5000 + Number(order.id)}`,
            discount_amount: 0,
            total_after_discount: order.total,
            sent_at: order.invoice_status === "sent" ? order.created_at : null,
          },
    items,
    print_status: order.print_status,
  };
}

export async function getOrderDetail(id: string): Promise<OrderDetail | null> {
  if (IS_MOCK_MODE) return buildMockDetail(id);

  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("id, order_number, distributor_id, status, total, created_at")
    .eq("id", id)
    .single();

  if (!order) return null;

  const [{ data: distributor }, { data: items }, { data: invoice }, { data: printJob }] =
    await Promise.all([
      supabase
        .from("distributors")
        .select("id, name, whatsapp_number, contact_person, address")
        .eq("id", order.distributor_id)
        .single(),
      supabase.from("order_items").select("*").eq("order_id", id),
      supabase
        .from("invoices")
        .select("invoice_number, discount_amount, total_after_discount, sent_at")
        .eq("order_id", id)
        .maybeSingle(),
      supabase
        .from("print_jobs")
        .select("status")
        .eq("order_id", id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  return {
    id: order.id,
    order_number: order.order_number,
    status: order.status,
    total: Number(order.total),
    created_at: order.created_at,
    distributor: distributor ?? {
      id: order.distributor_id,
      name: "Unknown",
      whatsapp_number: "",
      contact_person: null,
      address: null,
    },
    items: items ?? [],
    invoice: invoice
      ? {
          invoice_number: invoice.invoice_number,
          discount_amount: Number(invoice.discount_amount),
          total_after_discount: Number(invoice.total_after_discount),
          sent_at: invoice.sent_at,
        }
      : null,
    print_status: printJob?.status ?? null,
  };
}
