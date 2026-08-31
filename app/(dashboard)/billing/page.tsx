import { getDispatchedOrders, getInvoices } from "@/services/billing";
import { PageHeader } from "@/components/page-header";
import { BillingWorkspace } from "./billing-workspace";

export const metadata = {
  title: "Billing & Invoicing | Medsys",
  description: "Accountant workspace for generating final PDF invoices and WhatsApp delivery.",
};

export default async function BillingPage() {
  const [dispatchedOrders, invoices] = await Promise.all([
    getDispatchedOrders(),
    getInvoices(),
  ]);

  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeader
        title="Accountant Billing & Invoicing Workspace"
        description="Select dispatched orders, manually apply entitled discounts, generate final PDF invoices, and send to distributors over WhatsApp (FR-28 to FR-30)."
      />

      <BillingWorkspace initialOrders={dispatchedOrders} initialInvoices={invoices} />
    </div>
  );
}
