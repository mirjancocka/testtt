import "server-only";
import { emailBrand, sendMail } from "./email";
import { renderEmail, type Block } from "./email-html";
import { siteUrl } from "./format";
import { fillPlaceholders, getMailTemplates, type MailTemplates } from "./mail-templates";
import { getSettings } from "./settings";

type Confirmation = { name: string; reference: string; lines: string[] };

/** Builds the customer's confirmation e-mail from the editable templates. */
export async function buildConfirmation(c: Confirmation, t?: MailTemplates) {
  const tpl = t ?? (await getMailTemplates());
  const s = await getSettings();
  const fill = (x: string) => fillPlaceholders(x, c);
  const rows = c.lines
    .map((l) => l.match(/^([^:]{1,40}):\s+(.+)$/))
    .filter(Boolean)
    .map((m) => [m![1], m![2]] as [string, string]);
  const buttonUrl = tpl.confirmButtonUrl.startsWith("/") ? `${siteUrl()}${tpl.confirmButtonUrl}` : tpl.confirmButtonUrl;
  const signature = [tpl.signatureGreeting || "Herzliche Grüße", tpl.signatureName || s.businessName, s.phone ? `Telefon ${s.phone}` : ""].filter(Boolean);

  const blocks: Block[] = [
    ...(tpl.confirmHeading ? [{ type: "heading", text: fill(tpl.confirmHeading) } as Block] : []),
    { type: "badge", label: "Ihre Anfragenummer", value: c.reference },
    ...(tpl.confirmGreeting ? [{ type: "text", text: fill(tpl.confirmGreeting) } as Block] : []),
    { type: "text", text: fill(tpl.confirmIntro) },
    ...(tpl.confirmShowDetails && rows.length ? [{ type: "details", title: "Ihre Angaben", rows } as Block] : []),
    ...(tpl.confirmOutro ? [{ type: "text", text: fill(tpl.confirmOutro) } as Block] : []),
    ...(tpl.confirmButtonLabel && buttonUrl ? [{ type: "button", label: tpl.confirmButtonLabel, url: buttonUrl } as Block] : []),
    { type: "signature", lines: signature },
  ];

  const text = [
    fill(tpl.confirmGreeting),
    "",
    fill(tpl.confirmIntro),
    "",
    `Ihre Anfragenummer: ${c.reference}`,
    ...(tpl.confirmShowDetails && c.lines.length ? ["", "Ihre Angaben:", ...c.lines.map((l) => `• ${l}`)] : []),
    ...(tpl.confirmOutro ? ["", fill(tpl.confirmOutro)] : []),
    ...(tpl.confirmButtonLabel && buttonUrl ? ["", `${tpl.confirmButtonLabel}: ${buttonUrl}`] : []),
    "",
    ...signature,
    siteUrl(),
  ].join("\n");

  return {
    subject: fill(tpl.confirmSubject),
    text,
    html: renderEmail({ brand: await emailBrand(), blocks, preheader: `Anfrage ${c.reference} erhalten – wir melden uns in Kürze.` }),
  };
}

export async function sendConfirmation(c: Confirmation & { to: string; replyTo?: string }) {
  const mail = await buildConfirmation(c);
  return sendMail({ to: c.to, replyTo: c.replyTo, ...mail });
}

/** Sample data for the preview in the admin. */
export const SAMPLE_CONFIRMATION: Confirmation = {
  name: "Erika Mustermann",
  reference: "AS-2026-MUSTR",
  lines: [
    "Anlass: Hochzeit",
    "Datum: Sa., 12. Juni 2027",
    "Gäste: 80",
    "Ort: 22880 Wedel – Liefergebiet Wedel",
    "Service: Mit Servicepersonal",
    "Formate: Buffet, Desserts",
    "Budget: 35–60 € pro Person",
  ],
};
