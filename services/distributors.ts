import { createClient } from "@/lib/supabase/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import { mockDistributors } from "@/lib/mock/distributors";
import type { Distributor } from "@/types/database";

export async function getDistributors(): Promise<Distributor[]> {
  if (IS_MOCK_MODE) return mockDistributors;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("distributors")
    .select("*")
    .order("name", { ascending: true });

  if (error || !data) {
    console.error("Error fetching distributors:", error);
    return mockDistributors;
  }
  return data as Distributor[];
}

export async function createDistributor(
  distributor: Omit<Distributor, "id" | "created_at">
): Promise<Distributor | null> {
  if (IS_MOCK_MODE) {
    const newDist: Distributor = {
      ...distributor,
      id: `dist-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    mockDistributors.unshift(newDist);
    return newDist;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("distributors")
    .insert(distributor)
    .select()
    .single();

  if (error) {
    console.error("Error creating distributor:", error);
    return null;
  }
  return data as Distributor;
}

export async function updateDistributor(
  id: string,
  updates: Partial<Distributor>
): Promise<boolean> {
  if (IS_MOCK_MODE) {
    const index = mockDistributors.findIndex((d) => d.id === id);
    if (index !== -1) {
      mockDistributors[index] = { ...mockDistributors[index], ...updates };
      return true;
    }
    return false;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("distributors").update(updates).eq("id", id);
  return !error;
}
