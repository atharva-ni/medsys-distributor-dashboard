import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/error-state";
import { OrdersClient } from "./orders-client";
import { getOrders } from "@/services/orders";

export default async function OrdersPage() {
  let orders;
  try {
    orders = await getOrders();
  } catch {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Orders" description="All distributor orders." />
        <ErrorState description="Couldn't load orders from Supabase." />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Orders"
        description="Track and manage every distributor order."
        breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Orders" }]}
      />
      <OrdersClient orders={orders} />
    </div>
  );
}
