import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { formatDateTime } from "@/lib/format";
import {
  AlertTriangle,
  PackageX,
  Receipt,
  PrinterIcon,
  type LucideIcon,
} from "lucide-react";
import type { DashboardNotification } from "@/services/dashboard";

const ICONS: Record<DashboardNotification["type"], LucideIcon> = {
  low_stock: PackageX,
  new_order: Receipt,
  invoice_pending: AlertTriangle,
  print_failed: PrinterIcon,
};

const TONE: Record<DashboardNotification["type"], string> = {
  low_stock: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  new_order: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  invoice_pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  print_failed: "bg-destructive/10 text-destructive",
};

export function NotificationsPanel({
  notifications,
}: {
  notifications: DashboardNotification[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Notifications
        </CardTitle>
      </CardHeader>
      <CardContent>
        {notifications.length === 0 ? (
          <EmptyState title="You're all caught up" />
        ) : (
          <ul className="flex flex-col gap-1">
            {notifications.map((n) => {
              const Icon = ICONS[n.type];
              return (
                <li
                  key={n.id}
                  className="flex items-start gap-3 rounded-md px-2 py-2.5 text-sm hover:bg-muted/50"
                >
                  <div
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full ${TONE[n.type]}`}
                  >
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p>{n.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(n.created_at)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
