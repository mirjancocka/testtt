import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, clip, degrees, endPath, popGraphicsState, pushGraphicsState, rectangle, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import { computeTotals, euroDe, qtyDe, type DocItem } from "./document-math";
import type { DocumentRow, Seller } from "./documents";
import { siteUrl } from "./format";

/*
 * A two-page photo brochure made from an offer: the title, intro, positions,
 * prices and closing text the offer was written with, laid out like the menu
 * brochures (cover photo, price box, gallery, menu card, venue banner). It is
 * rendered on the fly, so it always shows what the offer says right now.
 * Uses the PDF standard fonts and the clean photos in /public/angebot-fotos.
 */

const W = 595.28;
const H = 841.89;
const M = 40;
const INK = rgb(0.17, 0.13, 0.1);
const SOFT = rgb(0.42, 0.37, 0.33);
const CREAM = rgb(0.98, 0.96, 0.92);
const LINEN = rgb(0.95, 0.92, 0.86);
const SAND = rgb(0.86, 0.82, 0.76);
const SAFFRON = rgb(0.91, 0.66, 0.24);
const SEA = rgb(0.13, 0.4, 0.42);
const DARK = rgb(0.1, 0.08, 0.06);

type Fonts = { regular: PDFFont; bold: PDFFont; serif: PDFFont; serifBold: PDFFont; serifItalic: PDFFont };

/** Photo sets: cover, three gallery photos. Picked by what the offer is about. */
const PHOTO_SETS: { match: RegExp; photos: string[] }[] = [
  { match: /hochzeit|nozze|braut|trauung/i, photos: ["festtafel", "abendgesellschaft", "dessert", "garnelen"] },
  { match: /fingerfood|aperitivo|empfang|stehempfang|häppchen/i, photos: ["fingerfoodBuffet", "baellchen", "miniBurgerBunt", "blaetterteig"] },
  { match: /büro|pranzo|mittag|business|firma/i, photos: ["lachstatar", "roastbeef", "miniBurgerCaprese", "dessert"] },
  { match: /buffet|mediterran|vitello|calamari|garnelen/i, photos: ["buffet", "vitello", "calamari", "garnelen"] },
  { match: /geburtstag|jubiläum|feier/i, photos: ["buffet", "geburtstag", "garnelen", "dessert"] },
];
const DEFAULT_PHOTOS = ["buffet", "garnelen", "fingerfoodBuffet", "dessert"];
const VENUE_PHOTO = "festsaal";

export function photosForOffer(doc: Pick<DocumentRow, "title" | "items">): string[] {
  const text = [doc.title, ...doc.items.map((i) => i.description)].join("\n");
  return PHOTO_SETS.find((s) => s.match.test(text))?.photos ?? DEFAULT_PHOTOS;
}

const loadPhoto = (name: string) => loadAsset(`${name}.jpg`);

async function loadAsset(file: string): Promise<Buffer | null> {
  const rel = `/angebot-fotos/${file}`;
  try {
    return await readFile(path.join(process.cwd(), "public", rel));
  } catch {
    try {
      const res = await fetch(`${siteUrl()}${rel}`, { cache: "no-store" });
      return res.ok ? Buffer.from(await res.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }
}

function safe(font: PDFFont, text: string): string {
  const supported = new Set(font.getCharacterSet());
  return Array.from(text.replace(/\t/g, " ").replace(/[–—]/g, "–").replace(/[→]/g, "->"))
    .map((ch) => (ch === "\n" || supported.has(ch.codePointAt(0) ?? 0) ? ch : "?"))
    .join("");
}

function wrap(font: PDFFont, size: number, text: string, width: number): string[] {
  const out: string[] = [];
  for (const para of safe(font, text).split("\n")) {
    let line = "";
    for (const word of para.split(/ +/)) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) <= width || !line) {
        line = next;
        continue;
      }
      out.push(line);
      line = word;
    }
    out.push(line);
  }
  return out;
}

/** "Name\nVorspeisen: a, b; Hauptgang: c" → heading plus titled sections of dishes. */
export function parseItem(description: string): { heading: string; sections: { title: string | null; dishes: string[] }[] } {
  let [first, ...rest] = description.split("\n");
  // one line written as "Menu name: Section: dishes; Section: dishes" – the name comes first
  const oneLine = !rest.length && first.match(/^([^:;]{2,60}):\s*([^:;]{2,40}:.*)$/);
  if (oneLine) [first, rest] = [oneLine[1], [oneLine[2]]];
  // "· 7 %" style VAT notes pasted into the text are shown elsewhere
  rest = rest.map((r) => r.replace(/\s*·\s*\d+\s*%\s*$/, ""));
  first = first.replace(/\s*·\s*\d+\s*%\s*$/, "");
  const sections: { title: string | null; dishes: string[] }[] = [];
  for (const seg of rest.join("\n").split(/\n|;\s*/).map((s) => s.trim()).filter(Boolean)) {
    const m = seg.match(/^([^:]{2,40}):\s*(.+)$/);
    const dishes = (m ? m[2] : seg).split(/,\s+(?![^()]*\))/).map((d) => d.trim()).filter(Boolean).map((d) => d[0].toUpperCase() + d.slice(1));
    if (m) sections.push({ title: m[1].trim(), dishes });
    else if (sections.length && sections[sections.length - 1].title === null) sections[sections.length - 1].dishes.push(...dishes);
    else sections.push({ title: null, dishes });
  }
  return { heading: first.trim(), sections };
}

const perPerson = (it: DocItem) => /pers|gast|gäste|person/i.test(it.unit);
const fmtDate = (iso: string | null) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : "";

export async function renderOfferBrochure(doc: DocumentRow, fallbackSeller: Seller, opts: { draft?: boolean } = {}): Promise<Uint8Array> {
  const seller = doc.seller ?? fallbackSeller;
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${doc.title || "Ihr Catering-Angebot"} – ${seller.brand}`);
  pdf.setAuthor(seller.name);
  pdf.setCreator(seller.brand);
  pdf.setLanguage("de-DE");
  const f: Fonts = {
    regular: await pdf.embedFont(StandardFonts.Helvetica),
    bold: await pdf.embedFont(StandardFonts.HelveticaBold),
    serif: await pdf.embedFont(StandardFonts.TimesRoman),
    serifBold: await pdf.embedFont(StandardFonts.TimesRomanBold),
    serifItalic: await pdf.embedFont(StandardFonts.TimesRomanItalic),
  };
  const images = new Map<string, PDFImage>();
  const names = photosForOffer(doc);
  for (const n of [...names, VENUE_PHOTO]) {
    const bytes = await loadPhoto(n);
    if (bytes) images.set(n, await pdf.embedJpg(bytes));
  }

  const totals = computeTotals(doc.items, doc.prices_gross, doc.small_business);
  const rates = [...new Set(doc.items.filter((i) => i.unitPriceCents > 0).map((i) => i.vatRate))];
  const vatNote = (rate?: number) => {
    if (doc.small_business) return "Gemäß § 19 UStG ohne Umsatzsteuer";
    const r = rate ?? (rates.length === 1 ? rates[0] : null);
    const label = r !== null && r !== undefined ? `${r} % MwSt.` : "MwSt.";
    return doc.prices_gross ? `inkl. ${label}` : `zzgl. ${label}`;
  };
  const gross = (it: DocItem) =>
    doc.prices_gross || doc.small_business ? it.unitPriceCents : Math.round(it.unitPriceCents * (1 + it.vatRate / 100));
  const main = doc.items.find((i) => perPerson(i) && i.unitPriceCents > 0);
  const guests = main ? main.quantity : null;
  const parsed = doc.items.map((it) => ({ it, ...parseItem(it.description) }));
  const title = doc.title || parsed[0]?.heading || "Ihr Catering-Angebot";

  let page!: PDFPage;
  const text = (s: string, x: number, y: number, size: number, font: PDFFont, color: RGB = INK, opacity = 1) =>
    page.drawText(safe(font, s), { x, y, size, font, color, opacity });
  const right = (s: string, xr: number, y: number, size: number, font: PDFFont, color: RGB = INK) =>
    text(s, xr - font.widthOfTextAtSize(safe(font, s), size), y, size, font, color);
  const spaced = (s: string, x: number, y: number, size: number, font: PDFFont, color: RGB, tracking = 1.6) => {
    let cx = x;
    for (const ch of safe(font, s.toUpperCase())) {
      page.drawText(ch, { x: cx, y, size, font, color });
      cx += font.widthOfTextAtSize(ch, size) + tracking;
    }
    return cx - x;
  };
  const roundRect = (x: number, y: number, w: number, h: number, r: number, color: RGB, opacity = 1) =>
    page.drawSvgPath(
      `M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z`,
      { x, y: y + h, color, opacity, borderWidth: 0 },
    );
  /** Draws a photo cropped to fill the box (like CSS object-fit: cover). */
  const photo = (name: string, x: number, y: number, w: number, h: number) => {
    const img = images.get(name);
    if (!img) {
      page.drawRectangle({ x, y, width: w, height: h, color: LINEN });
      return;
    }
    const scale = Math.max(w / img.width, h / img.height);
    const iw = img.width * scale;
    const ih = img.height * scale;
    page.pushOperators(...clipRect(x, y, w, h));
    page.drawImage(img, { x: x + (w - iw) / 2, y: y + (h - ih) / 2, width: iw, height: ih });
    page.pushOperators(...endClip());
  };
  const watermark = () => {
    if (opts.draft) page.drawText("ENTWURF", { x: 120, y: 330, size: 110, font: f.bold, color: rgb(0.93, 0.9, 0.86), rotate: degrees(35), opacity: 0.7 });
  };
  const footer = () => {
    page.drawRectangle({ x: 0, y: 0, width: W, height: 62, color: DARK });
    const contact = [seller.street, [seller.postalCode, seller.city].filter(Boolean).join(" ")].filter(Boolean).join(" · ");
    text(seller.brand, M, 34, 16, f.serif, CREAM);
    text(contact || seller.name, M, 18, 8, f.regular, SAND);
    let y = 38;
    for (const l of [seller.phone, seller.email, seller.website.replace(/^https?:\/\/(www\.)?/, "")].filter(Boolean) as string[]) {
      right(l, W - M, y, l === seller.phone ? 11 : 8.5, l === seller.phone ? f.bold : f.regular, l === seller.phone ? CREAM : SAND);
      y -= 12;
    }
  };

  // ---------- page 1: cover ----------
  page = pdf.addPage([W, H]);
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: CREAM });
  const coverH = 400;
  photo(names[0], 0, H - coverH, W, coverH);
  // black overlay: light at the top, dark behind the title
  const fade = await loadAsset("verlauf.png");
  if (fade) page.drawImage(await pdf.embedPng(fade), { x: 0, y: H - coverH, width: W, height: coverH });
  else page.drawRectangle({ x: 0, y: H - coverH, width: W, height: coverH, color: DARK, opacity: 0.5 });
  text(seller.brand, M, H - 62, 26, f.serif, CREAM);
  spaced("Catering · Wedel", M + 1, H - 78, 6.5, f.regular, CREAM, 2.2);
  const chip = "Ihr Catering-Angebot";
  const chipW = f.bold.widthOfTextAtSize(chip.toUpperCase(), 7) + chip.length * 1.4 + 22;
  roundRect(W - M - chipW, H - 70, chipW, 20, 10, SAFFRON);
  spaced(chip, W - M - chipW + 11, H - 63, 7, f.bold, DARK, 1.4);

  let y = H - coverH + 150;
  const kicker = doc.customer_company || doc.customer_name ? `Für ${doc.customer_company || doc.customer_name}` : "Für Ihre Feier";
  spaced(kicker, M, y, 7.5, f.bold, SAFFRON, 2);
  const titleLines = wrap(f.serifBold, 34, title, W - 2 * M).slice(0, 2);
  y -= 38;
  for (const l of titleLines) {
    text(l, M, y, 34, f.serifBold, CREAM);
    y -= 36;
  }
  const intro = (doc.intro || "").replace(/\s+/g, " ").trim();
  if (intro) {
    const lines = wrap(f.serifItalic, 12.5, intro, W - 2 * M - 40);
    for (const l of lines.slice(0, 3)) {
      text(lines.length > 3 && l === lines[2] ? `${l.replace(/[ ,.;:]+\S*$/, "")} …` : l, M, y + 4, 12.5, f.serifItalic, CREAM);
      y -= 16;
    }
  }

  // price box + facts
  const boxY = H - coverH - 30 - 104;
  roundRect(M, boxY, 190, 104, 10, DARK);
  if (main) {
    spaced("Pro Person", M + 16, boxY + 80, 7, f.bold, SAFFRON, 1.8);
    text(euroDe(main.unitPriceCents), M + 16, boxY + 44, 30, f.serifBold, CREAM);
    const note = doc.small_business || doc.prices_gross
      ? vatNote(main.vatRate)
      : `${vatNote(main.vatRate)} (${euroDe(gross(main))} brutto)`;
    for (const [i, l] of wrap(f.regular, 7.5, note, 160).entries()) text(l, M + 16, boxY + 26 - i * 10, 7.5, f.regular, SAND);
  } else {
    spaced("Gesamtpreis", M + 16, boxY + 80, 7, f.bold, SAFFRON, 1.8);
    text(euroDe(totals.grossCents), M + 16, boxY + 44, 28, f.serifBold, CREAM);
    text(doc.small_business ? vatNote() : "inkl. MwSt.", M + 16, boxY + 26, 7.5, f.regular, SAND);
  }
  const fx = M + 210;
  let fy = boxY + 84;
  const headline = [guests ? `${qtyDe(guests)} Gäste` : null, doc.service_date].filter(Boolean).join(" · ") || "Ihr Angebot auf einen Blick";
  for (const l of wrap(f.serifBold, 17, headline, W - M - fx)) {
    text(l, fx, fy, 17, f.serifBold, SEA);
    fy -= 20;
  }
  fy -= 2;
  const facts = [
    doc.number ? `Angebot ${doc.number}${doc.issue_date ? ` vom ${fmtDate(doc.issue_date)}` : ""}` : "Angebot (Entwurf)",
    doc.valid_until ? `Gültig bis ${fmtDate(doc.valid_until)}` : null,
    `Gesamtbetrag ${euroDe(totals.grossCents)}${doc.small_business ? "" : " inkl. MwSt."}`,
  ].filter(Boolean) as string[];
  for (const l of facts) {
    text(l, fx, fy, 9, f.regular, SOFT);
    fy -= 13;
  }

  // gallery
  const gy = 62 + 26;
  const gh = boxY - 26 - gy;
  const gw = (W - 2 * M - 2 * 12) / 3;
  names.slice(1, 4).forEach((n, i) => photo(n, M + i * (gw + 12), gy, gw, gh));
  footer();
  watermark();

  // ---------- page 2+: the offer in detail ----------
  const newDetailPage = (cont: boolean) => {
    page = pdf.addPage([W, H]);
    page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: CREAM });
    spaced(cont ? "Ihr Angebot – Fortsetzung" : "Ihr Angebot im Detail", M, H - 52, 7.5, f.bold, SAFFRON, 2);
    let ty = H - 82;
    if (!cont) {
      for (const l of wrap(f.serifBold, 24, title, W - 2 * M - 140).slice(0, 2)) {
        text(l, M, ty, 24, f.serifBold, INK);
        ty -= 26;
      }
      const stand = doc.issue_date ? `Stand: ${fmtDate(doc.issue_date)}` : "";
      right(stand, W - M, H - 74, 8, f.regular, SOFT);
      right(doc.small_business ? "ohne USt. (§ 19 UStG)" : doc.prices_gross ? "Preise inkl. MwSt." : "Preise zzgl. MwSt.", W - M, H - 85, 8, f.regular, SOFT);
    }
    footer();
    watermark();
    return ty - 8;
  };
  y = newDetailPage(false);
  const BOTTOM = 62 + 30;
  const colW = W - 2 * M - 28;

  for (const { it, heading, sections } of parsed) {
    // measure the card first so it can move to a new page in one piece where it fits
    const lines: { kind: "title" | "dish"; text: string }[] = [];
    for (const s of sections) {
      if (s.title) lines.push({ kind: "title", text: s.title });
      for (const d of s.dishes) for (const [i, l] of wrap(f.regular, 9.5, d, colW - 14).entries()) lines.push({ kind: "dish", text: (i ? " " : "•") + l });
    }
    const headLines = wrap(f.serifBold, 14, heading, colW - 150);
    const cardH = 18 + headLines.length * 17 + lines.reduce((h, l) => h + (l.kind === "title" ? 17 : 13), 0) + (lines.length ? 6 : 0) + 12;
    if (y - cardH < BOTTOM && y < H - 140) y = newDetailPage(true);
    const top = y;
    const h = Math.min(cardH, top - BOTTOM);
    roundRect(M, top - h, W - 2 * M, h, 9, rgb(1, 1, 1));
    let cy = top - 24;
    for (const l of headLines) {
      text(l, M + 14, cy, 14, f.serifBold, INK);
      cy -= 17;
    }
    const price = it.unitPriceCents
      ? `${qtyDe(it.quantity)} ${it.unit} × ${euroDe(it.unitPriceCents)}`
      : it.quantity && it.unit ? `${qtyDe(it.quantity)} ${it.unit}` : "";
    if (price) right(price, W - M - 14, top - 22, 9, f.regular, SOFT);
    if (it.unitPriceCents) right(euroDe(Math.round(it.quantity * it.unitPriceCents)), W - M - 14, top - 36, 12, f.bold, SEA);
    if (lines.length) cy -= 4;
    for (const l of lines) {
      if (cy < BOTTOM + 8) {
        y = newDetailPage(true);
        cy = y - 14;
      }
      if (l.kind === "title") {
        cy -= 4;
        spaced(l.text, M + 14, cy, 7, f.bold, SAFFRON, 1.6);
        cy -= 13;
      } else {
        if (l.text.startsWith("•")) page.drawCircle({ x: M + 17, y: cy + 3, size: 1.8, color: SAFFRON });
        text(l.text.slice(1), M + 26, cy, 9.5, f.regular, INK);
        cy -= 13;
      }
    }
    y = Math.min(top - cardH, cy - 4) - 12;
  }

  // totals
  const groups = doc.small_business ? [] : totals.groups.filter((g) => g.grossCents);
  const totH = 30 + (doc.small_business ? 14 : 14 + groups.length * 14) + 10;
  if (y - totH < BOTTOM) y = newDetailPage(true);
  const tx = W - M - 230;
  let ty = y - 4;
  page.drawLine({ start: { x: tx, y: ty + 8 }, end: { x: W - M, y: ty + 8 }, thickness: 0.6, color: SAND });
  if (!doc.small_business) {
    text("Summe netto", tx, ty - 6, 9, f.regular, SOFT);
    right(euroDe(totals.netCents), W - M, ty - 6, 9, f.regular, SOFT);
    ty -= 14;
    for (const g of groups) {
      text(`zzgl. ${g.rate} % MwSt.`, tx, ty - 6, 9, f.regular, SOFT);
      right(euroDe(g.vatCents), W - M, ty - 6, 9, f.regular, SOFT);
      ty -= 14;
    }
  }
  text(doc.small_business ? "Gesamtbetrag (§ 19 UStG)" : "Gesamtbetrag", tx, ty - 12, 11, f.bold, INK);
  right(euroDe(totals.grossCents), W - M, ty - 12, 13, f.bold, SEA);
  y = ty - 34;

  // closing text, then the venue banner where there is room
  const closing = (doc.closing || "").trim();
  if (closing) {
    const cl = wrap(f.regular, 9.5, closing, W - 2 * M);
    if (y - cl.length * 13 < BOTTOM) y = newDetailPage(true);
    for (const l of cl) {
      text(l, M, y, 9.5, f.regular, SOFT);
      y -= 13;
    }
    y -= 10;
  }
  const bannerH = Math.min(150, y - BOTTOM + 4);
  if (bannerH >= 90 && images.has(VENUE_PHOTO)) {
    const by = y - bannerH;
    photo(VENUE_PHOTO, M, by, W - 2 * M, bannerH);
    page.drawRectangle({ x: M, y: by, width: (W - 2 * M) * 0.62, height: bannerH, color: DARK, opacity: 0.72 });
    text("Oder feiern Sie bei uns", M + 18, by + bannerH - 38, 17, f.serifBold, CREAM);
    for (const [i, l] of wrap(f.regular, 8.5, "Unser Saal am Wasser am Strandbaddamm in Wedel – für Hochzeiten, Geburtstage und Firmenfeiern.", (W - 2 * M) * 0.62 - 36).entries())
      text(l, M + 18, by + bannerH - 58 - i * 12, 8.5, f.regular, SAND);
  }
  text("Fotos: Beispiele aus unserer Küche. Maßgeblich sind die Positionen und Preise im Angebot.", M, 62 + 10, 6.5, f.regular, SOFT);

  return pdf.save();
}

export const offerBrochureFilename = (doc: Pick<DocumentRow, "number">) =>
  `Angebot-${doc.number ?? "Entwurf"}-Broschuere.pdf`;

// --- clipping helpers (pdf-lib has no high-level clip API) ---
const clipRect = (x: number, y: number, w: number, h: number) => [pushGraphicsState(), rectangle(x, y, w, h), clip(), endPath()];
const endClip = () => [popGraphicsState()];
