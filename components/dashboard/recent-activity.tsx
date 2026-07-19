import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type {
  RecentOrder,
  RecentInvoice,
} from "@/services/dashboard";

export function RecentActivity({
  recentOrders,
  recentInvoices,
  recentDispatches,
}: {
  recentOrders: RecentOrder[];
  recentInvoices: RecentInvoice[];
  recentDispatches: RecentOrder[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="orders">
          <TabsList>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="dispatches">Dispatches</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-4">
            {recentOrders.length === 0 ? (
              <EmptyState title="No orders yet" />
            ) : (
              <ul className="divide-y">
                {recentOrders.map((order) => (
                  <li key={order.id}>
                    <Link
                      href={`/orders/${order.id}`}
                      className="flex items-center justify-between gap-4 py-3 text-sm hover:bg-muted/50 -mx-2 px-2 rounded-md transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-medium">{order.order_number}</p>
                        <p className="truncate text-muted-foreground">
                          {order.distributor_name} ·{" "}
                          {formatDateTime(order.created_at)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="font-medium">
                          {formatCurrency(order.total)}
                        </span>
                        <StatusBadge status={order.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>

          <TabsContent value="invoices" className="mt-4">
            {recentInvoices.length === 0 ? (
              <EmptyState title="No invoices yet" />
            ) : (
              <ul className="divide-y">
                {recentInvoices.map((invoice) => (
                  <li key={invoice.id}>
                    <Link
                      href={`/billing`}
                      className="flex items-center justify-between gap-4 py-3 text-sm hover:bg-muted/50 -mx-2 px-2 rounded-md transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-medium">{invoice.invoice_number}</p>
                        <p className="truncate text-muted-foreground">
                          {formatDateTime(invoice.created_at)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="font-medium">
                          {formatCurrency(invoice.total_after_discount)}
                        </span>
                        <StatusBadge status={invoice.sent_at ? "sent" : "generated"} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>

          <TabsContent value="dispatches" className="mt-4">
            {recentDispatches.length === 0 ? (
              <EmptyState title="No dispatches yet" />
            ) : (
              <ul className="divide-y">
                {recentDispatches.map((order) => (
                  <li key={order.id}>
                    <Link
                      href={`/orders/${order.id}`}
                      className="flex items-center justify-between gap-4 py-3 text-sm hover:bg-muted/50 -mx-2 px-2 rounded-md transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-medium">{order.order_number}</p>
                        <p className="truncate text-muted-foreground">
                          {order.distributor_name} ·{" "}
                          {formatDateTime(order.created_at)}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
