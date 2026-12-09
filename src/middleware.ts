import { NextResponse, type NextRequest } from "next/server";

// Fast path only: sends visitors without a session cookie to the login page.
// Every admin page and action still validates the session against the database.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !req.cookies.has("alsole_admin")) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
