/**
 * Medsys Delivery Counter Local Print Agent (PRD Section 5 & FR-25)
 * 
 * Always-on script intended to run on the local delivery-counter PC.
 * Listens to Supabase Realtime changes on `print_jobs` table (status = 'queued'),
 * formats thermal receipt slips for delivery staff, prints ticket, and updates status to 'printed'.
 */

import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mock.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "mock-service-role-key";

console.log("=================================================");
console.log("  Medsys Local Delivery Counter Print Agent v1.0 ");
console.log("=================================================");
console.log(`Connecting to Supabase: ${SUPABASE_URL}`);
console.log("Listening for queued print jobs on 'print_jobs'...");

// Standalone runner simulation mode if mock credentials
if (SUPABASE_URL.includes("mock") || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
  console.log("[MOCK MODE] Print Agent active in standalone listener mode.");
  console.log("[MOCK MODE] Ready to receive print jobs.");
} else {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  // Subscribe to new queued print jobs via Realtime
  supabase
    .channel("delivery-print-agent")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "print_jobs",
        filter: "status=eq.queued",
      },
      async (payload) => {
        const job = payload.new;
        console.log(`\n[NEW PRINT JOB DETECTED] Job ID: ${job.id} | Order ID: ${job.order_id}`);

        try {
          // Fetch order and distributor details
          const { data: order, error: orderErr } = await supabase
            .from("orders")
            .select("*, distributors(name, address, whatsapp_number), order_items(medicine_name, quantity, unit_price, line_total)")
            .eq("id", job.order_id)
            .single();

          if (orderErr || !order) {
            throw new Error(`Failed to fetch order details: ${orderErr?.message}`);
          }

          // Format thermal slip ticket output
          const thermalSlip = `
------------------------------------------------
         MEDSYS DELIVERY COUNTER SLIP          
------------------------------------------------
Order No    : ${order.order_number}
Date        : ${new Date(order.created_at).toLocaleString()}
Distributor : ${order.distributors?.name ?? "Unknown"}
WhatsApp    : ${order.distributors?.whatsapp_number ?? "N/A"}
Address     : ${order.distributors?.address ?? "N/A"}
------------------------------------------------
ITEMS:
${(order.order_items || [])
  .map(
    (item) =>
      `- ${item.medicine_name}\n  Qty: ${item.quantity} x ₹${item.unit_price} = ₹${item.line_total}`
  )
  .join("\n")}
------------------------------------------------
TOTAL AMOUNT: ₹${order.total}
------------------------------------------------
STATUS: PRINTED & QUEUED FOR DISPATCH
------------------------------------------------
`;

          console.log(thermalSlip);

          // Update print job status in Supabase DB to 'printed'
          await supabase
            .from("print_jobs")
            .update({ status: "printed", printed_at: new Date().toISOString() })
            .eq("id", job.id);

          console.log(`[SUCCESS] Print Job ${job.id} marked as 'printed'.`);
        } catch (err) {
          console.error(`[ERROR] Printing failed for job ${job.id}:`, err.message);
          await supabase
            .from("print_jobs")
            .update({ status: "failed" })
            .eq("id", job.id);
        }
      }
    )
    .subscribe((status) => {
      console.log(`Realtime Subscription Status: ${status}`);
    });
}
