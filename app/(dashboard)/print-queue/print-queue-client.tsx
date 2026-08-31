"use client";

import { useState } from "react";
import type { PrintJobDetails } from "@/lib/mock/print-jobs";
import { retryPrintJobAction } from "./actions";
import { formatCurrency } from "@/lib/format";
import { Printer, RefreshCw, CheckCircle2, AlertCircle, Clock, Truck } from "lucide-react";

export function PrintQueueClient({ initialJobs }: { initialJobs: PrintJobDetails[] }) {
  const [jobs, setJobs] = useState(initialJobs);
  const [loadingJobId, setLoadingJobId] = useState<string | null>(null);

  async function handleRetry(jobId: string) {
    setLoadingJobId(jobId);
    try {
      const ok = await retryPrintJobAction(jobId);
      if (ok) {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId
              ? { ...j, status: "printed", printed_at: new Date().toISOString() }
              : j
          )
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingJobId(null);
    }
  }

  const printedCount = jobs.filter((j) => j.status === "printed").length;
  const pendingCount = jobs.filter((j) => j.status === "pending").length;
  const failedCount = jobs.filter((j) => j.status === "failed").length;

  return (
    <div className="flex flex-col gap-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-600">
            <CheckCircle2 className="size-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Printed Delivery Slips</p>
            <p className="text-2xl font-bold">{printedCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="rounded-lg bg-amber-500/10 p-3 text-amber-600">
            <Clock className="size-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Queued in Buffer</p>
            <p className="text-2xl font-bold">{pendingCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="rounded-lg bg-rose-500/10 p-3 text-rose-600">
            <AlertCircle className="size-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Failed (Manual Retry Needed)</p>
            <p className="text-2xl font-bold">{failedCount}</p>
          </div>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Printer className="size-5 text-primary" /> Delivery Counter Print Queue
            </h2>
            <p className="text-xs text-muted-foreground">
              Local print agent listens to Supabase Realtime for instant thermal ticket generation.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Order Reference</th>
                <th className="px-6 py-3 font-medium">Distributor</th>
                <th className="px-6 py-3 font-medium">Items Count</th>
                <th className="px-6 py-3 font-medium">Total Amount</th>
                <th className="px-6 py-3 font-medium">Created Time</th>
                <th className="px-6 py-3 font-medium">Print Status</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-foreground">
                    {job.order_number}
                  </td>
                  <td className="px-6 py-4 font-semibold text-foreground">
                    {job.distributor_name}
                  </td>
                  <td className="px-6 py-4 font-medium">{job.items_count} items</td>
                  <td className="px-6 py-4 font-bold text-foreground">
                    {formatCurrency(job.total_amount)}
                  </td>
                  <td className="px-6 py-4 text-xs text-muted-foreground">
                    {new Date(job.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td className="px-6 py-4">
                    {job.status === "printed" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="size-3" /> Printed
                      </span>
                    )}
                    {job.status === "pending" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                        <Clock className="size-3" /> Queued
                      </span>
                    )}
                    {job.status === "failed" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                        <AlertCircle className="size-3" /> Printer Error
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {job.status === "failed" ? (
                      <button
                        onClick={() => handleRetry(job.id)}
                        disabled={loadingJobId === job.id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 transition-colors disabled:opacity-50"
                      >
                        <RefreshCw className={`size-3.5 ${loadingJobId === job.id ? "animate-spin" : ""}`} />
                        Retry Print
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRetry(job.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                      >
                        <Printer className="size-3.5 text-muted-foreground" />
                        Reprint Ticket
                      </button>
                    )}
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
