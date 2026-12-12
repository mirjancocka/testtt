// IndexNow: tells Bing (and Yandex, Seznam, Naver…, which share it) that Snapsolve's public pages changed.
// Usage:  node scripts/indexnow.mjs           → reads the live sitemap.xml and sends every URL
//         node scripts/indexnow.mjs --build   → on a Vercel production build (runs from `npm run build`), sends
//                                               the public pages of this build, read from app/ like sitemap.xml
// Never fails the build: errors are logged and the script exits 0.
import fs from "node:fs";
import { publicRoutes } from "../lib/public-routes.mjs";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://fitcv-33.vercel.app").replace(/\/$/, "");
const fromBuild = process.argv.includes("--build");

async function main() {
  if (fromBuild && process.env.VERCEL_ENV !== "production") return console.log("[indexnow] skipped (not a production build)");
  const keyFile = fs.readdirSync("public").find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  if (!keyFile) throw new Error("no IndexNow key file in public/");
  const key = keyFile.slice(0, -4);

  let urls;
  if (fromBuild) urls = publicRoutes().map((r) => (r === "/" ? `${SITE}/` : SITE + r));
  else {
    const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
    urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  }
  if (!urls.length) throw new Error("sitemap has no URLs");

  const host = new URL(SITE).host;
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation: `${SITE}/${keyFile}`, urlList: urls }),
    signal: AbortSignal.timeout(15000),
  });
  console.log(`[indexnow] ${res.status} ${res.statusText} for ${urls.length} URLs`);
  urls.forEach((u) => console.log("  " + u));
}

main().catch((e) => console.log("[indexnow] not sent:", e.message));
