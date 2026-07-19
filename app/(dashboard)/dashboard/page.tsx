import {
  ShoppingCart,
  Clock,
  CheckCircle2,
  Truck,
  PackageCheck,
  IndianRupee,
  Receipt,
  PackageX,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { ChartCard } from "@/components/chart-card";
import { ErrorState } from "@/components/error-state";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { NotificationsPanel } from "@/components/dashboard/notifications-panel";
import { OrdersTrendChart } from "@/components/dashboard/orders-trend-chart";
import { RevenueTrendChart } from "@/components/dashboard/revenue-trend-chart";
import { TopMedicinesChart } from "@/components/dashboard/top-medicines-chart";
import { TopDistributorsChart } from "@/components/dashboard/top-distributors-chart";
import { formatCurrency, formatNumber } from "@/lib/format";
import {
  getDashboardKpis,
  getOrdersLast7Days,
  getRevenueLast30Days,
  getTopMedicines,
  getTopDistributors,
  getRecentOrders,
  getRecentInvoices,
  getRecentDispatches,
  getDashboardNotifications,
} from "@/services/dashboard";

export default async function DashboardPage() {
  let data;
  try {
    data = await Promise.all([
      getDashboardKpis(),
      getOrdersLast7Days(),
      getRevenueLast30Days(),
      getTopMedicines(),
      getTopDistributors(),
      getRecentOrders(),
      getRecentInvoices(),
      getRecentDispatches(),
      getDashboardNotifications(),
    ]);
  } catch {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Dashboard"
          description="Overview of today's orders, revenue and inventory."
        />
        <ErrorState description="Couldn't load dashboard data from Supabase. Check your connection and environment variables." />
      </div>
    );
  }

  const [
    kpis,
    ordersTrend,
    revenueTrend,
    topMedicines,
    topDistributors,
    recentOrders,
    recentInvoices,
    recentDispatches,
    notifications,
  ] = data;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="Overview of today's orders, revenue and inventory."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Today's Orders"
          value={formatNumber(kpis.todaysOrders)}
          icon={ShoppingCart}
        />
        <StatCard
          label="Pending Orders"
          value={formatNumber(kpis.pendingOrders)}
          icon={Clock}
          tone="warning"
        />
        <StatCard
          label="Confirmed Orders"
          value={formatNumber(kpis.confirmedOrders)}
          icon={CheckCircle2}
        />
        <StatCard
          label="Dispatched Orders"
          value={formatNumber(kpis.dispatchedOrders)}
          icon={Truck}
        />
        <StatCard
          label="Delivered Orders"
          value={formatNumber(kpis.deliveredOrders)}
          icon={PackageCheck}
          tone="success"
        />
        <StatCard
          label="Today's Revenue"
          value={formatCurrency(kpis.todaysRevenue)}
          icon={IndianRupee}
          tone="success"
        />
        <StatCard
          label="Pending Billing"
          value={formatNumber(kpis.pendingBilling)}
          icon={Receipt}
          tone="warning"
        />
        <StatCard
          label="Low Stock Medicines"
          value={formatNumber(kpis.lowStockMedicines)}
          icon={PackageX}
          tone="danger"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Orders — Last 7 Days">
          <OrdersTrendChart data={ordersTrend} />
        </ChartCard>
        <ChartCard title="Revenue — Last 30 Days">
          <RevenueTrendChart data={revenueTrend} />
        </ChartCard>
        <ChartCard
          title="Top Selling Medicines"
          description="By units sold, last 30 days"
        >
          {topMedicines.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No order data in the last 30 days.
            </p>
          ) : (
            <TopMedicinesChart data={topMedicines} />
          )}
        </ChartCard>
        <ChartCard
          title="Top Distributors"
          description="By revenue, last 30 days"
        >
          {topDistributors.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No order data in the last 30 days.
            </p>
          ) : (
            <TopDistributorsChart data={topDistributors} />
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentActivity
            recentOrders={recentOrders}
            recentInvoices={recentInvoices}
            recentDispatches={recentDispatches}
          />
        </div>
        <NotificationsPanel notifications={notifications} />
      </div>
    </div>
  );
}
