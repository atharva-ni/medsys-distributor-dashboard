import { getPerformanceMetrics } from "@/services/reports";
import { PageHeader } from "@/components/page-header";
import { BarChart3, TrendingUp, Zap, Clock, ShieldCheck, DollarSign } from "lucide-react";
import { formatCurrency } from "@/lib/format";

export const metadata = {
  title: "Reports & Analytics | Medsys",
  description: "Performance metrics, automated ordering efficiency, and print speeds.",
};

export default async function ReportsPage() {
  const metrics = await getPerformanceMetrics();

  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeader
        title="Business Reports & Success Metrics"
        description="Track automated order fulfillment rates, print delivery speeds, and revenue performance (PRD Section 10)."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col justify-between rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase">Zero-Touch Orders</span>
            <Zap className="size-5 text-amber-500" />
          </div>
          <div className="mt-3">
            <p className="text-3xl font-extrabold text-foreground">{metrics.botOnlySuccessRate}%</p>
            <p className="text-xs text-emerald-600 mt-1 font-medium">Placed without staff intervention</p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase">Avg Print Speed</span>
            <Clock className="size-5 text-blue-500" />
          </div>
          <div className="mt-3">
            <p className="text-3xl font-extrabold text-foreground">{metrics.avgPrintDelaySeconds}s</p>
            <p className="text-xs text-muted-foreground mt-1">Target: &lt; 30s from confirmation</p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase">Monthly Volume</span>
            <TrendingUp className="size-5 text-emerald-500" />
          </div>
          <div className="mt-3">
            <p className="text-3xl font-extrabold text-foreground">{metrics.totalOrdersThisMonth}</p>
            <p className="text-xs text-muted-foreground mt-1">Confirmed WhatsApp orders</p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase">Pricing Disputes Saved</span>
            <ShieldCheck className="size-5 text-purple-500" />
          </div>
          <div className="mt-3">
            <p className="text-3xl font-extrabold text-foreground">{metrics.pricingDiscrepanciesBlocked}</p>
            <p className="text-xs text-emerald-600 mt-1 font-medium">Prevented via automated lookups</p>
          </div>
        </div>
      </div>

      {/* Revenue Breakdown */}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
          <BarChart3 className="size-5 text-primary" /> Monthly Revenue Breakdown
        </h2>
        <div className="flex items-baseline gap-3">
          <span className="text-4xl font-extrabold text-foreground">
            {formatCurrency(metrics.totalRevenueThisMonth)}
          </span>
          <span className="text-sm font-semibold text-emerald-600">+18.4% vs last month</span>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Automated pricing snapshotting guarantees 100% auditability and eliminates manual billing errors.
        </p>
      </div>
    </div>
  );
}
