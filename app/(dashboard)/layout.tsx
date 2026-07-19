import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { AppShell } from "@/components/layout/app-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await getCurrentStaff();

  // Authenticated with Supabase Auth but no matching `staff` row —
  // not a recognized dashboard user, so bounce back to login.
  if (!staff) {
    redirect("/login");
  }

  return <AppShell staff={staff}>{children}</AppShell>;
}
