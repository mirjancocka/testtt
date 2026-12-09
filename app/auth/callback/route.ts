import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

// Google sign-in and password-reset links land here.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/solve";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/solve";
  if (code) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }
  return NextResponse.redirect(new URL("/login?error=link", url.origin));
}
