// Renders a custom offer: node marketing/offers/render.cjs <folder>  →  <folder>/<folder>.pdf
const path = require("node:path");
const { chromium } = require("playwright");
(async () => {
  const dir = path.resolve(__dirname, process.argv[2]);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
  await p.goto("file://" + path.join(dir, "offer.html"));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const out = path.join(dir, `al-sole-${path.basename(dir)}.pdf`);
  await p.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });
  if (process.env.PREVIEW_DIR) {
    const pages = await p.$$(".page");
    for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.join(process.env.PREVIEW_DIR, `offer-${i + 1}.png`) });
  }
  console.log(out);
  await b.close();
})();
