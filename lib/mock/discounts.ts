import type { DistributorDiscount } from "@/types/database";

export interface ExtendedDistributorDiscount extends DistributorDiscount {
  distributor_name: string;
  notes?: string | null;
}

export const mockDistributorDiscounts: ExtendedDistributorDiscount[] = [
  {
    id: "disc-1",
    distributor_id: "dist-1",
    discount_type: "percentage",
    discount_value: 5.0, // 5% discount
    distributor_name: "Apex Pharma Distributors",
    notes: "Tier-1 VIP distributor annual discount tier",
  },
  {
    id: "disc-2",
    distributor_id: "dist-2",
    discount_type: "flat",
    discount_value: 500.0, // Flat ₹500 discount
    distributor_name: "MedLife Healthcare Agencies",
    notes: "Bulk order volume discount entitlement",
  },
];
