import { getDistributors } from "@/services/distributors";
import { PageHeader } from "@/components/page-header";
import { Building2, MessageSquare, ShieldCheck, UserCheck, CheckCircle, XCircle } from "lucide-react";
import { formatCurrency } from "@/lib/format";

export const metadata = {
  title: "Distributors | Medsys",
  description: "Manage registered distributors, credit limits, payment terms, and WhatsApp bot eligibility.",
};

export default async function DistributorsPage() {
  const distributors = await getDistributors();

  const activeDistributors = distributors.filter((d) => d.is_active);

  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeader
        title="Distributors Management"
        description="Only active distributors matching registered WhatsApp numbers can order through the WhatsApp bot (FR-1 to FR-3)."
      />

      {/* Summary stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="rounded-lg bg-primary/10 p-3 text-primary">
            <Building2 className="size-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Distributors</p>
            <p className="text-2xl font-bold">{distributors.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-600">
            <UserCheck className="size-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Active WhatsApp Ordering</p>
            <p className="text-2xl font-bold">{activeDistributors.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="rounded-lg bg-blue-500/10 p-3 text-blue-600">
            <ShieldCheck className="size-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Bot Access Control</p>
            <p className="text-sm font-semibold text-emerald-600">Active (Strict Whitelist)</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-semibold">Registered Wholesalers & Distributors</h2>
          <p className="text-xs text-muted-foreground">
            Deactivated distributors receive an auto-reply directing them to contact the main office (FR-2).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Distributor Name</th>
                <th className="px-6 py-3 font-medium">WhatsApp Number</th>
                <th className="px-6 py-3 font-medium">Contact Person</th>
                <th className="px-6 py-3 font-medium">GSTIN</th>
                <th className="px-6 py-3 font-medium">Credit Limit</th>
                <th className="px-6 py-3 font-medium">Payment Terms</th>
                <th className="px-6 py-3 font-medium">Bot Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {distributors.map((dist) => (
                <tr key={dist.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-foreground">{dist.name}</div>
                    <div className="text-xs text-muted-foreground line-clamp-1">{dist.address ?? "No address recorded"}</div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs font-medium text-foreground">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="size-3.5 text-emerald-600" />
                      {dist.whatsapp_number}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{dist.contact_person ?? "—"}</td>
                  <td className="px-6 py-4 font-mono text-xs text-muted-foreground">{dist.gst_number ?? "—"}</td>
                  <td className="px-6 py-4 font-semibold text-foreground">
                    {formatCurrency(dist.credit_limit)}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground font-medium">
                    {dist.payment_terms_days} Days
                  </td>
                  <td className="px-6 py-4">
                    {dist.is_active ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle className="size-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                        <XCircle className="size-3" /> Deactivated
                      </span>
                    )}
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
