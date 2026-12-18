// Store screenshots from the live app: App Store 6.9" (1320x2868) and Google Play (1080x2340).
import { chromium } from "playwright";
const base = process.env.BASE_URL || "https://fitcv-33.vercel.app";
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || "/opt/pw-browsers/chromium" });
for (const [tag, w, h, dpr] of [["ios", 440, 956, 3], ["android", 360, 780, 3]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android 15) SnapsolveApp" });
  const p = await ctx.newPage();
  await p.goto(base + "/");
  await p.waitForTimeout(1800);
  await p.screenshot({ path: `mobile/store/${tag}-1-hero.png` });
  await p.getByTestId("example-chemistry").click();
  await p.getByTestId("solving").waitFor();
  await p.waitForTimeout(700);
  await p.getByTestId("solving").evaluate((el) => el.scrollIntoView({ block: "center" }));
  await p.waitForTimeout(900);
  await p.screenshot({ path: `mobile/store/${tag}-2-solving.png` });
  await p.getByTestId("solution").waitFor({ timeout: 90000 });
  await p.waitForTimeout(1500);
  await p.getByTestId("solution").evaluate((el) => el.scrollIntoView({ block: "start" }));
  await p.evaluate(() => window.scrollBy(0, -70));
  await p.waitForTimeout(900);
  await p.screenshot({ path: `mobile/store/${tag}-3-solution.png` });
  await p.goto(base + "/");
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.18));
  await p.getByTestId("vsl").waitFor({ timeout: 20000 });
  await p.getByTestId("vsl").evaluate((el) => el.scrollIntoView({ block: "center" }));
  await p.waitForTimeout(9000);
  await p.screenshot({ path: `mobile/store/${tag}-4-story.png` });
  await ctx.close();
}
// Google Play feature graphic 1024x500
const g = await b.newPage({ viewport: { width: 1024, height: 500 } });
await g.setContent(`<html><body style="margin:0;width:1024px;height:500px;background:#FAF8F3;font-family:'Plus Jakarta Sans',system-ui,sans-serif;display:flex;align-items:center;gap:56px;padding:0 72px;box-sizing:border-box">
<svg viewBox="0 0 32 32" width="190" height="190"><rect width="32" height="32" rx="9" fill="#111"/><path d="M9 11V9.5A1.5 1.5 0 0 1 10.5 8H12M20 8h1.5A1.5 1.5 0 0 1 23 9.5V11M23 21v1.5a1.5 1.5 0 0 1-1.5 1.5H20M12 24h-1.5A1.5 1.5 0 0 1 9 22.5V21" stroke="#FDE047" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M12.2 16.4l2.6 2.6 5.2-6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
<div><div style="font-size:64px;font-weight:800;letter-spacing:-.04em;line-height:1;color:#111">Snap it.<br><span style="background:linear-gradient(104deg,transparent 0,#FDE047 .1em,#FDE047 96%,transparent);padding:0 .08em">Get every step.</span></div>
<div style="margin-top:22px;font-size:26px;color:#55534d">Homework help, in plain words.</div></div></body></html>`);
await g.screenshot({ path: "mobile/store/play-feature-graphic.png" });
await b.close();
console.log("store shots ready");
