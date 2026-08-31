import type { PrintJobStatus } from "@/types/database";

export interface PrintJobDetails {
  id: string;
  order_id: string;
  order_number: string;
  distributor_name: string;
  items_count: number;
  total_amount: number;
  status: PrintJobStatus;
  created_at: string;
  printed_at: string | null;
}

export const mockPrintJobs: PrintJobDetails[] = [
  {
    id: "pj-101",
    order_id: "ord-1",
    order_number: "ORD-2026-001",
    distributor_name: "Apex Pharma Distributors",
    items_count: 2,
    total_amount: 1450.0,
    status: "printed",
    created_at: "2026-07-21T14:32:00Z",
    printed_at: "2026-07-21T14:32:15Z",
  },
  {
    id: "pj-102",
    order_id: "ord-2",
    order_number: "ORD-2026-002",
    distributor_name: "MedLife Healthcare Agencies",
    items_count: 3,
    total_amount: 3820.0,
    status: "pending",
    created_at: "2026-07-21T16:10:00Z",
    printed_at: null,
  },
  {
    id: "pj-103",
    order_id: "ord-3",
    order_number: "ORD-2026-003",
    distributor_name: "City Medical Store",
    items_count: 1,
    total_amount: 540.0,
    status: "failed",
    created_at: "2026-07-21T16:45:00Z",
    printed_at: null,
  },
];
