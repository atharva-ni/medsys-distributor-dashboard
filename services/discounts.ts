import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import { mockDistributorDiscounts, ExtendedDistributorDiscount } from "@/lib/mock/discounts";
import type { DiscountType } from "@/types/database";

export async function getDistributorDiscounts(): Promise<ExtendedDistributorDiscount[]> {
  if (IS_MOCK_MODE) return mockDistributorDiscounts;

  const supabase = await createClient();
  const [{ data: discounts }, { data: distributors }] = await Promise.all([
    supabase.from("distributor_discounts").select("*"),
    supabase.from("distributors").select("id, name"),
  ]);

  if (!discounts) return mockDistributorDiscounts;

  const distMap = new Map((distributors ?? []).map((d) => [d.id, d.name]));

  return discounts.map((d) => ({
    id: d.id,
    distributor_id: d.distributor_id,
    discount_type: d.discount_type as DiscountType,
    discount_value: Number(d.discount_value ?? d.value ?? 0),
    notes: d.notes,
    distributor_name: distMap.get(d.distributor_id) ?? "Unknown Distributor",
  }));
}

export async function setDistributorDiscount(
  distributorId: string,
  discountType: DiscountType,
  discountValue: number,
  notes?: string
): Promise<boolean> {
  if (IS_MOCK_MODE) {
    const existing = mockDistributorDiscounts.find((d) => d.distributor_id === distributorId);
    if (existing) {
      existing.discount_type = discountType;
      existing.discount_value = discountValue;
      existing.notes = notes ?? null;
    } else {
      mockDistributorDiscounts.push({
        id: `disc-${Date.now()}`,
        distributor_id: distributorId,
        discount_type: discountType,
        discount_value: discountValue,
        distributor_name: "Selected Distributor",
        notes: notes ?? null,
      });
    }
    return true;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("distributor_discounts").insert({
    distributor_id: distributorId,
    discount_type: discountType,
    discount_value: discountValue,
    value: discountValue,
    notes,
  });

  return !error;
}
