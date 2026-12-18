// Store-app subscribe path: logged-in user → /api/app/handoff → one-time link opens
// the website (a fresh browser, like the phone's browser) logged in on /pricing.
import { chromium } from "playwright";
const base = process.env.BASE_URL || "https://fitcv-33.vercel.app";
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || "/opt/pw-browsers/chromium" });
const app = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: "Mozilla/5.0 (Linux; Android 15) SnapsolveApp" });
const p = await app.newPage();
await p.goto(base + "/signup");
const email = `handoff+${Date.now()}@snapsolve-test.dev`;
await p.getByTestId("email").fill(email);
await p.getByTestId("password").fill("Snapsolve-e2e-2026");
await p.getByTestId("password").press("Enter");
await p.waitForURL(/\/solve|\/pricing|\/dashboard/, { timeout: 30000 });
const r = await p.evaluate(async () => {
  const res = await fetch("/api/app/handoff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: "Plus", period: "year" }) });
  return { status: res.status, body: await res.json() };
});
console.log("handoff", r.status, r.body.url ? r.body.url.replace(/token_hash=[^&]+/, "token_hash=…") : r.body);
const browser = await b.newContext({ viewport: { width: 390, height: 844 } }); // no cookies: like the phone's browser
const q = await browser.newPage();
const errs = [];
q.on("pageerror", (e) => errs.push(String(e)));
await q.goto(r.body.url);
await q.waitForLoadState("networkidle");
console.log("landed on", new URL(q.url()).pathname + new URL(q.url()).search);
await q.waitForTimeout(1500);
await q.screenshot({ path: "shots/handoff-pricing.png" });
const reuse = await (await browser.newPage()).goto(r.body.url);
console.log("link reused →", new URL(reuse.url()).pathname + new URL(reuse.url()).search);
console.log("errors", errs.length);
await b.close();
