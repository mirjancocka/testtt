import "server-only";
import { siteUrl } from "./format";

/*
 * Branded HTML e-mails. Table layout with inline styles so it holds up in
 * Gmail, Outlook and Apple Mail. Every e-mail still carries a plain-text part.
 */

const C = {
  cream: "#fbf6ee",
  linen: "#f3eadb",
  sand: "#e6d7bf",
  ink: "#2b2119",
  soft: "#5a4a3c",
  terracotta: "#b8492a",
  saffron: "#e8a33d",
};
const SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const SERIF = "'Bodoni 72','Didot','Bodoni Moda',Georgia,'Times New Roman',serif";

export type Brand = {
  name: string;
  legalName: string | null;
  street: string | null;
  postalCode: string | null;
  city: string | null;
  phone: string | null;
  email: string | null;
};

export type Block =
  | { type: "heading"; text: string }
  | { type: "text"; text: string }
  | { type: "badge"; label: string; value: string }
  | { type: "details"; title?: string; rows: [string, string][] }
  | { type: "list"; items: string[] }
  | { type: "button"; label: string; url: string }
  | { type: "note"; text: string }
  | { type: "signature"; lines: string[] };

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Escapes text and turns URLs and e-mail addresses into links, line breaks into <br>. */
function rich(s: string): string {
  return esc(s)
    .replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)]/g, (u) => `<a href="${u}" style="color:${C.terracotta};text-decoration:underline">${u.replace(/^https?:\/\//, "")}</a>`)
    .replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.-]+\w)/g, (_, pre, m) => `${pre}<a href="mailto:${m}" style="color:${C.terracotta};text-decoration:underline">${m}</a>`)
    .replace(/\n/g, "<br>");
}

function block(b: Block): string {
  const p = `margin:0 0 18px;font:16px/1.6 ${SANS};color:${C.ink}`;
  switch (b.type) {
    case "heading":
      return `<h1 style="margin:0 0 16px;font:400 28px/1.25 ${SERIF};color:${C.ink}">${esc(b.text)}</h1>`;
    case "text":
      return `<p style="${p}">${rich(b.text)}</p>`;
    case "note":
      return `<p style="margin:0 0 18px;font:14px/1.6 ${SANS};color:${C.soft}">${rich(b.text)}</p>`;
    case "badge":
      return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px"><tr><td style="background:${C.linen};border-radius:999px;padding:8px 16px;font:14px/1.4 ${SANS};color:${C.soft}">${esc(b.label)} <strong style="color:${C.ink};letter-spacing:0.04em;white-space:nowrap">${esc(b.value)}</strong></td></tr></table>`;
    case "list":
      return `<ul style="margin:0 0 18px;padding-left:20px;font:16px/1.6 ${SANS};color:${C.ink}">${b.items.map((i) => `<li style="margin:0 0 4px">${rich(i)}</li>`).join("")}</ul>`;
    case "details": {
      const rows = b.rows
        .map(
          ([k, v], i) =>
            `<tr><td valign="top" style="padding:9px 12px 9px 0;${i ? `border-top:1px solid ${C.sand};` : ""}font:14px/1.5 ${SANS};color:${C.soft};width:38%">${esc(k)}</td><td valign="top" style="padding:9px 0;${i ? `border-top:1px solid ${C.sand};` : ""}font:15px/1.5 ${SANS};color:${C.ink};font-weight:600">${rich(v)}</td></tr>`,
        )
        .join("");
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 24px;background:${C.cream};border:1px solid ${C.sand};border-radius:14px"><tr><td style="padding:18px 22px">${b.title ? `<p style="margin:0 0 8px;font:600 12px/1.4 ${SANS};letter-spacing:0.18em;text-transform:uppercase;color:${C.terracotta}">${esc(b.title)}</p>` : ""}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr></table>`;
    }
    case "button":
      return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 26px"><tr><td style="border-radius:999px;background:${C.terracotta}"><a href="${esc(b.url)}" style="display:inline-block;padding:14px 28px;font:600 16px/1.2 ${SANS};color:#ffffff;text-decoration:none;border-radius:999px">${esc(b.label)}</a></td></tr></table>`;
    case "signature":
      return `<p style="margin:8px 0 0;font:16px/1.6 ${SANS};color:${C.ink}">${b.lines.map((l, i) => (i === 1 ? `<strong>${esc(l)}</strong>` : rich(l))).join("<br>")}</p>`;
  }
}

export function renderEmail({ brand, blocks, preheader = "" }: { brand: Brand; blocks: Block[]; preheader?: string }): string {
  const site = siteUrl();
  const host = site.replace(/^https?:\/\//, "");
  const wordmark = brand.name.replace(/ Catering$/i, "");
  const address = [brand.legalName ?? brand.name, brand.street, [brand.postalCode, brand.city].filter(Boolean).join(" ")].filter(Boolean).join(" · ");
  const contact = [
    brand.phone ? `<a href="tel:${esc(brand.phone.replace(/[^\d+]/g, ""))}" style="color:${C.soft};text-decoration:none">${esc(brand.phone)}</a>` : "",
    brand.email ? `<a href="mailto:${esc(brand.email)}" style="color:${C.soft};text-decoration:none">${esc(brand.email)}</a>` : "",
    `<a href="${site}" style="color:${C.soft};text-decoration:none">${esc(host)}</a>`,
  ].filter(Boolean);
  const dot = `<span style="color:${C.saffron}">&#9679;</span>`;
  return `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(brand.name)}</title></head>
<body style="margin:0;padding:0;background:${C.linen};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.linen}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
  <tr><td align="center" style="padding:6px 0 22px">
    <a href="${site}" style="text-decoration:none;color:${C.ink}" translate="no">
      <span style="display:block;font:400 40px/1 ${SERIF};color:${C.ink}">${esc(wordmark)}</span>
      <span style="display:block;margin-top:8px;font:600 10px/1 ${SANS};letter-spacing:0.34em;color:${C.soft}">CATERING ${dot} EVENTS ${dot} WEDEL</span>
    </a>
  </td></tr>
  <tr><td style="background:#ffffff;border-radius:22px;overflow:hidden;border:1px solid ${C.sand}">
    <img src="${site}/email/header.jpg" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:22px 22px 0 0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:32px 34px 30px">
      ${blocks.map(block).join("\n      ")}
    </td></tr></table>
  </td></tr>
  <tr><td align="center" style="padding:24px 16px 8px;font:13px/1.7 ${SANS};color:${C.soft}">
    ${esc(address)}<br>${contact.join(" &nbsp;·&nbsp; ")}<br>
    <a href="${site}/impressum" style="color:${C.soft}">Impressum</a> &nbsp;·&nbsp; <a href="${site}/datenschutz" style="color:${C.soft}">Datenschutz</a>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
}

/**
 * Turns a plain-text e-mail into branded HTML: paragraphs, "• " lists (as a
 * details box when they read "Label: value"), a URL alone on a line becomes a
 * button, and the part after the closing greeting becomes the signature.
 */
export function textToBlocks(text: string, opts: { buttonLabel?: (url: string) => string } = {}): Block[] {
  const blocks: Block[] = [];
  const chunks = text.replace(/\r/g, "").split(/\n{2,}/).map((c) => c.trim()).filter(Boolean);
  for (const chunk of chunks) {
    const lines = chunk.split("\n");
    if (/^(mit freundlichen|herzliche|viele|beste|liebe) grüße/i.test(lines[0])) {
      blocks.push({ type: "signature", lines });
      continue;
    }
    // a title line followed by bullet lines
    const bulletStart = lines.findIndex((l) => l.startsWith("• "));
    if (bulletStart >= 0 && lines.slice(bulletStart).every((l) => l.startsWith("• "))) {
      const title = bulletStart > 0 ? lines.slice(0, bulletStart).join(" ").replace(/:$/, "") : undefined;
      const items = lines.slice(bulletStart).map((l) => l.slice(2));
      const pairs = items.map((i) => i.match(/^([^:]{1,40}):\s+(.+)$/));
      if (pairs.every(Boolean)) blocks.push({ type: "details", title, rows: pairs.map((m) => [m![1], m![2]]) });
      else {
        if (title) blocks.push({ type: "text", text: `${title}:` });
        blocks.push({ type: "list", items });
      }
      continue;
    }
    let buf: string[] = [];
    const flush = () => {
      if (buf.length) blocks.push({ type: "text", text: buf.join("\n") });
      buf = [];
    };
    for (const line of lines) {
      const url = line.trim().match(/^https?:\/\/\S+$/)?.[0];
      if (url) {
        flush();
        blocks.push({ type: "button", label: opts.buttonLabel?.(url) ?? defaultButtonLabel(url), url });
      } else buf.push(line);
    }
    flush();
  }
  return blocks;
}

function defaultButtonLabel(url: string): string {
  if (url.includes("/zahlung/")) return "Jetzt online bezahlen";
  if (url.includes("/dokument/")) return "Online ansehen";
  if (url.includes("/admin/")) return "Im Admin öffnen";
  return "Öffnen";
}

/** Rough plain-text preheader from the first sentence of the body. */
export function preheaderFrom(text: string): string {
  const body = text.split("\n").filter((l) => l.trim() && !/^(guten tag|hallo|liebe|sehr geehrte)/i.test(l.trim()));
  return (body[0] ?? "").slice(0, 140);
}
