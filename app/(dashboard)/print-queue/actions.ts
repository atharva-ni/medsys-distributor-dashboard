"use server";

import { retryPrintJob as retryPrintJobService } from "@/services/print-jobs";

export async function retryPrintJobAction(jobId: string) {
  return retryPrintJobService(jobId);
}
