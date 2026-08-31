import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import { mockDistributorPricing, ExtendedDistributorPricing } from "@/lib/mock/pricing";

export async function getDistributorPricing(): Promise<ExtendedDistributorPricing[]> {
  if (IS_MOCK_MODE) return mockDistributorPricing;

  const supabase = await createClient();
  const [{ data: pricing }, { data: distributors }, { data: medicines }] =
    await Promise.all([
      supabase.from("distributor_pricing").select("*"),
      supabase.from("distributors").select("id, name"),
      supabase.from("medicines").select("id, name, base_price"),
    ]);

  if (!pricing) return mockDistributorPricing;

  const distMap = new Map((distributors ?? []).map((d) => [d.id, d.name]));
  const medMap = new Map(
    (medicines ?? []).map((m) => [m.id, { name: m.name, base_price: m.base_price }])
  );

  return pricing.map((p) => {
    const med = medMap.get(p.medicine_id);
    return {
      id: p.id,
      distributor_id: p.distributor_id,
      medicine_id: p.medicine_id,
      price: Number(p.price),
      distributor_name: distMap.get(p.distributor_id) ?? "Unknown Distributor",
      medicine_name: med?.name ?? "Unknown Medicine",
      base_price: med?.base_price ? Number(med.base_price) : 0,
    };
  });
}

export async function setDistributorPrice(
  distributorId: string,
  medicineId: string,
  price: number
): Promise<boolean> {
  if (IS_MOCK_MODE) {
    const existing = mockDistributorPricing.find(
      (p) => p.distributor_id === distributorId && p.medicine_id === medicineId
    );
    if (existing) {
      existing.price = price;
    } else {
      mockDistributorPricing.push({
        id: `dp-${Date.now()}`,
        distributor_id: distributorId,
        medicine_id: medicineId,
        price,
        distributor_name: "Selected Distributor",
        medicine_name: "Selected Medicine",
        base_price: price * 1.15,
      });
    }
    return true;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("distributor_pricing").upsert(
    {
      distributor_id: distributorId,
      medicine_id: medicineId,
      price,
    },
    { onConflict: "distributor_id,medicine_id" }
  );

  return !error;
}

export async function deleteDistributorPrice(id: string): Promise<boolean> {
  if (IS_MOCK_MODE) {
    const idx = mockDistributorPricing.findIndex((p) => p.id === id);
    if (idx !== -1) {
      mockDistributorPricing.splice(idx, 1);
      return true;
    }
    return false;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("distributor_pricing").delete().eq("id", id);
  return !error;
}
