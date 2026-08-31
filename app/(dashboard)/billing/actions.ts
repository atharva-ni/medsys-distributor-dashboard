"use server";

import { generateAndSendInvoice as generateInvoiceService } from "@/services/billing";

export async function generateAndSendInvoiceAction(
  orderId: string,
  discountAmount: number,
  finalTotal: number
) {
  return generateInvoiceService(orderId, discountAmount, finalTotal);
}
