import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Tone = "slate" | "blue" | "amber" | "emerald" | "red" | "violet";

const TONE_CLASSES: Record<Tone, string> = {
  slate: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
  blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  red: "bg-red-500/10 text-red-600 dark:text-red-400",
  violet: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
};

// Every status string that can appear across orders, drafts, invoices,
// print jobs, and conversations (see schema.sql check constraints).
const STATUS_TONE: Record<string, Tone> = {
  draft: "slate",
  pending_confirmation: "amber",
  converted: "emerald",
  confirmed: "blue",
  dispatched: "violet",
  billed: "amber",
  delivered: "emerald",
  cancelled: "red",
  pending: "amber",
  generated: "blue",
  sent: "emerald",
  printed: "emerald",
  printing: "blue",
  failed: "red",
  bot: "slate",
  human_active: "blue",
  in_stock: "emerald",
  low_stock: "amber",
  out_of_stock: "red",
  expiring_soon: "amber",
  expired: "red",
};

export function StatusBadge({ status }: { status: string }) {
  const tone = STATUS_TONE[status] ?? "slate";
  const label = status.replace(/_/g, " ");

  return (
    <Badge
      variant="secondary"
      className={cn("capitalize", TONE_CLASSES[tone])}
    >
      {label}
    </Badge>
  );
}
