/* Pre-launch checklist: npm run check:launch. Exits non-zero while blockers remain. */
import postgres from "postgres";

type Check = { ok: boolean; label: string; blocker: boolean };

async function main() {
  const checks: Check[] = [];
  const env = (k: string) => Boolean(process.env[k]);
  checks.push({ ok: env("DATABASE_URL"), label: "DATABASE_URL gesetzt", blocker: true });
  checks.push({ ok: (process.env.SESSION_SECRET ?? "").length >= 32 && !/dev-only/.test(process.env.SESSION_SECRET ?? ""), label: "SESSION_SECRET (mind. 32 Zeichen, nicht der Dev-Wert)", blocker: true });
  checks.push({ ok: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://"), label: "NEXT_PUBLIC_SITE_URL ist eine https-Adresse", blocker: true });
  checks.push({ ok: env("RESEND_API_KEY") && env("MAIL_FROM"), label: "E-Mail-Versand (RESEND_API_KEY, MAIL_FROM)", blocker: false });
  checks.push({ ok: env("STRIPE_SECRET_KEY") === env("STRIPE_WEBHOOK_SECRET"), label: "Stripe: entweder beide Schlüssel oder keiner", blocker: true });

  if (process.env.DATABASE_URL) {
    const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false });
    try {
      const [s] = await sql<{ value: Record<string, unknown> }[]>`select value from settings where key = 'site'`;
      const v = s?.value ?? {};
      for (const [k, label] of [["legalName", "Rechtlicher Firmenname"], ["street", "Straße"], ["postalCode", "PLZ"], ["city", "Ort"], ["email", "Öffentliche E-Mail"]] as const) {
        checks.push({ ok: Boolean(v[k]), label: `Einstellung: ${label} (Impressum)`, blocker: true });
      }
      checks.push({ ok: Boolean(v.phone), label: "Einstellung: Telefon", blocker: false });
      const [{ owners }] = await sql<{ owners: number }[]>`select count(*)::int as owners from admin_users where role = 'owner' and active`;
      checks.push({ ok: owners > 0, label: "Mindestens ein aktives Inhaber-Konto", blocker: true });
      const [{ published }] = await sql<{ published: number }[]>`select count(*)::int as published from packages where published`;
      checks.push({ ok: published > 0, label: "Mindestens ein veröffentlichtes Menü (optional)", blocker: false });
    } catch (err) {
      checks.push({ ok: false, label: `Datenbank erreichbar und migriert (${(err as Error).message})`, blocker: true });
    } finally {
      await sql.end();
    }
  }

  let blockers = 0;
  for (const c of checks) {
    if (!c.ok && c.blocker) blockers++;
    console.log(`${c.ok ? "✔" : c.blocker ? "✖" : "•"} ${c.label}`);
  }
  console.log(blockers ? `\n${blockers} Punkt(e) blockieren den Start.` : "\nBereit für den Start.");
  process.exit(blockers ? 1 : 0);
}
main();
