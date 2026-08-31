import { getInventory } from "@/services/inventory";
import { PageHeader } from "@/components/page-header";
import { Boxes, AlertTriangle, CheckCircle2, Calendar, MapPin } from "lucide-react";

export const metadata = {
  title: "Inventory | Medsys",
  description: "Batch-level medicine stock tracking and expiry monitoring.",
};

export default async function InventoryPage() {
  const inventory = await getInventory();

  const totalBatches = inventory.length;
  const totalStock = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockBatches = inventory.filter((item) => item.quantity < 20);

  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeader
        title="Inventory & Stock Tracking"
        description="Monitor live stock per batch (FEFO order), expiry dates, and warehouse locations."
      />

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="rounded-lg bg-primary/10 p-3 text-primary">
            <Boxes className="size-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Batches</p>
            <p className="text-2xl font-bold">{totalBatches}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-600">
            <CheckCircle2 className="size-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Units In Stock</p>
            <p className="text-2xl font-bold">{totalStock.toLocaleString()}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="rounded-lg bg-amber-500/10 p-3 text-amber-600">
            <AlertTriangle className="size-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Low Stock Warnings</p>
            <p className="text-2xl font-bold">{lowStockBatches.length}</p>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="border-b px-6 py-4">
          <h2 className="text-lg font-semibold">Active Inventory Batches (FEFO Sorted)</h2>
          <p className="text-xs text-muted-foreground">
            Stock reserves are auto-deducted from the oldest expiry batch first upon order confirmation.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Medicine Name</th>
                <th className="px-6 py-3 font-medium">Batch No.</th>
                <th className="px-6 py-3 font-medium">Available Qty</th>
                <th className="px-6 py-3 font-medium">Expiry Date</th>
                <th className="px-6 py-3 font-medium">Warehouse Location</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {inventory.map((row) => {
                const isLowStock = row.quantity < 20;
                return (
                  <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-semibold text-foreground">
                      {row.medicine_name}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">{row.batch_number}</td>
                    <td className="px-6 py-4 font-medium">
                      <span className={isLowStock ? "text-amber-600 font-bold" : ""}>
                        {row.quantity} units
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="size-3.5 text-muted-foreground" />
                        {new Date(row.expiry_date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-muted-foreground" />
                        {row.warehouse_location ?? "Main Warehouse"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {isLowStock ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          In Stock
                        </span>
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
