import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import { mockMedicines } from "@/lib/mock/medicines";
import type { Medicine } from "@/types/database";

export async function getMedicines(): Promise<Medicine[]> {
  if (IS_MOCK_MODE) return mockMedicines;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("medicines")
    .select("*")
    .order("name", { ascending: true });

  if (error || !data) {
    console.error("Error fetching medicines:", error);
    return mockMedicines;
  }
  return data as Medicine[];
}

export async function createMedicine(medicine: Omit<Medicine, "id" | "created_at">): Promise<Medicine | null> {
  if (IS_MOCK_MODE) {
    const newMed: Medicine = {
      ...medicine,
      id: `med-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    mockMedicines.unshift(newMed);
    return newMed;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("medicines")
    .insert(medicine)
    .select()
    .single();

  if (error) {
    console.error("Error creating medicine:", error);
    return null;
  }
  return data as Medicine;
}

export async function updateMedicine(id: string, updates: Partial<Medicine>): Promise<boolean> {
  if (IS_MOCK_MODE) {
    const index = mockMedicines.findIndex((m) => m.id === id);
    if (index !== -1) {
      mockMedicines[index] = { ...mockMedicines[index], ...updates };
      return true;
    }
    return false;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("medicines").update(updates).eq("id", id);
  return !error;
}
