import { getMedicines } from "@/services/medicines";
import { PageHeader } from "@/components/page-header";
import { Pill, Plus, CheckCircle, ShieldAlert } from "lucide-react";
import { formatCurrency } from "@/lib/format";

export const metadata = {
  title: "Medicine Catalog | Medsys",
  description: "Manage medicines, base prices, HSN codes, and prescription flags.",
};

export default async function MedicinesPage() {
  const medicines = await getMedicines();

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Medicine Catalog"
          description="Manage catalog medicines, generic titles, HSN codes, and standard base prices."
        />
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Catalog Medicines ({medicines.length})</h2>
            <p className="text-xs text-muted-foreground">
              Base catalog pricing applies automatically if no distributor override is configured.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Medicine & Manufacturer</th>
                <th className="px-6 py-3 font-medium">Generic Name</th>
                <th className="px-6 py-3 font-medium">Packaging Unit</th>
                <th className="px-6 py-3 font-medium">HSN Code</th>
                <th className="px-6 py-3 font-medium">Base Price</th>
                <th className="px-6 py-3 font-medium">Prescription</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {medicines.map((med) => (
                <tr key={med.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-foreground">{med.name}</div>
                    <div className="text-xs text-muted-foreground">{med.manufacturer ?? "Generic"}</div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{med.generic_name ?? "—"}</td>
                  <td className="px-6 py-4 font-medium">{med.unit ?? "Strip"}</td>
                  <td className="px-6 py-4 font-mono text-xs text-muted-foreground">{med.hsn_code ?? "3004"}</td>
                  <td className="px-6 py-4 font-bold text-foreground">
                    {formatCurrency(med.base_price)}
                  </td>
                  <td className="px-6 py-4">
                    {med.requires_prescription ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                        <ShieldAlert className="size-3" /> Rx Required
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                        OTC / Standard
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle className="size-3" /> Active
                    </span>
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
