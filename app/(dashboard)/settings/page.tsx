import { PageHeader } from "@/components/page-header";
import { Settings, ShieldCheck, Database, Printer, MessageCircle, Server } from "lucide-react";

export const metadata = {
  title: "System Settings | Medsys",
  description: "Configure WhatsApp Cloud API, Supabase connection, and thermal print agent settings.",
};

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeader
        title="Platform & System Settings"
        description="Configure integration endpoints, WhatsApp Cloud API tokens, and local print agent connection."
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* WhatsApp Integration */}
        <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-4">
          <h2 className="text-base font-bold flex items-center gap-2 border-b pb-3">
            <MessageCircle className="size-5 text-emerald-600" /> WhatsApp Cloud API Integration
          </h2>
          <div className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-muted-foreground">Webhook Target Endpoint</label>
              <input
                type="text"
                readOnly
                value="https://api.medsys.internal/api/whatsapp/webhook"
                className="mt-1 w-full rounded-lg border bg-muted px-3 py-2 font-mono text-foreground"
              />
            </div>
            <div>
              <label className="font-semibold text-muted-foreground">n8n Workflow Engine Status</label>
              <div className="mt-1 flex items-center gap-2 text-emerald-600 font-semibold">
                <ShieldCheck className="size-4" /> Operational (n8n v3 Bot Active)
              </div>
            </div>
          </div>
        </div>

        {/* Print Agent Settings */}
        <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-4">
          <h2 className="text-base font-bold flex items-center gap-2 border-b pb-3">
            <Printer className="size-5 text-blue-600" /> Delivery Counter Print Agent
          </h2>
          <div className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-muted-foreground">Supabase Realtime Channel</label>
              <input
                type="text"
                readOnly
                value="public:print_jobs"
                className="mt-1 w-full rounded-lg border bg-muted px-3 py-2 font-mono text-foreground"
              />
            </div>
            <div>
              <label className="font-semibold text-muted-foreground">Thermal Receipt Printer Status</label>
              <div className="mt-1 flex items-center gap-2 text-emerald-600 font-semibold">
                <Server className="size-4" /> Connected (`scripts/print-agent.mjs`)
              </div>
            </div>
          </div>
        </div>

        {/* Database & Storage */}
        <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col gap-4 md:col-span-2">
          <h2 className="text-base font-bold flex items-center gap-2 border-b pb-3">
            <Database className="size-5 text-purple-600" /> Supabase Database & Security (RLS)
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
            <div className="rounded-lg bg-muted p-3">
              <p className="font-semibold text-foreground">RLS Security Status</p>
              <p className="text-emerald-600 font-bold mt-1">13 / 13 Tables Secured</p>
            </div>
            <div className="rounded-lg bg-muted p-3">
              <p className="font-semibold text-foreground">Single Source of Truth</p>
              <p className="text-foreground font-medium mt-1">Postgres DB Active</p>
            </div>
            <div className="rounded-lg bg-muted p-3">
              <p className="font-semibold text-foreground">PDF Storage Bucket</p>
              <p className="text-foreground font-medium mt-1">Supabase Storage (`invoices`)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
