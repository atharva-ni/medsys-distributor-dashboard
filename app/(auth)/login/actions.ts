"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export interface LoginState {
  error: string | null;
}

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const redirectTo = (formData.get("redirectTo") as string) || "/dashboard";

  const adminEmail = process.env.DASHBOARD_ADMIN_EMAIL;
  const adminPassword = process.env.DASHBOARD_ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return { error: "Dashboard credentials are not configured in the environment." };
  }

  if (email !== adminEmail || password !== adminPassword) {
    return { error: "Invalid email or password." };
  }

  const cookieStore = await cookies();
  cookieStore.set("admin_session", "true", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });

  redirect(redirectTo);
}
