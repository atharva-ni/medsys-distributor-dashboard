import { NextResponse, type NextRequest } from "next/server";
import { IS_MOCK_MODE } from "@/lib/mock-mode";

const PUBLIC_PATHS = ["/login"];

export async function middleware(request: NextRequest) {
  if (IS_MOCK_MODE) {
    return NextResponse.next({ request });
  }

  const session = request.cookies.get("admin_session")?.value;
  const isAuthorized = session === "true";

  const isPublicPath = PUBLIC_PATHS.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  );

  if (!isAuthorized && !isPublicPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirectTo", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthorized && request.nextUrl.pathname === "/login") {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.search = "";
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next({ request });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
