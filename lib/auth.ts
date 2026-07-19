import { cookies } from "next/headers";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import type { Staff } from "@/types/database";

const MOCK_STAFF: Staff = {
  id: "00000000-0000-0000-0000-000000000000",
  name: "Akshay",
  role: "admin",
  created_at: new Date().toISOString(),
};

export async function getCurrentStaff(): Promise<Staff | null> {
  if (IS_MOCK_MODE) return MOCK_STAFF;

  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session")?.value;

  if (session === "true") {
    return {
      id: "00000000-0000-0000-0000-000000000000",
      name: "Akshay",
      role: "admin",
      created_at: new Date().toISOString(),
    };
  }

  return null;
}
