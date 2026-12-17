/*
 * Renders one A4 brochure (2 pages) per published menu.
 *
 *   source/packages.json  – snapshot of the published menus (from the live database)
 *   source/settings.json  – phone, e-mail, address
 *   source/qr-<slug>.png  – QR code to /anfrage?menue=<slug>
 *
 * Output: public/broschueren/<slug>.pdf and src/lib/brochures.json. The website only links a
 * brochure while the menu in the database still matches the snapshot it was printed from,
 * so a changed price never goes out in an old PDF. See README.md in this folder.
 */
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "../..");
const SRC = path.join(__dirname, "source");
const OUT = path.join(ROOT, "public/broschueren");
const PREVIEW = process.env.PREVIEW_DIR || null;

const packages = JSON.parse(fs.readFileSync(path.join(SRC, "packages.json"), "utf8"));
const [site] = JSON.parse(fs.readFileSync(path.join(SRC, "settings.json"), "utf8"));

const CATEGORY = { fingerfood: "Fingerfood", buffet: "Buffet", menue: "Menü am Tisch", grill: "Grill & BBQ", office: "Büro & Lunch", dessert: "Desserts", getraenke: "Getränke" };
const DIETARY = {
  "vegetarisch-moeglich": "vegetarisch möglich", "vegan-moeglich": "vegan möglich", vegetarisch: "vegetarisch", vegan: "vegan",
  "glutenfrei-moeglich": "glutenfrei möglich", "laktosefrei-moeglich": "laktosefrei möglich",
};
/** Photos per menu: [cover, three for the gallery, one beside the menu on page 2]. Dishes from that menu or the look of our buffets. */
const PHOTOS = {
  "aperitivo-fingerfood": ["fingerfood-buffet-herbstlich-dekoriert", "vitello-tonnato-buffet", "frittierte-calamari-und-sardellen", "gegrillte-garnelen-buffet", "mediterranes-buffet-garnelen-calamari"],
  "buffet-mediterraneo": ["mediterranes-buffet-garnelen-calamari", "vitello-tonnato-buffet", "gegrillte-garnelen-buffet", "dessert-im-glas-mit-physalis", "frittierte-calamari-und-sardellen"],
  "menu-nozze": ["festtafel-sonnenblumen-kerzen", "abendgesellschaft-festsaal-kerzenlicht", "gegrillte-garnelen-buffet", "dessert-im-glas-mit-physalis", "vitello-tonnato-buffet"],
  "pranzo-ufficio": ["mini-burger-caprese-und-gemuese", "lachstatar-avocado-im-glas", "roastbeef-toertchen-parmesan", "dessert-im-glas-mit-physalis", "blaetterteig-pastetchen-kraeutercreme"],
};
const FALLBACK = ["mediterranes-buffet-garnelen-calamari", "vitello-tonnato-buffet", "lachstatar-avocado-im-glas", "dessert-im-glas-mit-physalis", "gegrillte-garnelen-buffet"];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const euro = (cents) => (cents / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const img = (name) => `img/${name}.jpg`;

/** Items ending in ":" are section headings; "oder" separates choices. */
function menuHtml(items) {
  return items
    .map((it) => {
      const t = it.trim();
      if (t.endsWith(":")) return `<li class="sec">${esc(t.slice(0, -1))}</li>`;
      if (/^oder$/i.test(t)) return `<li class="or">oder</li>`;
      return `<li>${esc(t)}</li>`;
    })
    .join("");
}

function page(p) {
  const photos = PHOTOS[p.slug] || FALLBACK;
  const guests = p.min_guests ? `ab ${p.min_guests} ${p.category === "office" ? "Personen" : "Gästen"}` : null;
  const price = p.price_per_person_cents != null ? euro(p.price_per_person_cents) : null;
  const diet = p.dietary.map((d) => `<span class="chip">${esc(DIETARY[d] || d)}</span>`).join("");
  const long = p.items.length > 11;
  const stand = new Date().toLocaleDateString("de-DE", { month: "long", year: "numeric" });

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc(p.name)} – ${esc(site.name)}</title>
<style>
@font-face{font-family:Bodoni;src:url(bodoni.woff2) format("woff2");font-weight:400 900}
@font-face{font-family:Fraunces;src:url(fraunces.woff2) format("woff2");font-weight:100 900}
@font-face{font-family:Fraunces;src:url(fraunces-italic.woff2) format("woff2");font-weight:100 900;font-style:italic}
@font-face{font-family:Figtree;src:url(figtree.woff2) format("woff2");font-weight:300 900;unicode-range:U+0000-00FF,U+2013-2022,U+20AC}
@font-face{font-family:Figtree;src:url(figtree-ext.woff2) format("woff2");font-weight:300 900}
@page{size:A4;margin:0}
*{margin:0;padding:0;box-sizing:border-box}
:root{--cream:#fbf6ee;--linen:#f3eadb;--sand:#e6d7bf;--ink:#2b2119;--soft:#5a4a3c;--terra:#b8492a;--saf:#e8a33d;--olive:#5b6634;--sea:#2f5d62}
html,body{background:var(--cream);color:var(--ink);font-family:Figtree,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;background:var(--cream)}
.page:last-child{page-break-after:auto}
.hero{position:absolute;inset:0 0 auto 0;height:158mm;background:url(${img(photos[0])}) center 55%/cover}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(43,33,25,.62) 0%,rgba(43,33,25,0) 26%,rgba(43,33,25,0) 42%,rgba(43,33,25,.75) 70%,rgba(43,33,25,.95) 100%)}
.topbar{position:absolute;z-index:2;left:14mm;right:14mm;top:11mm;display:flex;justify-content:space-between;align-items:center;color:var(--cream)}
.logo{font-family:Bodoni;font-size:9.5mm;line-height:1}
.logo small{display:block;font-family:Figtree;font-weight:700;font-size:2.5mm;letter-spacing:1.4mm;text-transform:uppercase;margin-top:1.6mm;opacity:.9}
.pill{background:var(--saf);color:var(--ink);font-weight:800;font-size:2.9mm;letter-spacing:.6mm;text-transform:uppercase;padding:2.2mm 4mm;border-radius:99mm}
.herotext{position:absolute;z-index:2;left:14mm;right:14mm;bottom:${297 - 152}mm;color:var(--cream);text-shadow:0 .4mm 2mm rgba(0,0,0,.35)}
.kicker{font-weight:700;font-size:3mm;letter-spacing:1.2mm;text-transform:uppercase;color:var(--saf)}
h1{font-family:Fraunces;font-weight:500;font-size:17mm;line-height:1;margin-top:2.5mm;letter-spacing:-.3mm}
.sum{font-family:Fraunces;font-style:italic;font-size:5.2mm;line-height:1.35;margin-top:3mm;max-width:160mm;opacity:.95}
.offer{position:absolute;left:14mm;right:14mm;top:166mm;display:flex;align-items:center;gap:7mm}
.pricebox{background:var(--ink);color:var(--cream);border-radius:4mm;padding:4.5mm 6mm}
.pricebox .from{font-size:3mm;font-weight:700;letter-spacing:.8mm;text-transform:uppercase;color:var(--saf)}
.pricebox .p{font-family:Fraunces;font-weight:600;font-size:12mm;line-height:1.05}
.pricebox .u{font-size:3mm;opacity:.85}
.meta{flex:1}
.meta .g{font-family:Fraunces;font-weight:600;font-size:6.4mm;color:var(--sea)}
.meta .n{font-size:3.3mm;color:var(--soft);margin-top:1mm;line-height:1.45}
.chips{display:flex;flex-wrap:wrap;gap:1.8mm;margin-top:3mm}
.chip{background:rgba(91,102,52,.12);color:#434c25;font-weight:700;font-size:2.8mm;padding:1.4mm 3mm;border-radius:99mm}
.gallery{position:absolute;left:14mm;right:14mm;top:204mm;display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:4mm;height:52mm}
.gallery div{border-radius:4mm;background-size:cover;background-position:center}
.strip{position:absolute;left:0;right:0;bottom:0;height:30mm;background:var(--ink);color:var(--cream);display:flex;align-items:center;padding:0 14mm;gap:8mm}
.strip .facts{flex:1;display:grid;grid-template-columns:repeat(3,auto);gap:2mm 8mm}
.fact b{display:block;font-family:Fraunces;font-weight:600;font-size:5.4mm;color:var(--saf);line-height:1.1}
.fact span{font-size:2.9mm;opacity:.85}
.strip .web{text-align:right;font-weight:800;font-size:4.2mm;line-height:1.35}
.strip .web span{display:block;font-weight:500;font-size:3.2mm;opacity:.85}
/* page 2 */
.p2{position:absolute;left:0;right:0;top:0;bottom:44mm;display:flex;flex-direction:column;padding-bottom:6mm}
.p2head{padding:14mm 14mm 0;display:flex;justify-content:space-between;align-items:flex-end;gap:8mm}
.p2head .k{font-weight:700;font-size:3mm;letter-spacing:1.2mm;text-transform:uppercase;color:var(--terra)}
.p2head h2{font-family:Fraunces;font-weight:500;font-size:11mm;line-height:1;margin-top:2mm}
.p2head h2 em{font-style:italic;color:var(--sea)}
.p2head .note{font-size:3mm;color:var(--soft);text-align:right;line-height:1.45;white-space:nowrap}
.menu{margin:7mm 14mm 0;background:#fff;border:.3mm solid var(--sand);border-radius:5mm;padding:7mm 8mm;display:grid;grid-template-columns:${long ? "1fr" : "1fr 62mm"};gap:8mm}
.menu ul{list-style:none;font-size:${long ? "3.55mm" : "4.1mm"};line-height:1.5;${long ? "columns:2;column-gap:10mm;" : ""}}
.menu li{padding-left:4.2mm;position:relative;break-inside:avoid;margin-bottom:.6mm}
.menu li::before{content:"";position:absolute;left:0;top:${long ? "1.95mm" : "2.25mm"};width:1.6mm;height:1.6mm;border-radius:50%;background:var(--saf)}
.menu li.sec{padding-left:0;font-weight:800;color:var(--olive);font-size:2.9mm;letter-spacing:.5mm;text-transform:uppercase;margin:3.2mm 0 1.2mm;break-after:avoid}
.menu li.sec:first-child{margin-top:0}
.menu li.or{padding-left:4.2mm;font-family:Fraunces;font-style:italic;color:var(--soft);font-size:3.3mm}
.menu li.sec::before,.menu li.or::before{display:none}
.menu .pic{border-radius:4mm;background:url(${img(photos[4])}) center/cover;min-height:62mm}
.menu .foot{grid-column:1/-1;border-top:.3mm dashed var(--sand);padding-top:4mm;display:flex;justify-content:space-between;align-items:baseline;gap:6mm;font-size:3.2mm;color:var(--soft)}
.menu .foot b{font-family:Fraunces;font-weight:600;font-size:6mm;color:var(--sea)}
.band{margin:7mm 14mm 0;display:grid;grid-template-columns:1.2fr 1fr;gap:7mm}
h4{font-family:Fraunces;font-weight:600;font-size:5.4mm}
.steps ol{list-style:none;margin-top:3mm;display:grid;gap:2.8mm}
.steps li{display:flex;gap:3.4mm;align-items:flex-start;font-size:3.2mm;line-height:1.4;color:var(--soft)}
.steps li b{color:var(--ink);display:block;font-size:3.4mm}
.num{flex:none;width:7mm;height:7mm;border-radius:50%;background:var(--olive);color:var(--cream);font-weight:800;font-size:3.4mm;display:grid;place-items:center}
.good{background:var(--linen);border-radius:4mm;padding:5mm 5.5mm}
.good ul{list-style:none;margin-top:2.6mm;display:grid;gap:2mm}
.good li{font-size:3.15mm;line-height:1.4;color:var(--soft);padding-left:5mm;position:relative}
.good li::before{content:"✓";position:absolute;left:0;color:var(--olive);font-weight:800}
.venue{flex:1;min-height:28mm;margin:7mm 14mm 0;border-radius:5mm;overflow:hidden;position:relative;background:url(${img("festsaal-eingedeckt-am-wasser")}) center 60%/cover;display:flex;align-items:flex-end}
.venue::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(47,93,98,.92) 0%,rgba(47,93,98,.55) 45%,rgba(47,93,98,0) 75%)}
.venue div{position:relative;z-index:1;padding:5mm 6mm;color:var(--cream);max-width:105mm}
.venue p{font-size:3.1mm;line-height:1.45;margin-top:1.2mm;opacity:.95}
.small{margin:3.5mm 14mm 0;font-size:2.6mm;color:var(--soft);opacity:.85}
.contact{position:absolute;left:0;right:0;bottom:0;height:44mm;background:var(--ink);color:var(--cream);display:flex;align-items:center;gap:8mm;padding:0 14mm}
.qr{flex:none;width:32mm;height:32mm;background:#fff;border-radius:2.5mm;padding:1.4mm}
.qr img{width:100%;height:100%;display:block}
.cta{flex:1}
.cta .k{font-weight:700;font-size:2.9mm;letter-spacing:1mm;text-transform:uppercase;color:var(--saf)}
.cta h5{font-family:Fraunces;font-weight:500;font-size:7.2mm;line-height:1.1;margin-top:1.2mm}
.cta .u{font-weight:800;font-size:5mm;margin-top:2mm}
.cta .a{font-size:3.2mm;opacity:.85;margin-top:1.2mm}
</style></head><body>

<section class="page">
  <div class="hero"></div>
  <div class="topbar"><div class="logo">Al Sole<small>Catering · Wedel</small></div><div class="pill">${esc(CATEGORY[p.category] || "Catering")}</div></div>
  <div class="herotext">
    <div class="kicker">Catering für Wedel, Hamburg &amp; Umgebung</div>
    <h1>${esc(p.name)}</h1>
    ${p.summary ? `<p class="sum">${esc(p.summary)}</p>` : ""}
  </div>
  <div class="offer">
    ${price ? `<div class="pricebox"><div class="from">ab</div><div class="p">${price}</div><div class="u">pro Person · inkl. MwSt.</div></div>` : `<div class="pricebox"><div class="p">Preis auf Anfrage</div></div>`}
    <div class="meta">
      ${guests ? `<div class="g">${guests}</div>` : ""}
      <div class="n">Frisch zubereitet von Al Sole am Strandbaddamm in Wedel und zu Ihnen geliefert. Individuell anpassbar – sprechen Sie uns an.</div>
      ${diet ? `<div class="chips">${diet}</div>` : ""}
    </div>
  </div>
  <div class="gallery">${photos.slice(1, 4).map((n) => `<div style="background-image:url(${img(n)})"></div>`).join("")}</div>
  <div class="strip">
    <div class="facts">
      ${guests ? `<div class="fact"><b>${guests.replace(/ (Gästen|Personen)$/, "")}</b><span>${guests.endsWith("Personen") ? "Personen" : "Gästen"}</span></div>` : ""}
      <div class="fact"><b>${site.lead} Tage</b><span>Vorlauf genügen</span></div>
      <div class="fact"><b>Hamburg</b><span>&amp; Kreis Pinneberg</span></div>
    </div>
    <div class="web">alsolecatering.de<span>${esc(site.phone)}</span></div>
  </div>
</section>

<section class="page">
  <div class="p2">
  <div class="p2head">
    <div><div class="k">Das Menü · ${esc(CATEGORY[p.category] || "Catering")}</div><h2>${esc(p.name)}</h2></div>
    <div class="note">Stand: ${stand}<br>Preise pro Person inkl. MwSt.</div>
  </div>
  <div class="menu">
    <ul>${menuHtml(p.items)}</ul>
    ${long ? "" : `<div class="pic"></div>`}
    <div class="foot"><span>${guests ? esc(guests) + " · " : ""}Gerichte und Mengen passen wir gern an Ihr Fest an</span>${price ? `<span>ab <b>${price}</b> p. P.</span>` : ""}</div>
  </div>
  <div class="band">
    <div class="steps">
      <h4>So einfach geht's</h4>
      <ol>
        <li><span class="num">1</span><span><b>Anfragen</b>Datum, Gästezahl, Ort und Wünsche – online in wenigen Schritten. Kostenlos und unverbindlich.</span></li>
        <li><span class="num">2</span><span><b>Angebot erhalten</b>Wir melden uns persönlich und schicken Ihnen ein schriftliches Angebot.</span></li>
        <li><span class="num">3</span><span><b>Genießen</b>Wir kochen, liefern und bauen auf Wunsch auf – Sie feiern.</span></li>
      </ol>
    </div>
    <div class="good">
      <h4>Gut zu wissen</h4>
      <ul>
        <li>Lieferung in ganz Hamburg, im Kreis Pinneberg auf Anfrage</li>
        <li>Lieferung, Aufbau, Geschirr und Personal stimmen wir im Angebot ab</li>
        <li>Allergeninformationen zu jedem Angebot</li>
      </ul>
    </div>
  </div>
  <div class="venue"><div><h4>Oder feiern Sie bei uns</h4><p>Unser Saal am Wasser am Strandbaddamm in Wedel – für Hochzeiten, Geburtstage und Firmenfeiern.</p></div></div>
  <p class="small">Fotos: Beispiele aus unserer Küche. Maßgeblich sind Speisen, Preise und Leistungen in Ihrem schriftlichen Angebot.</p>
  </div>
  <div class="contact">
    <div class="qr"><img src="qr-${p.slug}.png" alt=""></div>
    <div class="cta">
      <div class="k">Scannen &amp; „${esc(p.name)}“ unverbindlich anfragen</div>
      <h5>Erzählen Sie uns von Ihrem Fest.</h5>
      <div class="u">alsolecatering.de · ${esc(site.phone)}</div>
      <div class="a">${esc(site.name)} · ${esc(site.street)} · ${esc(site.plz)} ${esc(site.city)} · ${esc(site.email)}</div>
    </div>
  </div>
</section>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const index = {};
  for (const p of packages) {
    const htmlFile = path.join(SRC, `_${p.slug}.html`);
    fs.writeFileSync(htmlFile, page(p));
    const tab = await browser.newPage({ viewport: { width: 794, height: 1123 } });
    await tab.goto("file://" + htmlFile);
    await tab.evaluate(() => document.fonts.ready);
    await tab.waitForTimeout(300);
    const file = `al-sole-${p.slug}.pdf`;
    await tab.pdf({ path: path.join(OUT, file), format: "A4", printBackground: true, preferCSSPageSize: true });
    if (PREVIEW) {
      const pages = await tab.$$(".page");
      for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.join(PREVIEW, `${p.slug}-${i + 1}.png`) });
    }
    const overflow = await tab.evaluate(() => {
      const bad = [];
      for (const pg of document.querySelectorAll(".page")) {
        const r = pg.getBoundingClientRect();
        for (const el of pg.querySelectorAll(".menu,.band,.small,.gallery,.offer,.venue"))
          if (el.getBoundingClientRect().bottom > r.bottom - 1) bad.push(el.className);
      }
      const venue = document.querySelector(".venue"), contact = document.querySelector(".contact");
      if (venue && venue.getBoundingClientRect().height < 100) bad.push("venue banner squeezed");
      if (contact && document.querySelector(".small").getBoundingClientRect().bottom > contact.getBoundingClientRect().top) bad.push("text under contact bar");
      return bad;
    });
    if (overflow.length) console.warn(`! ${p.slug}: layout overflow`, overflow);
    await tab.close();
    fs.unlinkSync(htmlFile);
    index[p.slug] = {
      file: `/broschueren/${file}`,
      bytes: fs.statSync(path.join(OUT, file)).size,
      // what the PDF shows; the site hides the link once the live menu differs
      snapshot: { name: p.name, summary: p.summary, items: p.items, dietary: p.dietary, price_per_person_cents: p.price_per_person_cents, min_guests: p.min_guests },
    };
    console.log(`✓ ${file} (${Math.round(index[p.slug].bytes / 1024)} KB)`);
  }
  await browser.close();
  fs.writeFileSync(path.join(ROOT, "src/lib/brochures.json"), JSON.stringify(index, null, 2) + "\n");
})();
