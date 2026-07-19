"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { Toolbar } from "@/components/toolbar";
import { SearchInput } from "@/components/search-input";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatDate } from "@/lib/format";
import type { OrderListItem } from "@/services/orders";

const STATUS_OPTIONS = [
  "confirmed",
  "dispatched",
  "billed",
  "delivered",
  "cancelled",
] as const;

const INVOICE_OPTIONS = ["pending", "generated", "sent"] as const;

const columns: ColumnDef<OrderListItem>[] = [
  {
    accessorKey: "order_number",
    header: "Order Number",
    cell: ({ row }) => (
      <Link
        href={`/orders/${row.original.id}`}
        className="font-medium hover:underline"
      >
        {row.original.order_number}
      </Link>
    ),
  },
  { accessorKey: "distributor_name", header: "Distributor" },
  {
    accessorKey: "created_at",
    header: "Date",
    cell: ({ row }) => formatDate(row.original.created_at),
  },
  { accessorKey: "item_count", header: "Items" },
  {
    accessorKey: "total",
    header: "Total Amount",
    cell: ({ row }) => formatCurrency(row.original.total),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "invoice_status",
    header: "Invoice",
    cell: ({ row }) => <StatusBadge status={row.original.invoice_status} />,
  },
  {
    accessorKey: "print_status",
    header: "Print Status",
    cell: ({ row }) => <StatusBadge status={row.original.print_status} />,
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <Button variant="ghost" size="icon-sm" asChild>
        <Link href={`/orders/${row.original.id}`} aria-label="View order">
          <Eye className="size-4" />
        </Link>
      </Button>
    ),
  },
];

export function OrdersClient({ orders }: { orders: OrderListItem[] }) {
  const [search, setSearch] = useState("");
  const [distributor, setDistributor] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [invoiceStatus, setInvoiceStatus] = useState<string>("all");

  const distributors = useMemo(
    () => Array.from(new Set(orders.map((o) => o.distributor_name))).sort(),
    [orders]
  );

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      if (
        search &&
        !order.order_number.toLowerCase().includes(search.toLowerCase()) &&
        !order.distributor_name.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      if (distributor !== "all" && order.distributor_name !== distributor)
        return false;
      if (status !== "all" && order.status !== status) return false;
      if (invoiceStatus !== "all" && order.invoice_status !== invoiceStatus)
        return false;
      return true;
    });
  }, [orders, search, distributor, status, invoiceStatus]);

  return (
    <div>
      <Toolbar>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search order or distributor..."
        />
        <div className="flex flex-wrap gap-2">
          <Select value={distributor} onValueChange={setDistributor}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Distributor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All distributors</SelectItem>
              {distributors.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s} className="capitalize">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={invoiceStatus} onValueChange={setInvoiceStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Invoice" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All invoices</SelectItem>
              {INVOICE_OPTIONS.map((s) => (
                <SelectItem key={s} value={s} className="capitalize">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Toolbar>

      <DataTable
        columns={columns}
        data={filtered}
        emptyTitle="No orders match your filters"
        emptyDescription="Try adjusting the search or filters above."
      />
    </div>
  );
}
