// Full-page screenshots at phone (390x844) and desktop (1440x900) sizes.
// usage: node scripts/shot.mjs <path> [name] [--viewport]
import { chromium } from "playwright";
const base = process.env.BASE_URL || "http://localhost:3000";
const [, , route = "/", name = "page", flag] = process.argv;
const out = process.env.SHOT_DIR || "shots";
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || "/opt/pw-browsers/chromium" });
for (const [w, h, tag] of [[390, 844, "phone"], [1440, 900, "desktop"]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errors = [];
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(base + route, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  if (flag !== "--viewport") {
    // scroll through so reveal-on-scroll content renders
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 260)); } window.scrollTo(0, 0); });
    await p.waitForTimeout(800);
  }
  await p.screenshot({ path: `${out}/${name}-${tag}.png`, fullPage: flag !== "--viewport" });
  console.log(tag, errors.length ? "ERRORS: " + errors.join(" | ").slice(0, 600) : "no console errors");
  await p.close();
}
await b.close();
