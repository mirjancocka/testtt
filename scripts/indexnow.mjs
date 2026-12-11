// IndexNow: tells Bing (and Yandex, Seznam, Naver…, which share it) that Snapsolve's public pages changed.
// Usage:  node scripts/indexnow.mjs           → reads the live sitemap.xml and sends every URL
//         node scripts/indexnow.mjs --build   → after `next build` on a Vercel production build, reads the
//                                               sitemap just built (runs automatically from `npm run build`)
// Never fails the build: errors are logged and the script exits 0.
import fs from "node:fs";
import path from "node:path";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://fitcv-33.vercel.app").replace(/\/$/, "");
const fromBuild = process.argv.includes("--build");

async function main() {
  if (fromBuild && process.env.VERCEL_ENV !== "production") return console.log("[indexnow] skipped (not a production build)");
  const keyFile = fs.readdirSync("public").find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  if (!keyFile) throw new Error("no IndexNow key file in public/");
  const key = keyFile.slice(0, -4);

  let xml = "";
  const built = path.join(".next", "server", "app", "sitemap.xml.body");
  if (fromBuild && fs.existsSync(built)) xml = fs.readFileSync(built, "utf8");
  else xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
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
