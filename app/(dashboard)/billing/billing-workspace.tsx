"use client";

import { useState } from "react";
import type { DispatchedOrderForBilling, BillingInvoiceRecord } from "@/lib/mock/billing";
import { generateAndSendInvoiceAction } from "./actions";
import { formatCurrency } from "@/lib/format";
import { Receipt, Send, CheckCircle2, FileText, ArrowRight } from "lucide-react";

export function BillingWorkspace({
  initialOrders,
  initialInvoices,
}: {
  initialOrders: DispatchedOrderForBilling[];
  initialInvoices: BillingInvoiceRecord[];
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [invoices, setInvoices] = useState(initialInvoices);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialOrders[0]?.order_id ?? null
  );
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedOrder = orders.find((o) => o.order_id === selectedOrderId);

  const finalTotal = selectedOrder
    ? Math.max(0, selectedOrder.subtotal - discountAmount)
    : 0;

  async function handleGenerateInvoice() {
    if (!selectedOrder) return;
    setIsProcessing(true);

    try {
      const res = await generateAndSendInvoiceAction(selectedOrder.order_id, discountAmount, finalTotal);

      if (res.success && res.invoiceNumber) {
        setOrders((prev) => prev.filter((o) => o.order_id !== selectedOrder.order_id));
        setInvoices((prev) => [
          {
            id: `inv-${Date.now()}`,
            order_id: selectedOrder.order_id,
            invoice_number: res.invoiceNumber!,
            order_number: selectedOrder.order_number,
            distributor_name: selectedOrder.distributor_name,
            subtotal: selectedOrder.subtotal,
            discount_applied: discountAmount,
            final_total: finalTotal,
            pdf_url: `/invoices/${res.invoiceNumber}.pdf`,
            sent_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setSelectedOrderId(null);
        setDiscountAmount(0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Dispatched Orders Ready for Billing */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <div className="border-b px-5 py-3.5 flex items-center justify-between">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Receipt className="size-4 text-primary" /> Dispatched Orders Ready for Billing ({orders.length})
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              <CheckCircle2 className="size-8 mx-auto mb-2 text-emerald-500" />
              All dispatched orders have been billed and invoiced!
            </div>
          ) : (
            <div className="divide-y divide-border">
              {orders.map((order) => {
                const isSelected = order.order_id === selectedOrderId;
                return (
                  <div
                    key={order.order_id}
                    onClick={() => {
                      setSelectedOrderId(order.order_id);
                      setDiscountAmount(
                        order.entitled_discount?.type === "percentage"
                          ? (order.subtotal * order.entitled_discount.value) / 100
                          : order.entitled_discount?.value ?? 0
                      );
                    }}
                    className={`p-4 cursor-pointer transition-colors flex items-center justify-between ${
                      isSelected
                        ? "bg-primary/10 border-l-4 border-primary"
                        : "hover:bg-muted/40"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-foreground">
                          {order.order_number}
                        </span>
                        <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-600">
                          Dispatched
                        </span>
                      </div>
                      <p className="text-sm font-medium text-foreground mt-1">
                        {order.distributor_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Dispatched: {new Date(order.dispatched_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-base font-bold text-foreground">
                        {formatCurrency(order.subtotal)}
                      </p>
                      <span className="text-xs text-primary font-medium inline-flex items-center gap-1">
                        Select Order <ArrowRight className="size-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Generated Invoices Archive */}
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <div className="border-b px-5 py-3.5">
            <h3 className="text-sm font-semibold">Recent Final Invoices ({invoices.length})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">Invoice No.</th>
                  <th className="px-4 py-2 font-medium">Distributor</th>
                  <th className="px-4 py-2 font-medium">Discount</th>
                  <th className="px-4 py-2 font-medium">Final Amount</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-muted/30">
                    <td className="px-4 py-2.5 font-mono font-bold">{inv.invoice_number}</td>
                    <td className="px-4 py-2.5">{inv.distributor_name}</td>
                    <td className="px-4 py-2.5 text-emerald-600 font-medium">
                      -{formatCurrency(inv.discount_applied)}
                    </td>
                    <td className="px-4 py-2.5 font-bold">{formatCurrency(inv.final_total)}</td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                        <CheckCircle2 className="size-3" /> Sent via WA
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right Column: Invoice Construction Panel */}
      <div className="lg:col-span-5">
        <div className="sticky top-6 rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-5">
          <h2 className="text-lg font-bold border-b pb-3 flex items-center gap-2">
            <FileText className="size-5 text-primary" /> Invoice Generator & WhatsApp Delivery
          </h2>

          {selectedOrder ? (
            <div className="flex flex-col gap-4">
              <div className="rounded-lg bg-muted p-4 space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Order Reference</span>
                  <span className="font-mono font-bold text-foreground">{selectedOrder.order_number}</span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Distributor</span>
                  <span className="font-semibold text-foreground">{selectedOrder.distributor_name}</span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>WhatsApp Target</span>
                  <span className="font-mono text-foreground">{selectedOrder.whatsapp_number}</span>
                </div>
              </div>

              {/* Subtotal & Discount Calculation */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm font-medium">
                  <span>Order Subtotal:</span>
                  <span>{formatCurrency(selectedOrder.subtotal)}</span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                    <span>Accountant Manual Discount (FR-28)</span>
                    <span className="text-xs font-normal text-emerald-600">
                      {selectedOrder.entitled_discount
                        ? `Entitled: ${selectedOrder.entitled_discount.value}${selectedOrder.entitled_discount.type === "percentage" ? "%" : "₹"}`
                        : "No automatic discount"}
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max={selectedOrder.subtotal}
                      value={discountAmount}
                      onChange={(e) => setDiscountAmount(Number(e.target.value))}
                      className="w-full rounded-lg border bg-background px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Enter discount amount"
                    />
                    <div className="absolute right-3 top-2.5 text-xs text-muted-foreground">₹</div>
                  </div>
                </div>

                <div className="border-t pt-3 flex justify-between items-baseline">
                  <span className="text-base font-bold">Final Billed Total:</span>
                  <span className="text-2xl font-extrabold text-primary">
                    {formatCurrency(finalTotal)}
                  </span>
                </div>
              </div>

              <button
                onClick={handleGenerateInvoice}
                disabled={isProcessing}
                className="mt-2 w-full rounded-lg bg-emerald-600 py-3 px-4 text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="size-4" />
                {isProcessing ? "Generating PDF & Sending WhatsApp..." : "Generate PDF Invoice & Send over WhatsApp"}
              </button>
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground text-sm">
              Select an order from the list to construct and issue the final PDF invoice.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
