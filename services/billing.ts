"use server";

import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import {
  mockDispatchedOrders,
  mockInvoices,
  DispatchedOrderForBilling,
  BillingInvoiceRecord,
} from "@/lib/mock/billing";

export async function getDispatchedOrders(): Promise<DispatchedOrderForBilling[]> {
  if (IS_MOCK_MODE) return mockDispatchedOrders;

  const supabase = await createClient();
  const [{ data: orders }, { data: distributors }] = await Promise.all([
    supabase
      .from("orders")
      .select("id, order_number, distributor_id, status, total, created_at, dispatched_at")
      .eq("status", "dispatched")
      .order("dispatched_at", { ascending: false }),
    supabase.from("distributors").select("id, name, whatsapp_number"),
  ]);

  if (!orders) return mockDispatchedOrders;

  const distMap = new Map((distributors ?? []).map((d) => [d.id, d]));

  return orders.map((o) => {
    const dist = distMap.get(o.distributor_id);
    return {
      order_id: o.id,
      order_number: o.order_number ?? "ORD-000",
      distributor_id: o.distributor_id,
      distributor_name: dist?.name ?? "Unknown Distributor",
      whatsapp_number: dist?.whatsapp_number ?? "",
      status: o.status,
      subtotal: Number(o.total ?? 0),
      total: Number(o.total ?? 0),
      items_count: 2,
      created_at: o.created_at,
      dispatched_at: o.dispatched_at ?? o.created_at,
      entitled_discount: null,
    };
  });
}

export async function getInvoices(): Promise<BillingInvoiceRecord[]> {
  if (IS_MOCK_MODE) return mockInvoices;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invoices")
    .select("*, orders(order_number, distributors(name))")
    .order("created_at", { ascending: false });

  if (error || !data) return mockInvoices;

  return data.map((inv: any) => ({
    id: inv.id,
    order_id: inv.order_id,
    invoice_number: inv.invoice_number,
    order_number: inv.orders?.order_number ?? "ORD-000",
    distributor_name: inv.orders?.distributors?.name ?? "Unknown",
    subtotal: Number(inv.final_total ?? inv.total_after_discount ?? 0) + Number(inv.discount_applied ?? inv.discount_amount ?? 0),
    discount_applied: Number(inv.discount_applied ?? inv.discount_amount ?? 0),
    final_total: Number(inv.final_total ?? inv.total_after_discount ?? 0),
    pdf_url: inv.pdf_url,
    sent_at: inv.sent_at,
    created_at: inv.created_at,
  }));
}

export async function generateAndSendInvoice(
  orderId: string,
  discountAmount: number,
  finalTotal: number
): Promise<{ success: boolean; invoiceNumber?: string; message?: string }> {
  const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  if (IS_MOCK_MODE) {
    const orderIdx = mockDispatchedOrders.findIndex((o) => o.order_id === orderId);
    const order = mockDispatchedOrders[orderIdx];
    if (order) {
      mockDispatchedOrders.splice(orderIdx, 1);
    }

    mockInvoices.unshift({
      id: `inv-${Date.now()}`,
      order_id: orderId,
      invoice_number: invoiceNumber,
      order_number: order?.order_number ?? "ORD-2026-001",
      distributor_name: order?.distributor_name ?? "Apex Pharma Distributors",
      subtotal: order?.subtotal ?? finalTotal + discountAmount,
      discount_applied: discountAmount,
      final_total: finalTotal,
      pdf_url: `/invoices/${invoiceNumber}.pdf`,
      sent_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    });

    return { success: true, invoiceNumber };
  }

  const supabase = await createClient();
  const { error: invError } = await supabase.from("invoices").insert({
    order_id: orderId,
    invoice_number: invoiceNumber,
    discount_applied: discountAmount,
    discount_amount: discountAmount,
    final_total: finalTotal,
    total_after_discount: finalTotal,
    sent_at: new Date().toISOString(),
  });

  if (invError) return { success: false, message: invError.message };

  await supabase.from("orders").update({ status: "billed" }).eq("id", orderId);
  return { success: true, invoiceNumber };
}
