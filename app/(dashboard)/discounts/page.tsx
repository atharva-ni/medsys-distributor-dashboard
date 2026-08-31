import { getDistributorDiscounts } from "@/services/discounts";
import { PageHeader } from "@/components/page-header";
import { Building2, AlertCircle, FileText } from "lucide-react";
import { formatCurrency } from "@/lib/format";

export const metadata = {
  title: "Distributor Discounts | Medsys",
  description: "Reference discount rate entitlements per distributor.",
};

export default async function DiscountsPage() {
  const discounts = await getDistributorDiscounts();

  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeader
        title="Distributor Reference Discounts"
        description="Reference record of distributor discount entitlements (FR-11). Discounts are NOT auto-applied by the bot; the accountant manually applies them when issuing final invoices (FR-12)."
      />

      <div className="rounded-lg border bg-amber-500/10 p-4 text-amber-800 dark:text-amber-300 text-sm flex items-start gap-3">
        <AlertCircle className="size-5 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">PRD Decision (FR-12): </span>
          Discounts are strictly reference rules. The accountant reviews these entitlements on the Billing page when generating the final PDF invoice after dispatch.
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-semibold">Distributor Discount Entitlements</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Distributor Name</th>
                <th className="px-6 py-3 font-medium">Discount Type</th>
                <th className="px-6 py-3 font-medium">Entitlement Value</th>
                <th className="px-6 py-3 font-medium">Policy Notes / Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {discounts.map((disc) => (
                <tr key={disc.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-semibold text-foreground">
                    <div className="flex items-center gap-2">
                      <Building2 className="size-4 text-muted-foreground" />
                      {disc.distributor_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 uppercase font-mono text-xs font-semibold text-foreground">
                    {disc.discount_type}
                  </td>
                  <td className="px-6 py-4 font-bold text-foreground text-base">
                    {disc.discount_type === "percentage"
                      ? `${disc.discount_value}%`
                      : formatCurrency(disc.discount_value)}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">
                    <div className="flex items-center gap-1.5">
                      <FileText className="size-3.5 text-muted-foreground" />
                      {disc.notes ?? "Standard agreement discount"}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
