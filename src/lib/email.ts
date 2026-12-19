import "server-only";
import nodemailer from "nodemailer";
import { renderEmail, preheaderFrom, textToBlocks, type Brand } from "./email-html";
import { smtpConfig, type SmtpConfig } from "./mail-settings";
import { getSettings } from "./settings";

export type Attachment = { filename: string; content: Buffer; contentType?: string };
export type Mail = {
  to: string;
  subject: string;
  text: string;
  /** Ready HTML; without it the text is rendered into the branded layout. */
  html?: string;
  /** Label for a button made from a URL standing alone on a line. */
  buttonLabel?: (url: string) => string;
  replyTo?: string;
  bcc?: string | null;
  attachments?: Attachment[];
  /**
   * URL of a 1×1 image that records when the recipient opens the mail. The copy to
   * yourself (bcc) is then sent separately without it, so your own copy never counts.
   */
  trackingPixelUrl?: string;
};

export async function emailBrand(): Promise<Brand> {
  const s = await getSettings();
  return { name: s.businessName, legalName: s.legalName, street: s.street, postalCode: s.postalCode, city: s.city, phone: s.phone, email: s.email };
}

async function htmlFor(mail: Mail): Promise<string | undefined> {
  if (mail.html) return mail.html;
  try {
    return renderEmail({ brand: await emailBrand(), blocks: textToBlocks(mail.text, { buttonLabel: mail.buttonLabel }), preheader: preheaderFrom(mail.text) });
  } catch (err) {
    // never lose an e-mail over its decoration
    console.error("[mail] html render failed", (err as Error).message);
    return undefined;
  }
}
export type MailResult = { ok: true; via: "smtp" | "resend" } | { ok: false; error: string };

/** Which transport would be used right now (for status displays). */
export async function mailTransport(): Promise<"smtp" | "resend" | null> {
  if (await smtpConfig()) return "smtp";
  if (process.env.RESEND_API_KEY && process.env.MAIL_FROM) return "resend";
  return null;
}

function transporter(c: SmtpConfig) {
  return nodemailer.createTransport({
    host: c.host,
    port: c.port,
    secure: c.security === "ssl",
    requireTLS: c.security === "starttls",
    ignoreTLS: c.security === "none",
    auth: c.user ? { user: c.user, pass: c.password } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

/** Checks login and connection without sending anything. */
export async function verifySmtp(): Promise<MailResult> {
  const c = await smtpConfig();
  if (!c) return { ok: false, error: "SMTP ist nicht vollständig eingerichtet oder ausgeschaltet." };
  try {
    await transporter(c).verify();
    return { ok: true, via: "smtp" };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

/**
 * Sends e-mail via SMTP (admin settings or SMTP_* env vars) or, as a fallback,
 * Resend's HTTP API (RESEND_API_KEY + MAIL_FROM). Without either, the mail is
 * logged and skipped – enquiries are stored in the database first.
 */
export async function deliverMail(mail: Mail): Promise<MailResult> {
  if (mail.trackingPixelUrl) {
    const { trackingPixelUrl, ...rest } = mail;
    const html = await htmlFor(rest);
    if (!html) return deliverMail(rest);
    const pixel = `<img src="${trackingPixelUrl.replace(/"/g, "&quot;")}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0">`;
    const tracked = html.includes("</body>") ? html.replace("</body>", `${pixel}</body>`) : html + pixel;
    const res = await deliverMail({ ...rest, html: tracked, bcc: null });
    const copyTo = rest.bcc === undefined ? (await smtpConfig())?.bcc : rest.bcc;
    if (res.ok && copyTo) await deliverMail({ ...rest, to: copyTo, html, bcc: null });
    return res;
  }
  const smtp = await smtpConfig();
  const html = smtp || (process.env.RESEND_API_KEY && process.env.MAIL_FROM) ? await htmlFor(mail) : undefined;
  if (smtp) {
    try {
      await transporter(smtp).sendMail({
        from: smtp.from,
        to: mail.to,
        // undefined = use the configured copy-to-self address; null = no copy
        bcc: mail.bcc === undefined ? smtp.bcc ?? undefined : mail.bcc ?? undefined,
        replyTo: mail.replyTo ?? smtp.replyTo ?? undefined,
        subject: mail.subject,
        text: mail.text,
        html,
        attachments: mail.attachments?.map((a) => ({ filename: a.filename, content: a.content, contentType: a.contentType })),
      });
      return { ok: true, via: "smtp" };
    } catch (err) {
      console.error("[mail] smtp send failed", (err as Error).message);
      return { ok: false, error: (err as Error).message };
    }
  }
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (key && from) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: [mail.to],
          bcc: mail.bcc ? [mail.bcc] : undefined,
          subject: mail.subject,
          text: mail.text,
          html,
          reply_to: mail.replyTo,
          attachments: mail.attachments?.map((a) => ({ filename: a.filename, content: a.content.toString("base64") })),
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) {
        const body = await res.text();
        console.error(`[mail] resend failed ${res.status}: ${body}`);
        return { ok: false, error: `Resend ${res.status}` };
      }
      return { ok: true, via: "resend" };
    } catch (err) {
      console.error("[mail] resend error", (err as Error).message);
      return { ok: false, error: (err as Error).message };
    }
  }
  console.info(`[mail] not configured, skipped: "${mail.subject}" → ${mail.to}`);
  return { ok: false, error: "E-Mail-Versand ist nicht eingerichtet." };
}

/** Fire-and-report helper used for notifications. */
export async function sendMail(mail: Mail): Promise<boolean> {
  return (await deliverMail({ ...mail, bcc: mail.bcc ?? null })).ok;
}
