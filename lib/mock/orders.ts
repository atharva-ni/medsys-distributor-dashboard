import type { OrderListItem } from "@/services/orders";

function isoDaysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

const DISTRIBUTORS = [
  "Test Distributor",
  "Shree Medical Agencies",
  "Apex Pharma Distributors",
  "Rajlaxmi Enterprises",
  "Sunrise Drug House",
];

const STATUSES: OrderListItem["status"][] = [
  "confirmed",
  "dispatched",
  "billed",
  "delivered",
  "cancelled",
];

const INVOICE_STATUSES: OrderListItem["invoice_status"][] = [
  "pending",
  "generated",
  "sent",
];

const PRINT_STATUSES: OrderListItem["print_status"][] = [
  "pending",
  "printed",
  "failed",
];

export const mockOrders: OrderListItem[] = Array.from(
  { length: 24 },
  (_, i) => ({
    id: String(i + 1),
    order_number: `ORD-${1050 - i}`,
    distributor_name: DISTRIBUTORS[i % DISTRIBUTORS.length],
    created_at: isoDaysAgo(i),
    item_count: 2 + (i % 5),
    total: 3200 + i * 540,
    status: STATUSES[i % STATUSES.length],
    invoice_status: INVOICE_STATUSES[i % INVOICE_STATUSES.length],
    print_status: PRINT_STATUSES[i % PRINT_STATUSES.length],
  })
);
