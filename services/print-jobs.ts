"use server";

import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import { mockPrintJobs, PrintJobDetails } from "@/lib/mock/print-jobs";

export async function getPrintJobs(): Promise<PrintJobDetails[]> {
  if (IS_MOCK_MODE) return mockPrintJobs;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("print_jobs")
    .select("*, orders(order_number, total, distributors(name))")
    .order("created_at", { ascending: false });

  if (error || !data) return mockPrintJobs;

  return data.map((pj: any) => ({
    id: pj.id,
    order_id: pj.order_id,
    order_number: pj.orders?.order_number ?? "ORD-000",
    distributor_name: pj.orders?.distributors?.name ?? "Unknown Distributor",
    items_count: 2,
    total_amount: Number(pj.orders?.total ?? 0),
    status: pj.status,
    created_at: pj.created_at,
    printed_at: pj.printed_at,
  }));
}

export async function retryPrintJob(jobId: string): Promise<boolean> {
  if (IS_MOCK_MODE) {
    const job = mockPrintJobs.find((j) => j.id === jobId);
    if (job) {
      job.status = "printed";
      job.printed_at = new Date().toISOString();
      return true;
    }
    return false;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("print_jobs")
    .update({ status: "printed", printed_at: new Date().toISOString() })
    .eq("id", jobId);

  return !error;
}
