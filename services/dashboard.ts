import { createClient } from "@/lib/supabase/server";
import { todayRange, daysAgoRange, bucketByDay } from "@/lib/date-range";
import { LOW_STOCK_THRESHOLD } from "@/constants/thresholds";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import {
  mockKpis,
  mockOrdersTrend,
  mockRevenueTrend,
  mockTopMedicines,
  mockTopDistributors,
  mockRecentOrders,
  mockRecentInvoices,
  mockRecentDispatches,
  mockNotifications,
} from "@/lib/mock/dashboard-data";

export interface DashboardKpis {
  todaysOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  dispatchedOrders: number;
  deliveredOrders: number;
  todaysRevenue: number;
  pendingBilling: number;
  lowStockMedicines: number;
}

export async function getDashboardKpis(): Promise<DashboardKpis> {
  if (IS_MOCK_MODE) return mockKpis;

  const supabase = await createClient();
  const today = todayRange();

  const [
    todaysOrders,
    pendingOrders,
    confirmedOrders,
    dispatchedOrders,
    deliveredOrders,
    todaysInvoices,
    invoicedOrderIds,
    lowStock,
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .gte("created_at", today.start)
      .lt("created_at", today.end),
    supabase
      .from("bot_order_drafts")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending_confirmation"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "confirmed"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "dispatched"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "delivered"),
    supabase
      .from("invoices")
      .select("total_after_discount")
      .gte("created_at", today.start)
      .lt("created_at", today.end),
    supabase.from("invoices").select("order_id"),
    supabase.from("available_stock").select("medicine_id, available_qty"),
  ]);

  const todaysRevenue = (todaysInvoices.data ?? []).reduce(
    (sum, row) => sum + Number(row.total_after_discount),
    0
  );

  const invoicedIds = new Set(
    (invoicedOrderIds.data ?? []).map((row) => row.order_id)
  );

  let pendingBilling = 0;
  if (invoicedIds.size === 0) {
    const { count } = await supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .neq("status", "cancelled");
    pendingBilling = count ?? 0;
  } else {
    const { data } = await supabase
      .from("orders")
      .select("id, status")
      .neq("status", "cancelled");
    pendingBilling = (data ?? []).filter(
      (order) => !invoicedIds.has(order.id)
    ).length;
  }

  const stockByMedicine = new Map<string, number>();
  for (const row of lowStock.data ?? []) {
    stockByMedicine.set(row.medicine_id, Number(row.available_qty));
  }
  const { data: activeMedicines } = await supabase
    .from("medicines")
    .select("id")
    .eq("is_active", true);
  const lowStockMedicines = (activeMedicines ?? []).filter(
    (medicine) => (stockByMedicine.get(medicine.id) ?? 0) < LOW_STOCK_THRESHOLD
  ).length;

  return {
    todaysOrders: todaysOrders.count ?? 0,
    pendingOrders: pendingOrders.count ?? 0,
    confirmedOrders: confirmedOrders.count ?? 0,
    dispatchedOrders: dispatchedOrders.count ?? 0,
    deliveredOrders: deliveredOrders.count ?? 0,
    todaysRevenue,
    pendingBilling,
    lowStockMedicines,
  };
}

export interface DayPoint {
  date: string;
  value: number;
}

export async function getOrdersLast7Days(): Promise<DayPoint[]> {
  if (IS_MOCK_MODE) return mockOrdersTrend;

  const supabase = await createClient();
  const range = daysAgoRange(6);
  const { data } = await supabase
    .from("orders")
    .select("created_at")
    .gte("created_at", range.start);

  return bucketByDay(data ?? [], (row) => row.created_at, () => 1, 7);
}

export async function getRevenueLast30Days(): Promise<DayPoint[]> {
  if (IS_MOCK_MODE) return mockRevenueTrend;

  const supabase = await createClient();
  const range = daysAgoRange(29);
  const { data } = await supabase
    .from("invoices")
    .select("created_at, total_after_discount")
    .gte("created_at", range.start);

  return bucketByDay(
    data ?? [],
    (row) => row.created_at,
    (row) => Number(row.total_after_discount),
    30
  );
}

export interface TopMedicine {
  name: string;
  quantity: number;
}

export async function getTopMedicines(limit = 5): Promise<TopMedicine[]> {
  if (IS_MOCK_MODE) return mockTopMedicines.slice(0, limit);

  const supabase = await createClient();
  const range = daysAgoRange(30);

  const { data: recentOrders } = await supabase
    .from("orders")
    .select("id")
    .gte("created_at", range.start);

  const orderIds = (recentOrders ?? []).map((o) => o.id);
  if (orderIds.length === 0) return [];

  const { data: items } = await supabase
    .from("order_items")
    .select("medicine_name, quantity")
    .in("order_id", orderIds);

  const totals = new Map<string, number>();
  for (const item of items ?? []) {
    totals.set(
      item.medicine_name,
      (totals.get(item.medicine_name) ?? 0) + Number(item.quantity)
    );
  }

  return Array.from(totals.entries())
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, limit);
}

export interface TopDistributor {
  name: string;
  total: number;
}

export async function getTopDistributors(limit = 5): Promise<TopDistributor[]> {
  if (IS_MOCK_MODE) return mockTopDistributors.slice(0, limit);

  const supabase = await createClient();
  const range = daysAgoRange(30);

  const { data: orders } = await supabase
    .from("orders")
    .select("distributor_id, total")
    .gte("created_at", range.start);

  if (!orders || orders.length === 0) return [];

  const totals = new Map<string, number>();
  for (const order of orders) {
    totals.set(
      order.distributor_id,
      (totals.get(order.distributor_id) ?? 0) + Number(order.total)
    );
  }

  const distributorIds = Array.from(totals.keys());
  const { data: distributors } = await supabase
    .from("distributors")
    .select("id, name")
    .in("id", distributorIds);

  const nameById = new Map(
    (distributors ?? []).map((d) => [d.id, d.name] as const)
  );

  return Array.from(totals.entries())
    .map(([id, total]) => ({ name: nameById.get(id) ?? "Unknown", total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

export interface RecentOrder {
  id: string;
  order_number: string;
  distributor_name: string;
  total: number;
  status: string;
  created_at: string;
}

export async function getRecentOrders(limit = 5): Promise<RecentOrder[]> {
  if (IS_MOCK_MODE) return mockRecentOrders.slice(0, limit);

  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, distributor_id, total, status, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (!data || data.length === 0) return [];

  const distributorIds = Array.from(new Set(data.map((o) => o.distributor_id)));
  const { data: distributors } = await supabase
    .from("distributors")
    .select("id, name")
    .in("id", distributorIds);
  const nameById = new Map(
    (distributors ?? []).map((d) => [d.id, d.name] as const)
  );

  return data.map((order) => ({
    id: order.id,
    order_number: order.order_number,
    distributor_name: nameById.get(order.distributor_id) ?? "Unknown",
    total: Number(order.total),
    status: order.status,
    created_at: order.created_at,
  }));
}

export interface RecentInvoice {
  id: string;
  invoice_number: string;
  total_after_discount: number;
  sent_at: string | null;
  created_at: string;
}

export async function getRecentInvoices(limit = 5): Promise<RecentInvoice[]> {
  if (IS_MOCK_MODE) return mockRecentInvoices.slice(0, limit);

  const supabase = await createClient();
  const { data } = await supabase
    .from("invoices")
    .select("id, invoice_number, total_after_discount, sent_at, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data ?? []).map((invoice) => ({
    ...invoice,
    total_after_discount: Number(invoice.total_after_discount),
  }));
}

export async function getRecentDispatches(limit = 5): Promise<RecentOrder[]> {
  if (IS_MOCK_MODE) return mockRecentDispatches.slice(0, limit);

  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, distributor_id, total, status, created_at")
    .eq("status", "dispatched")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (!data || data.length === 0) return [];

  const distributorIds = Array.from(new Set(data.map((o) => o.distributor_id)));
  const { data: distributors } = await supabase
    .from("distributors")
    .select("id, name")
    .in("id", distributorIds);
  const nameById = new Map(
    (distributors ?? []).map((d) => [d.id, d.name] as const)
  );

  return data.map((order) => ({
    id: order.id,
    order_number: order.order_number,
    distributor_name: nameById.get(order.distributor_id) ?? "Unknown",
    total: Number(order.total),
    status: order.status,
    created_at: order.created_at,
  }));
}

export interface DashboardNotification {
  id: string;
  type: "low_stock" | "new_order" | "invoice_pending" | "print_failed";
  message: string;
  created_at: string;
}

export async function getDashboardNotifications(): Promise<
  DashboardNotification[]
> {
  if (IS_MOCK_MODE) return mockNotifications;

  const supabase = await createClient();
  const today = todayRange();

  const [lowStock, newOrders, pendingInvoices, failedPrints] =
    await Promise.all([
      supabase.from("available_stock").select("medicine_id, available_qty"),
      supabase
        .from("orders")
        .select("id, order_number, created_at")
        .gte("created_at", today.start)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("invoices")
        .select("id, invoice_number, created_at")
        .is("sent_at", null)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("print_jobs")
        .select("id, order_id, created_at")
        .eq("status", "failed")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const notifications: DashboardNotification[] = [];

  const lowStockIds = (lowStock.data ?? [])
    .filter((row) => Number(row.available_qty) < LOW_STOCK_THRESHOLD)
    .map((row) => row.medicine_id);
  if (lowStockIds.length > 0) {
    notifications.push({
      id: "low-stock",
      type: "low_stock",
      message: `${lowStockIds.length} medicine(s) below the low-stock threshold`,
      created_at: new Date().toISOString(),
    });
  }

  for (const order of newOrders.data ?? []) {
    notifications.push({
      id: `order-${order.id}`,
      type: "new_order",
      message: `New order ${order.order_number} placed`,
      created_at: order.created_at,
    });
  }

  for (const invoice of pendingInvoices.data ?? []) {
    notifications.push({
      id: `invoice-${invoice.id}`,
      type: "invoice_pending",
      message: `Invoice ${invoice.invoice_number} not yet sent to distributor`,
      created_at: invoice.created_at,
    });
  }

  for (const job of failedPrints.data ?? []) {
    notifications.push({
      id: `print-${job.id}`,
      type: "print_failed",
      message: `Print job failed for an order`,
      created_at: job.created_at,
    });
  }

  return notifications
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 8);
}
