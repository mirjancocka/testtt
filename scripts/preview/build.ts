/*
 * Builds a static, server-free preview of the public site (no admin) into .preview/.
 * Usage: start the built app on :3000, then `npx tsx scripts/preview/build.ts`.
 * All pages become sections of one index.html routed by #hash; forms run in preview mode.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { join } from "node:path";
import { BUDGETS, FORMATS, OCCASIONS, SERVICE_LEVELS } from "../../src/lib/enquiry-schema";
import { defaultSettings } from "../../src/lib/settings-schema";

const BASE = process.env.PREVIEW_SOURCE ?? "http://localhost:3000";
const OUT = join(process.cwd(), ".preview");

const PAGES: Record<string, { id: string; title: string }> = {
  "/": { id: "start", title: "Al Sole Catering – Catering mit Lieferung in Wedel & Hamburg" },
  "/hochzeitscatering": { id: "hochzeit", title: "Hochzeitscatering" },
  "/firmencatering": { id: "firmen", title: "Firmencatering" },
  "/private-feiern": { id: "private-feiern", title: "Private Feiern" },
  "/menues": { id: "menues", title: "Menüs" },
  "/liefergebiet": { id: "liefergebiet", title: "Liefergebiet" },
  "/ueber-uns": { id: "ueber-uns", title: "Über uns" },
  "/faq": { id: "faq", title: "Häufige Fragen" },
  "/kontakt": { id: "kontakt", title: "Kontakt" },
  "/anfrage": { id: "anfrage", title: "Angebot anfragen" },
  "/impressum": { id: "impressum", title: "Impressum" },
  "/datenschutz": { id: "datenschutz", title: "Datenschutz" },
};

const between = (html: string, start: string, end: string) => {
  const i = html.indexOf(start);
  if (i < 0) throw new Error(`marker not found: ${start}`);
  const j = html.indexOf(end, i);
  return html.slice(i, j + end.length);
};

function rewriteLinks(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/g, "")
    .replace(/ target="_blank"(?= [^>]*href="\/(datenschutz|impressum))/g, "")
    .replace(/href="(\/[a-z-]*)(\?[^"#]*)?(#[^"]*)?"/g, (m, path: string, query: string | undefined) => {
      const page = PAGES[path];
      if (!page) return m;
      const prefill = query ? ` data-prefill="${query.slice(1).replace(/&amp;/g, "&")}"` : "";
      return `href="#${page.id}"${prefill}`;
    })
    .replace(/ target="_blank"(?=[^>]*href="#)/g, "");
}

const savedImages = new Map<string, string>();

/** Points next/image tags at local copies, scaled down for the preview. */
async function localizeImages(html: string): Promise<string> {
  const tags = html.match(/<img\b[^>]*>/g) ?? [];
  for (const tag of tags) {
    const src = /src="\/_next\/image\?url=([^&"]+)/.exec(tag)?.[1];
    if (!src) continue;
    const original = decodeURIComponent(src);
    let local = savedImages.get(original);
    if (!local) {
      const name = original.split("/").pop()!.replace(/\.[0-9a-f]{6,}\./, ".");
      local = `images/${name.replace(/\.\w+$/, ".webp")}`;
      const res = await fetch(`${BASE}${original}`);
      const buf = await sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
      writeFileSync(join(OUT, local), buf);
      savedImages.set(original, local);
    }
    const next = tag
      .replace(/ srcSet="[^"]*"| srcset="[^"]*"| sizes="[^"]*"/g, "")
      .replace(/ src="[^"]*"/, ` src="${local}"`);
    html = html.replace(tag, next);
  }
  return html;
}

async function get(path: string) {
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.text();
}

async function main() {
  mkdirSync(join(OUT, "images"), { recursive: true });
  const home = await get("/");

  // stylesheet + fonts
  const cssHrefs = [...home.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  let css = "";
  for (const href of cssHrefs) css += await get(href);
  // The preview loads the same open-source fonts from Google Fonts instead of shipping font files.
  const fonts = new Set<string>();
  css = css.replace(/@font-face\{[^}]*\}/g, (m) => {
    fonts.add(m);
    return "";
  });
  css += ':root{--font-brand:"Bodoni Moda",ui-serif,serif;--font-display:"Fraunces",ui-serif,Georgia,serif;--font-sans:"Figtree",ui-sans-serif,system-ui,sans-serif}';
  writeFileSync(join(OUT, "styles.css"), css);

  const header = rewriteLinks(between(home, "<header", "</header>"));
  const footer = rewriteLinks(between(home, "<footer", "</footer>"));
  const mobileCta = rewriteLinks(between(home, '<div class="fixed inset-x-0 bottom-0', "</div></div>"));
  const icon = await get("/icon.svg");

  let sections = "";
  for (const [path, page] of Object.entries(PAGES)) {
    const html = await get(path);
    let main = between(html, '<main id="inhalt">', "</main>").replace(/^<main id="inhalt">/, "").replace(/<\/main>$/, "");
    if (path === "/anfrage") {
      // the interactive quote form is rebuilt client-side by preview.js
      const start = main.indexOf("<form");
      const end = main.indexOf("</form>", start) + "</form>".length;
      main = main.slice(0, start) + '<div id="quote-root"></div>' + main.slice(end);
    }
    sections += `<div data-page="${page.id}" data-title="${page.title}"${page.id === "start" ? "" : " hidden"}>${rewriteLinks(await localizeImages(main))}</div>\n`;
  }

  const data = {
    pages: Object.values(PAGES),
    areas: defaultSettings.serviceAreas,
    minLeadDays: defaultSettings.minLeadDays,
    minGuests: defaultSettings.minGuests,
    OCCASIONS,
    FORMATS,
    SERVICE_LEVELS,
    BUDGETS,
  };
  const js = readFileSync(join(process.cwd(), "scripts/preview/preview.js"), "utf8");

  const doc = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Al Sole Catering – Vorschau</title>
<meta name="claude:search" content="Vorschau der Website eines Catering-Betriebs aus Wedel mit Seiten für Hochzeiten, Firmen und private Feiern, Liefergebiet mit Postleitzahl-Prüfung, FAQ, Kontakt und einer dreistufigen Angebotsanfrage. Warmes mediterranes Design mit Illustration von Sonne und Schiff auf der Elbe. Formulare laufen im Vorschaumodus.">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400..900&family=Figtree:wght@300..900&family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..800,0..100;1,9..144,300..800,0..100&display=swap">
<link rel="stylesheet" href="styles.css">
<style>
.preview-bar{background:#2b2119;color:#fbf6ee;font:500 14px/1.4 "Figtree",system-ui,sans-serif;padding:8px 16px;text-align:center}
.preview-bar strong{color:#f6cf8f}
</style>
</head>
<body class="min-h-screen">
<div class="preview-bar" role="note"><strong>Vorschau</strong> · Formulare werden geprüft, aber nicht gesendet. Die Verwaltung (/admin) ist nicht enthalten.</div>
${header}
<main id="inhalt">
${sections}</main>
${footer}
${mobileCta}
<script>window.PREVIEW=${JSON.stringify(data).replace(/</g, "\\u003c")};</script>
<script>${js}</script>
</body>
</html>`;
  writeFileSync(join(OUT, "index.html"), doc);
  console.log(`preview built: ${Object.keys(PAGES).length} pages, ${fonts.size} font-face rules replaced, ${savedImages.size} photos, ${(doc.length / 1024).toFixed(0)} KB html`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
