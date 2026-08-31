import type { DistributorPricing } from "@/types/database";

export interface ExtendedDistributorPricing extends DistributorPricing {
  distributor_name: string;
  medicine_name: string;
  base_price: number;
}

export const mockDistributorPricing: ExtendedDistributorPricing[] = [
  {
    id: "dp-1",
    distributor_id: "dist-1",
    medicine_id: "med-1",
    price: 22.0, // base price 25.5
    distributor_name: "Apex Pharma Distributors",
    medicine_name: "Paracetamol 500mg",
    base_price: 25.5,
  },
  {
    id: "dp-2",
    distributor_id: "dist-1",
    medicine_id: "med-2",
    price: 78.0, // base price 85.0
    distributor_name: "Apex Pharma Distributors",
    medicine_name: "Amoxicillin 500mg",
    base_price: 85.0,
  },
  {
    id: "dp-3",
    distributor_id: "dist-2",
    medicine_id: "med-3",
    price: 110.0, // base price 120.0
    distributor_name: "MedLife Healthcare Agencies",
    medicine_name: "Azithromycin 500mg",
    base_price: 120.0,
  },
];
