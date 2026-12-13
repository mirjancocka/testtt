import "server-only";
import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { computeTotals, euroDe, qtyDe } from "./document-math";
import type { DocumentRow, Seller } from "./documents";

/*
 * A4 offer / invoice in the usual German business-letter layout (DIN 5008-ish):
 * sender line and address in the window area, info block on the right, item
 * table with per-rate VAT summary and a footer with bank and tax details.
 * Uses the PDF standard fonts, so no font files are needed at runtime.
 */

const A4: [number, number] = [595.28, 841.89];
const ML = 62; // left margin
const MR = 50;
const W = A4[0] - ML - MR;
const INK = rgb(0.17, 0.13, 0.1);
const SOFT = rgb(0.42, 0.37, 0.33);
const ACCENT = rgb(0.71, 0.33, 0.2);
const LINE = rgb(0.86, 0.82, 0.76);
const FOOTER_TOP = 92;

const fmtDate = (iso: string | null) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : "");

type Fonts = { regular: PDFFont; bold: PDFFont; brand: PDFFont };

/** Replaces characters the standard fonts cannot encode. */
function safe(font: PDFFont, text: string): string {
  const supported = new Set(font.getCharacterSet());
  return Array.from(text.replace(/\t/g, " ").replace(/[→]/g, "->"))
    .map((ch) => (ch === "\n" || supported.has(ch.codePointAt(0) ?? 0) ? ch : "?"))
    .join("");
}

function wrap(font: PDFFont, size: number, text: string, width: number): string[] {
  const out: string[] = [];
  for (const para of safe(font, text).split("\n")) {
    let line = "";
    for (const word of para.split(/ +/)) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) <= width) {
        line = next;
        continue;
      }
      if (line) out.push(line);
      // hard-break words longer than the column
      let w = word;
      while (font.widthOfTextAtSize(w, size) > width && w.length > 1) {
        let cut = w.length - 1;
        while (cut > 1 && font.widthOfTextAtSize(w.slice(0, cut), size) > width) cut--;
        out.push(w.slice(0, cut));
        w = w.slice(cut);
      }
      line = w;
    }
    out.push(line);
  }
  return out;
}

export async function renderDocumentPdf(doc: DocumentRow, fallbackSeller: Seller, opts: { draft?: boolean } = {}): Promise<Uint8Array> {
  const seller = doc.seller ?? fallbackSeller;
  const pdf = await PDFDocument.create();
  const kindLabel = doc.kind === "offer" ? "Angebot" : doc.title.startsWith("Stornorechnung") ? "Stornorechnung" : "Rechnung";
  pdf.setTitle(`${kindLabel} ${doc.number ?? "Entwurf"}`);
  pdf.setAuthor(seller.name);
  pdf.setCreator(seller.brand);
  pdf.setLanguage("de-DE");
  const f: Fonts = {
    regular: await pdf.embedFont(StandardFonts.Helvetica),
    bold: await pdf.embedFont(StandardFonts.HelveticaBold),
    brand: await pdf.embedFont(StandardFonts.TimesRoman),
  };
  const totals = computeTotals(doc.items, doc.prices_gross, doc.small_business);
  const pages: PDFPage[] = [];
  let page!: PDFPage;
  let y = 0;

  const text = (s: string, x: number, yy: number, size = 9.5, font = f.regular, color = INK) =>
    page.drawText(safe(font, s), { x, y: yy, size, font, color });
  const right = (s: string, xr: number, yy: number, size = 9.5, font = f.regular, color = INK) =>
    text(s, xr - font.widthOfTextAtSize(safe(font, s), size), yy, size, font, color);

  const newPage = () => {
    page = pdf.addPage(A4);
    pages.push(page);
    if (opts.draft) {
      page.drawText("ENTWURF", { x: 120, y: 330, size: 110, font: f.bold, color: rgb(0.93, 0.9, 0.86), rotate: degrees(35) });
    }
    y = A4[1] - 60;
    if (pages.length > 1) {
      text(`${kindLabel} ${doc.number ?? "(Entwurf)"} – Fortsetzung`, ML, y, 9, f.regular, SOFT);
      y -= 30;
    }
  };

  const ensure = (h: number) => {
    if (y - h < FOOTER_TOP + 20) newPage();
  };

  newPage();

  // brand + sender block (top right)
  page.drawText(safe(f.brand, seller.brand), { x: ML, y: A4[1] - 78, size: 26, font: f.brand, color: ACCENT });
  let ry = A4[1] - 58;
  for (const l of [seller.name, seller.street, [seller.postalCode, seller.city].filter(Boolean).join(" "), seller.phone && `Tel. ${seller.phone}`, seller.email, seller.website].filter(Boolean) as string[]) {
    right(l, A4[0] - MR, ry, 8.5, f.regular, SOFT);
    ry -= 11.5;
  }

  // address window (DIN 5008: 45 mm from top, 20 mm from left)
  const winTop = A4[1] - 128;
  const senderLine = [seller.name, seller.street, [seller.postalCode, seller.city].filter(Boolean).join(" ")].filter(Boolean).join(" · ");
  text(senderLine, ML, winTop, 7, f.regular, SOFT);
  page.drawLine({ start: { x: ML, y: winTop - 3 }, end: { x: ML + 240, y: winTop - 3 }, thickness: 0.4, color: LINE });
  let ay = winTop - 18;
  for (const l of [doc.customer_company, doc.customer_name, doc.customer_street, [doc.customer_postal_code, doc.customer_city].filter(Boolean).join(" ")].filter(Boolean) as string[]) {
    text(l, ML, ay, 10.5);
    ay -= 14;
  }

  // info block (right)
  const info: [string, string][] = [
    [`${kindLabel}snummer`.replace("Stornorechnungsnummer", "Rechnungsnummer"), doc.number ?? "Entwurf"],
    [doc.kind === "offer" ? "Angebotsdatum" : "Rechnungsdatum", fmtDate(doc.issue_date)],
  ];
  if (doc.service_date) info.push([doc.kind === "offer" ? "Veranstaltung" : "Leistungsdatum", doc.service_date]);
  if (doc.enquiry_reference) info.push(["Ihre Anfrage", doc.enquiry_reference]);
  if (doc.kind === "offer" && doc.valid_until) info.push(["Gültig bis", fmtDate(doc.valid_until)]);
  if (doc.kind === "invoice" && doc.due_date && totals.grossCents > 0) info.push(["Zahlbar bis", fmtDate(doc.due_date)]);
  let iy = winTop - 18;
  const ix = A4[0] - MR - 190;
  for (const [k, v] of info) {
    text(k, ix, iy, 8.5, f.regular, SOFT);
    right(v, A4[0] - MR, iy, 9, f.bold);
    iy -= 14;
  }

  y = Math.min(ay, iy) - 34;
  const heading = doc.kind === "offer" ? `Angebot ${doc.number ?? ""}` : `${kindLabel} ${doc.number ?? ""}`;
  text(heading.trim(), ML, y, 16, f.bold);
  y -= 18;
  if (doc.title && !doc.title.startsWith("Stornorechnung")) {
    for (const l of wrap(f.regular, 10.5, doc.title, W)) {
      text(l, ML, y, 10.5, f.regular, SOFT);
      y -= 14;
    }
  }
  y -= 10;

  const greeting = doc.customer_name ? `Guten Tag ${doc.customer_name},` : "Guten Tag,";
  for (const l of [greeting, "", ...wrap(f.regular, 10, doc.intro, W)]) {
    ensure(14);
    if (l) text(l, ML, y, 10);
    y -= l ? 14 : 6;
  }
  y -= 10;

  // table
  const cols = { pos: ML, desc: ML + 24, qty: ML + 262, unit: ML + 268, price: ML + 380, vat: ML + 392, total: A4[0] - MR };
  const priceHead = doc.small_business ? "Einzelpreis" : doc.prices_gross ? "Einzelpreis brutto" : "Einzelpreis netto";
  const header = () => {
    page.drawRectangle({ x: ML - 6, y: y - 5, width: W + 12, height: 18, color: rgb(0.97, 0.95, 0.92) });
    text("Pos.", cols.pos, y, 8, f.bold, SOFT);
    text("Beschreibung", cols.desc, y, 8, f.bold, SOFT);
    right("Menge", cols.qty, y, 8, f.bold, SOFT);
    text("Einheit", cols.unit, y, 8, f.bold, SOFT);
    right(priceHead.replace("Einzelpreis ", "EP "), cols.price, y, 8, f.bold, SOFT);
    if (!doc.small_business) text("USt.", cols.vat, y, 8, f.bold, SOFT);
    right("Gesamt", cols.total, y, 8, f.bold, SOFT);
    y -= 20;
  };
  ensure(60);
  header();
  doc.items.forEach((it, i) => {
    const lines = wrap(f.regular, 9.5, it.description, cols.qty - cols.desc - 34);
    const h = lines.length * 12.5 + 10;
    if (y - h < FOOTER_TOP + 20) {
      newPage();
      header();
    }
    text(String(i + 1), cols.pos, y, 9.5, f.regular, SOFT);
    lines.forEach((l, li) => text(l, cols.desc, y - li * 12.5, 9.5, li === 0 ? f.bold : f.regular));
    right(qtyDe(it.quantity), cols.qty, y);
    text(it.unit, cols.unit, y, 9.5, f.regular, SOFT);
    right(euroDe(it.unitPriceCents), cols.price, y);
    if (!doc.small_business) text(`${it.vatRate} %`, cols.vat, y, 9.5, f.regular, SOFT);
    right(euroDe(totals.lineTotals[i]), cols.total, y, 9.5, f.bold);
    const bottom = y - (lines.length - 1) * 12.5 - 7;
    page.drawLine({ start: { x: ML - 6, y: bottom }, end: { x: A4[0] - MR, y: bottom }, thickness: 0.4, color: LINE });
    y = bottom - 15;
  });

  // sums
  const sumRows: [string, string, boolean][] = [];
  if (doc.small_business) {
    sumRows.push(["Gesamtbetrag", euroDe(totals.grossCents), true]);
  } else {
    sumRows.push(["Summe netto", euroDe(totals.netCents), false]);
    for (const g of totals.groups) {
      if (g.rate === 0) continue;
      sumRows.push([`zzgl. ${g.rate} % USt. auf ${euroDe(g.netCents)}`, euroDe(g.vatCents), false]);
    }
    sumRows.push(["Gesamtbetrag", euroDe(totals.grossCents), true]);
  }
  ensure(sumRows.length * 16 + 20);
  y -= 8;
  for (const [k, v, strong] of sumRows) {
    if (strong) {
      page.drawLine({ start: { x: ML + 250, y: y + 12 }, end: { x: A4[0] - MR, y: y + 12 }, thickness: 0.8, color: INK });
    }
    right(k, A4[0] - MR - 110, y, strong ? 10.5 : 9.5, strong ? f.bold : f.regular, strong ? INK : SOFT);
    right(v, A4[0] - MR, y, strong ? 10.5 : 9.5, strong ? f.bold : f.regular);
    y -= strong ? 20 : 15;
  }
  y -= 8;

  // notes
  const notes: string[] = [];
  if (doc.small_business) notes.push("Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.");
  if (doc.kind === "invoice" && totals.grossCents > 0 && doc.status !== "paid") {
    const due = doc.due_date ? ` bis zum ${fmtDate(doc.due_date)}` : "";
    notes.push(
      seller.iban
        ? `Bitte überweisen Sie den Gesamtbetrag${due} unter Angabe der Rechnungsnummer ${doc.number ?? ""} auf das unten genannte Konto.`
        : `Bitte begleichen Sie den Gesamtbetrag${due} unter Angabe der Rechnungsnummer ${doc.number ?? ""}.`,
    );
  }
  if (doc.kind === "offer" && doc.valid_until) notes.push(`Dieses Angebot ist gültig bis zum ${fmtDate(doc.valid_until)}.`);
  if (doc.closing) notes.push(doc.closing);
  for (const n of notes) {
    for (const l of wrap(f.regular, 10, n, W)) {
      ensure(14);
      text(l, ML, y, 10);
      y -= 14;
    }
    y -= 6;
  }
  ensure(40);
  y -= 6;
  text("Mit freundlichen Grüßen", ML, y, 10);
  y -= 16;
  text(seller.owner ? `${seller.owner} · ${seller.brand}` : seller.brand, ML, y, 10, f.bold);

  // customer's acceptance with signature
  if (doc.kind === "offer" && doc.accepted_at && doc.accepted_signature?.startsWith("data:image/png;base64,")) {
    try {
      const png = await pdf.embedPng(Buffer.from(doc.accepted_signature.split(",")[1], "base64"));
      const scale = Math.min(180 / png.width, 50 / png.height);
      const w = png.width * scale;
      const h = png.height * scale;
      ensure(h + 50);
      y -= 26;
      text("Angenommen vom Auftraggeber:", ML, y, 10, f.bold);
      y -= 6 + h;
      page.drawImage(png, { x: ML, y, width: w, height: h });
      y -= 6;
      page.drawLine({ start: { x: ML, y }, end: { x: ML + 200, y }, thickness: 0.5, color: LINE });
      y -= 11;
      const when = new Date(doc.accepted_at).toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "medium", timeStyle: "short" });
      text(`${doc.accepted_by ?? ""}, online angenommen am ${when}`, ML, y, 8, f.regular, SOFT);
      y -= 12;
    } catch {
      // an unreadable image must never break the PDF
    }
  }

  // footer on every page
  const footerCols: string[][] = [
    [seller.name, seller.street ?? "", [seller.postalCode, seller.city].filter(Boolean).join(" "), seller.owner ? `Inhaber/in: ${seller.owner}` : ""],
    [seller.phone ? `Tel. ${seller.phone}` : "", seller.email ?? "", seller.website, seller.register ?? ""],
    [seller.bankName ?? "", seller.iban ? `IBAN ${seller.iban}` : "", seller.bic ? `BIC ${seller.bic}` : "", ""],
    [seller.taxNumber ? `Steuernr. ${seller.taxNumber}` : "", seller.vatId ? `USt-IdNr. ${seller.vatId}` : "", "", ""],
  ];
  pages.forEach((p, i) => {
    page = p;
    page.drawLine({ start: { x: ML, y: FOOTER_TOP - 14 }, end: { x: A4[0] - MR, y: FOOTER_TOP - 14 }, thickness: 0.4, color: LINE });
    const cw = W / footerCols.length;
    footerCols.forEach((col, ci) => {
      col.filter(Boolean).forEach((l, li) => {
        const s = wrap(f.regular, 7, l, cw - 6)[0] ?? "";
        text(s, ML + ci * cw, FOOTER_TOP - 28 - li * 9.5, 7, f.regular, SOFT);
      });
    });
    right(`Seite ${i + 1} von ${pages.length}`, A4[0] - MR, 26, 7, f.regular, SOFT);
  });

  return pdf.save();
}

export function pdfFilename(doc: Pick<DocumentRow, "kind" | "number" | "title">) {
  const label = doc.kind === "offer" ? "Angebot" : doc.title.startsWith("Stornorechnung") ? "Stornorechnung" : "Rechnung";
  return `${label}-${doc.number ?? "Entwurf"}.pdf`;
}
