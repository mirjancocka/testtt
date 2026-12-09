import "server-only";

type Mail = { to: string; subject: string; text: string; replyTo?: string };

/**
 * Sends e-mail through Resend's HTTP API when RESEND_API_KEY and MAIL_FROM are set.
 * Without them, mail is logged and skipped: enquiries are always stored in the
 * database first, so nothing is lost if e-mail is not configured.
 */
export async function sendMail(mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) {
    console.info(`[mail] not configured, skipped: "${mail.subject}" → ${mail.to}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text, reply_to: mail.replyTo }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error(`[mail] send failed ${res.status}: ${await res.text()}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[mail] send error", (err as Error).message);
    return false;
  }
}
