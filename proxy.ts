import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const MONTH = 60 * 60 * 24 * 30;

// One canonical address for search engines: on production, any other host (the per-deployment
// *.vercel.app URLs) answers with a permanent 301 to the site address. http → https is done by Vercel.
const SITE_HOST = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL || "").host;
  } catch {
    return "";
  }
})();

export async function proxy(req: NextRequest) {
  const host = req.headers.get("host") || "";
  if (process.env.VERCEL_ENV === "production" && SITE_HOST && host && host !== SITE_HOST) {
    const to = new URL(req.nextUrl.pathname + req.nextUrl.search, `https://${SITE_HOST}`);
    return NextResponse.redirect(to, 301);
  }

  let res = NextResponse.next({ request: req });

  // Keep the Supabase session fresh.
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const {
    data: { user },
  } = await sb.auth.getUser();

  const url = req.nextUrl;
  // Logged-in users go straight to the app.
  if (user && url.pathname === "/") {
    const to = url.clone();
    to.pathname = "/solve";
    const r = NextResponse.redirect(to);
    res.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  }
  const base = { path: "/", sameSite: "lax" as const, maxAge: MONTH, httpOnly: true, secure: url.protocol === "https:" };

  // One id per device, for free tries without an account.
  if (!req.cookies.get("ss_dev")) res.cookies.set("ss_dev", crypto.randomUUID(), { ...base, maxAge: MONTH * 12 });

  // Kwop tracked link (?k=), plan intent (?plan=) and utm_ parameters.
  const k = url.searchParams.get("k");
  if (k && /^[A-Za-z0-9]{1,12}$/.test(k)) res.cookies.set("kwop_k", k, base);
  const plan = url.searchParams.get("plan");
  if (plan && plan.length <= 60) res.cookies.set("ss_plan", plan, base);
  const utm: Record<string, string> = {};
  url.searchParams.forEach((v, key) => {
    if (key.startsWith("utm_") && v.length <= 100) utm[key] = v;
  });
  if (Object.keys(utm).length) res.cookies.set("ss_src", JSON.stringify(utm), base);

  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest|examples|vsl|.*\\.(?:png|jpg|jpeg|svg|webp|ico|mp4|js|css)$).*)"],
};
