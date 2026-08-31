import { PageHeader } from "@/components/page-header";
import { Bell, AlertTriangle, MessageCircle, Printer, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "Notifications | Medsys",
  description: "System alerts, print errors, and human handoff notifications.",
};

export default function NotificationsPage() {
  const alerts = [
    {
      id: "1",
      title: "Printer Offline Warning",
      message: "Order ORD-2026-003 delivery slip failed to print. Counter thermal printer timed out.",
      time: "15 minutes ago",
      type: "printer",
      severity: "high",
    },
    {
      id: "2",
      title: "Human Handoff Triggered",
      message: "Distributor Apex Pharma Distributors requested human staff assistance on WhatsApp.",
      time: "42 minutes ago",
      type: "whatsapp",
      severity: "medium",
    },
    {
      id: "3",
      title: "Low Stock Alert: Paracetamol 500mg",
      message: "Batch B-PAR-2026-01 drops below minimum threshold of 20 units.",
      time: "2 hours ago",
      type: "stock",
      severity: "low",
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeader
        title="System Notifications & Activity"
        description="Real-time notifications for print queue failures, human takeover alerts, and inventory warnings."
      />

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden divide-y divide-border">
        {alerts.map((alert) => (
          <div key={alert.id} className="p-5 flex items-start gap-4 hover:bg-muted/30 transition-colors">
            <div
              className={`rounded-lg p-3 shrink-0 ${
                alert.severity === "high"
                  ? "bg-rose-500/10 text-rose-600"
                  : alert.severity === "medium"
                  ? "bg-amber-500/10 text-amber-600"
                  : "bg-blue-500/10 text-blue-600"
              }`}
            >
              {alert.type === "printer" && <Printer className="size-5" />}
              {alert.type === "whatsapp" && <MessageCircle className="size-5" />}
              {alert.type === "stock" && <AlertTriangle className="size-5" />}
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground text-sm">{alert.title}</h3>
                <span className="text-xs text-muted-foreground">{alert.time}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{alert.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
