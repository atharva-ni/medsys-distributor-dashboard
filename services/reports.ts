export interface PerformanceMetrics {
  botOnlySuccessRate: number; // percentage of orders confirmed by bot without staff takeover
  avgPrintDelaySeconds: number; // target < 30 sec
  avgInvoiceFulfillmentHours: number;
  totalOrdersThisMonth: number;
  totalRevenueThisMonth: number;
  pricingDiscrepanciesBlocked: number;
}

export async function getPerformanceMetrics(): Promise<PerformanceMetrics> {
  return {
    botOnlySuccessRate: 94.2,
    avgPrintDelaySeconds: 12.4,
    avgInvoiceFulfillmentHours: 1.8,
    totalOrdersThisMonth: 148,
    totalRevenueThisMonth: 485200.0,
    pricingDiscrepanciesBlocked: 36,
  };
}
