import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { IS_MOCK_MODE } from "@/lib/mock-mode";

const PUBLIC_PATHS = ["/login"];

export async function updateSession(request: NextRequest) {
  // No Supabase project connected yet — skip the session check so the
  // dashboard is reachable with lib/mock data. See lib/mock-mode.ts.
  if (IS_MOCK_MODE) return NextResponse.next({ request });

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  let user = null;
  let isStaff = false;

  try {
    const {
      data: { user: supabaseUser },
    } = await supabase.auth.getUser();

    user = supabaseUser;

    if (user) {
      const { data: staff } = await supabase
        .from("staff")
        .select("id")
        .eq("id", user.id)
        .single();
      if (staff) {
        isStaff = true;
      }
    }
  } catch (error) {
    console.error("Supabase auth error in middleware:", error);
  }

  const isPublicPath = PUBLIC_PATHS.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  );

  if ((!user || !isStaff) && !isPublicPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    const destPath = user ? "/dashboard" : request.nextUrl.pathname;
    loginUrl.searchParams.set("redirectTo", destPath);
    if (user && !isStaff) {
      loginUrl.searchParams.set("error", "unauthorized");
    }
    return NextResponse.redirect(loginUrl);
  }

  if (user && isStaff && request.nextUrl.pathname === "/login") {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.search = "";
    return NextResponse.redirect(dashboardUrl);
  }

  return supabaseResponse;
}
