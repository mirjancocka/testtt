// Renders the store-app icon and splash sources into assets/ (then: npx capacitor-assets generate).
import { chromium } from "playwright";
const mark = (fg = "#FDE047", check = "#fff") =>
  `<path d="M9 11V9.5A1.5 1.5 0 0 1 10.5 8H12M20 8h1.5A1.5 1.5 0 0 1 23 9.5V11M23 21v1.5a1.5 1.5 0 0 1-1.5 1.5H20M12 24h-1.5A1.5 1.5 0 0 1 9 22.5V21" stroke="${fg}" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M12.2 16.4l2.6 2.6 5.2-6" stroke="${check}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const jobs = [
  // full-bleed square: the stores round the corners themselves
  ["icon-only.png", 1024, 1024, `<svg viewBox="0 0 32 32" width="1024" height="1024"><rect width="32" height="32" fill="#111"/><g transform="translate(16 16) scale(1.25) translate(-16 -16)">${mark()}</g></svg>`],
  // Android adaptive icon: foreground inside the 66% safe zone, plain background
  ["icon-foreground.png", 1024, 1024, `<svg viewBox="0 0 32 32" width="1024" height="1024"><g transform="translate(16 16) scale(0.95) translate(-16 -16)">${mark()}</g></svg>`],
  ["icon-background.png", 1024, 1024, `<svg viewBox="0 0 32 32" width="1024" height="1024"><rect width="32" height="32" fill="#111"/></svg>`],
  ["splash.png", 2732, 2732, `<div style="width:2732px;height:2732px;background:#FAF8F3;display:grid;place-items:center"><svg viewBox="0 0 32 32" width="420" height="420"><rect width="32" height="32" rx="9" fill="#111"/>${mark()}</svg></div>`],
  ["splash-dark.png", 2732, 2732, `<div style="width:2732px;height:2732px;background:#0B0B0F;display:grid;place-items:center"><svg viewBox="0 0 32 32" width="420" height="420"><rect width="32" height="32" rx="9" fill="#1c1c22"/>${mark()}</svg></div>`],
];
const b = await chromium.launch({ executablePath: process.env.PW_CHROME || "/opt/pw-browsers/chromium" });
for (const [file, w, h, html] of jobs) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.setContent(`<html><body style="margin:0;background:transparent">${html}</body></html>`);
  await p.screenshot({ path: `assets/${file}`, omitBackground: true });
  await p.close();
}
await b.close();
console.log("assets ready");
