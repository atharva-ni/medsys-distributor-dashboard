import { getDistributorPricing } from "@/services/pricing";
import { PageHeader } from "@/components/page-header";
import { Tags, TrendingDown, Building2, Pill } from "lucide-react";
import { formatCurrency } from "@/lib/format";

export const metadata = {
  title: "Distributor Pricing | Medsys",
  description: "Set distributor-specific medicine price overrides.",
};

export default async function PricingPage() {
  const pricingList = await getDistributorPricing();

  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeader
        title="Distributor Specific Pricing Overrides"
        description="Admin/Sales can set custom medicine rates per distributor (FR-9, FR-10). If no custom price exists, catalog base price is used."
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Configured Pricing Overrides ({pricingList.length})</h2>
            <p className="text-xs text-muted-foreground">
              Every confirmed order item snapshots the price actually charged (FR-13) so future price changes do not affect historical orders.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Distributor</th>
                <th className="px-6 py-3 font-medium">Medicine</th>
                <th className="px-6 py-3 font-medium">Catalog Base Price</th>
                <th className="px-6 py-3 font-medium">Custom Distributor Price</th>
                <th className="px-6 py-3 font-medium">Discount Savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pricingList.map((row) => {
                const diff = row.base_price - row.price;
                const savingsPct = row.base_price > 0 ? ((diff / row.base_price) * 100).toFixed(1) : "0";
                return (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-foreground">
                      <div className="flex items-center gap-2">
                        <Building2 className="size-4 text-muted-foreground" />
                        {row.distributor_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-foreground font-medium">
                      <div className="flex items-center gap-2">
                        <Pill className="size-4 text-muted-foreground" />
                        {row.medicine_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground font-medium line-through">
                      {formatCurrency(row.base_price)}
                    </td>
                    <td className="px-6 py-4 font-bold text-emerald-600 dark:text-emerald-400 text-base">
                      {formatCurrency(row.price)}
                    </td>
                    <td className="px-6 py-4">
                      {diff > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <TrendingDown className="size-3" /> Save {savingsPct}% ({formatCurrency(diff)})
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Standard Rate</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
