import "server-only";
import "./zod";
import * as z from "zod";
import { db, hasDatabase } from "./db";
import { open, seal } from "./secret-box";

const PURPOSE = "smtp-password";

export const mailSettingsSchema = z.object({
  enabled: z.boolean(),
  host: z.string().trim().max(200),
  port: z.coerce.number().int().min(1).max(65535),
  /** "ssl" = implicit TLS (465), "starttls" = upgrade (587), "none" = plain (only for local tests) */
  security: z.enum(["ssl", "starttls", "none"]),
  user: z.string().trim().max(200),
  fromEmail: z.string().trim().max(200).refine((v) => v === "" || z.string().email().safeParse(v).success, "Ungültige E-Mail"),
  fromName: z.string().trim().max(120),
  replyTo: z.string().trim().max(200).refine((v) => v === "" || z.string().email().safeParse(v).success, "Ungültige E-Mail"),
  bccSelf: z.boolean(),
});
export type MailSettings = z.infer<typeof mailSettingsSchema> & { passwordSet: boolean };

type Stored = z.infer<typeof mailSettingsSchema> & { password?: string };

export const defaultMailSettings: MailSettings = {
  enabled: false,
  host: "",
  port: 587,
  security: "starttls",
  user: "",
  fromEmail: "",
  fromName: "Al Sole Catering",
  replyTo: "",
  bccSelf: true,
  passwordSet: false,
};

async function readStored(): Promise<Stored | null> {
  if (!hasDatabase()) return null;
  try {
    const rows = await db()<{ value: Stored }[]>`select value from settings where key = 'mail'`;
    return rows[0]?.value ?? null;
  } catch (err) {
    console.error("[mail-settings] read failed", (err as Error).message);
    return null;
  }
}

/** Settings for the admin form – never includes the password itself. */
export async function getMailSettings(): Promise<MailSettings> {
  const s = await readStored();
  if (!s) return defaultMailSettings;
  const parsed = mailSettingsSchema.safeParse(s);
  const base = parsed.success ? parsed.data : defaultMailSettings;
  return { ...defaultMailSettings, ...base, passwordSet: Boolean(s.password) };
}

/** Saves settings. `password` undefined keeps the stored one, "" removes it. */
export async function saveMailSettings(value: z.infer<typeof mailSettingsSchema>, password: string | undefined) {
  const current = await readStored();
  const stored: Stored = { ...value };
  if (password === undefined) {
    if (current?.password) stored.password = current.password;
  } else if (password !== "") {
    stored.password = seal(password, PURPOSE);
  }
  await db()`
    insert into settings (key, value, updated_at) values ('mail', ${db().json(stored as never)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
}

export type SmtpConfig = {
  host: string;
  port: number;
  security: "ssl" | "starttls" | "none";
  user: string;
  password: string;
  from: string;
  replyTo: string | null;
  bcc: string | null;
};

/**
 * Active SMTP configuration: the admin settings when switched on, otherwise
 * SMTP_* environment variables. Returns null when neither is complete.
 */
export async function smtpConfig(): Promise<SmtpConfig | null> {
  const s = await readStored();
  if (s?.enabled && s.host && s.fromEmail) {
    const password = s.password ? open(s.password, PURPOSE) : "";
    if (s.password && password === null) {
      console.error("[mail] stored SMTP password cannot be decrypted (SESSION_SECRET changed?)");
      return null;
    }
    const from = s.fromName ? `"${s.fromName.replace(/"/g, "")}" <${s.fromEmail}>` : s.fromEmail;
    return { host: s.host, port: s.port, security: s.security, user: s.user, password: password ?? "", from, replyTo: s.replyTo || null, bcc: s.bccSelf ? s.replyTo || s.fromEmail : null };
  }
  const e = process.env;
  if (e.SMTP_HOST && e.MAIL_FROM) {
    const port = Number(e.SMTP_PORT ?? 587);
    return {
      host: e.SMTP_HOST,
      port,
      security: port === 465 ? "ssl" : "starttls",
      user: e.SMTP_USER ?? "",
      password: e.SMTP_PASSWORD ?? "",
      from: e.MAIL_FROM,
      replyTo: null,
      bcc: null,
    };
  }
  return null;
}
