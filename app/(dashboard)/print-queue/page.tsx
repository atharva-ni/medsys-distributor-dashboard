import { getPrintJobs } from "@/services/print-jobs";
import { PageHeader } from "@/components/page-header";
import { PrintQueueClient } from "./print-queue-client";

export const metadata = {
  title: "Delivery Print Queue | Medsys",
  description: "Monitor real-time delivery counter print jobs and dispatch operations.",
};

export default async function PrintQueuePage() {
  const printJobs = await getPrintJobs();

  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeader
        title="Delivery Counter Print Queue"
        description="Confirmed orders auto-generate print jobs for the local thermal printer agent. Delivery staff monitor queue and dispatch orders (FR-25 to FR-27)."
      />

      <PrintQueueClient initialJobs={printJobs} />
    </div>
  );
}
