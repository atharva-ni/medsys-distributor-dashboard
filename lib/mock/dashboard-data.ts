// Sample fixtures for local preview while no Supabase project is connected
// yet (see lib/mock-mode.ts). Shapes mirror services/dashboard.ts exactly —
// delete this file once IS_MOCK_MODE is retired.
import type {
  DashboardKpis,
  DayPoint,
  TopMedicine,
  TopDistributor,
  RecentOrder,
  RecentInvoice,
  DashboardNotification,
} from "@/services/dashboard";

function isoDaysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export const mockKpis: DashboardKpis = {
  todaysOrders: 18,
  pendingOrders: 5,
  confirmedOrders: 12,
  dispatchedOrders: 7,
  deliveredOrders: 142,
  todaysRevenue: 84250,
  pendingBilling: 9,
  lowStockMedicines: 3,
};

export const mockOrdersTrend: DayPoint[] = [22, 19, 25, 17, 30, 21, 18].map(
  (value, i) => ({ date: isoDaysAgo(6 - i).slice(0, 10), value })
);

export const mockRevenueTrend: DayPoint[] = Array.from(
  { length: 30 },
  (_, i) => ({
    date: isoDaysAgo(29 - i).slice(0, 10),
    value: Math.round(40000 + Math.sin(i / 3) * 15000 + i * 900),
  })
);

export const mockTopMedicines: TopMedicine[] = [
  { name: "Paracetamol 500mg", quantity: 4200 },
  { name: "Azithromycin 500mg", quantity: 2850 },
  { name: "Amoxicillin 250mg", quantity: 2310 },
  { name: "ORS Sachet", quantity: 1890 },
  { name: "Cetirizine 10mg", quantity: 1420 },
];

export const mockTopDistributors: TopDistributor[] = [
  { name: "Test Distributor", total: 312000 },
  { name: "Shree Medical Agencies", total: 268500 },
  { name: "Apex Pharma Distributors", total: 221000 },
  { name: "Rajlaxmi Enterprises", total: 178400 },
  { name: "Sunrise Drug House", total: 142900 },
];

export const mockRecentOrders: RecentOrder[] = [
  { id: "1", order_number: "ORD-1042", distributor_name: "Test Distributor", total: 8450, status: "confirmed", created_at: isoDaysAgo(0) },
  { id: "2", order_number: "ORD-1041", distributor_name: "Shree Medical Agencies", total: 12300, status: "dispatched", created_at: isoDaysAgo(0) },
  { id: "3", order_number: "ORD-1040", distributor_name: "Apex Pharma Distributors", total: 5600, status: "delivered", created_at: isoDaysAgo(1) },
  { id: "4", order_number: "ORD-1039", distributor_name: "Rajlaxmi Enterprises", total: 9900, status: "billed", created_at: isoDaysAgo(1) },
  { id: "5", order_number: "ORD-1038", distributor_name: "Sunrise Drug House", total: 3200, status: "cancelled", created_at: isoDaysAgo(2) },
];

export const mockRecentInvoices: RecentInvoice[] = [
  { id: "1", invoice_number: "INV-5041", total_after_discount: 9900, sent_at: isoDaysAgo(1), created_at: isoDaysAgo(1) },
  { id: "2", invoice_number: "INV-5040", total_after_discount: 5600, sent_at: null, created_at: isoDaysAgo(1) },
  { id: "3", invoice_number: "INV-5039", total_after_discount: 15200, sent_at: isoDaysAgo(2), created_at: isoDaysAgo(2) },
  { id: "4", invoice_number: "INV-5038", total_after_discount: 7100, sent_at: null, created_at: isoDaysAgo(3) },
];

export const mockRecentDispatches: RecentOrder[] = [
  { id: "2", order_number: "ORD-1041", distributor_name: "Shree Medical Agencies", total: 12300, status: "dispatched", created_at: isoDaysAgo(0) },
  { id: "6", order_number: "ORD-1037", distributor_name: "Apex Pharma Distributors", total: 6700, status: "dispatched", created_at: isoDaysAgo(1) },
  { id: "7", order_number: "ORD-1035", distributor_name: "Test Distributor", total: 4100, status: "dispatched", created_at: isoDaysAgo(2) },
];

export const mockNotifications: DashboardNotification[] = [
  { id: "low-stock", type: "low_stock", message: "3 medicine(s) below the low-stock threshold", created_at: isoDaysAgo(0) },
  { id: "order-1", type: "new_order", message: "New order ORD-1042 placed", created_at: isoDaysAgo(0) },
  { id: "invoice-2", type: "invoice_pending", message: "Invoice INV-5040 not yet sent to distributor", created_at: isoDaysAgo(1) },
  { id: "print-1", type: "print_failed", message: "Print job failed for an order", created_at: isoDaysAgo(1) },
];
