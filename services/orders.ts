import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import { mockOrders } from "@/lib/mock/orders";
import type { OrderStatus, PrintJobStatus } from "@/types/database";

export interface OrderListItem {
  id: string;
  order_number: string;
  distributor_name: string;
  created_at: string;
  item_count: number;
  total: number;
  status: OrderStatus;
  invoice_status: "pending" | "generated" | "sent";
  print_status: PrintJobStatus;
}

export async function getOrders(): Promise<OrderListItem[]> {
  if (IS_MOCK_MODE) return mockOrders;

  const supabase = await createClient();

  const [{ data: orders }, { data: distributors }, { data: items }, { data: invoices }, { data: printJobs }] =
    await Promise.all([
      supabase
        .from("orders")
        .select("id, order_number, distributor_id, status, total, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("distributors").select("id, name"),
      supabase.from("order_items").select("order_id"),
      supabase.from("invoices").select("order_id, sent_at"),
      supabase
        .from("print_jobs")
        .select("order_id, status, created_at")
        .order("created_at", { ascending: false }),
    ]);

  if (!orders) return [];

  const distributorName = new Map(
    (distributors ?? []).map((d) => [d.id, d.name] as const)
  );

  const itemCountByOrder = new Map<string, number>();
  for (const item of items ?? []) {
    itemCountByOrder.set(
      item.order_id,
      (itemCountByOrder.get(item.order_id) ?? 0) + 1
    );
  }

  const invoiceByOrder = new Map(
    (invoices ?? []).map((inv) => [inv.order_id, inv] as const)
  );

  const printStatusByOrder = new Map<string, PrintJobStatus>();
  for (const job of printJobs ?? []) {
    if (!printStatusByOrder.has(job.order_id)) {
      printStatusByOrder.set(job.order_id, job.status);
    }
  }

  return orders.map((order) => {
    const invoice = invoiceByOrder.get(order.id);
    return {
      id: order.id,
      order_number: order.order_number,
      distributor_name: distributorName.get(order.distributor_id) ?? "Unknown",
      created_at: order.created_at,
      item_count: itemCountByOrder.get(order.id) ?? 0,
      total: Number(order.total),
      status: order.status,
      invoice_status: !invoice ? "pending" : invoice.sent_at ? "sent" : "generated",
      print_status: printStatusByOrder.get(order.id) ?? "pending",
    };
  });
}
