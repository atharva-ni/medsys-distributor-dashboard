import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import { mockInventory } from "@/lib/mock/inventory";

export interface InventoryRow {
  id: string;
  medicine_name: string;
  batch_number: string;
  quantity: number;
  expiry_date: string;
  warehouse_location: string | null;
}

export async function getInventory(): Promise<InventoryRow[]> {
  if (IS_MOCK_MODE) return mockInventory;

  const supabase = await createClient();
  const [{ data: batches }, { data: medicines }] = await Promise.all([
    supabase
      .from("inventory_batches")
      .select("id, medicine_id, batch_number, quantity, expiry_date, warehouse_location")
      .order("expiry_date", { ascending: true }),
    supabase.from("medicines").select("id, name"),
  ]);

  const nameById = new Map((medicines ?? []).map((m) => [m.id, m.name] as const));

  return (batches ?? []).map((batch) => ({
    id: batch.id,
    medicine_name: nameById.get(batch.medicine_id) ?? "Unknown",
    batch_number: batch.batch_number,
    quantity: Number(batch.quantity),
    expiry_date: batch.expiry_date,
    warehouse_location: batch.warehouse_location,
  }));
}
