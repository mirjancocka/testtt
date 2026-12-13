"use client";

/*
 * SMTP server fields with provider presets. Picking a provider fills in
 * server, port and encryption; Gmail additionally explains app passwords.
 * All inputs stay ordinary named form fields, so the server action is unchanged.
 */
import { useState } from "react";
import { AInput, FieldError } from "./action-form";

type Security = "ssl" | "starttls" | "none";
type Preset = { id: string; label: string; host: string; port: number; security: Security };

export const SMTP_PRESETS: Preset[] = [
  { id: "gmail", label: "Gmail / Google Workspace", host: "smtp.gmail.com", port: 465, security: "ssl" },
  { id: "ionos", label: "IONOS", host: "smtp.ionos.de", port: 587, security: "starttls" },
  { id: "strato", label: "Strato", host: "smtp.strato.de", port: 465, security: "ssl" },
  { id: "microsoft", label: "Microsoft 365 / Outlook", host: "smtp.office365.com", port: 587, security: "starttls" },
  { id: "custom", label: "Anderer Anbieter", host: "", port: 587, security: "starttls" },
];

function presetFor(host: string) {
  return SMTP_PRESETS.find((p) => p.host && p.host === host.trim().toLowerCase())?.id ?? (host ? "custom" : "");
}

export function SmtpFields({
  host: initialHost,
  port: initialPort,
  security: initialSecurity,
  user: initialUser,
  fromEmail: initialFrom,
  passwordSet,
}: {
  host: string;
  port: number;
  security: Security;
  user: string;
  fromEmail: string;
  passwordSet: boolean;
}) {
  const [provider, setProvider] = useState(presetFor(initialHost));
  const [host, setHost] = useState(initialHost);
  const [port, setPort] = useState(String(initialPort));
  const [security, setSecurity] = useState<Security>(initialSecurity);
  const [user, setUser] = useState(initialUser);
  const [fromEmail, setFromEmail] = useState(initialFrom);
  const gmail = provider === "gmail";

  function choose(id: string) {
    setProvider(id);
    const p = SMTP_PRESETS.find((x) => x.id === id);
    if (!p || p.id === "custom") return;
    setHost(p.host);
    setPort(String(p.port));
    setSecurity(p.security);
  }

  return (
    <>
      <div>
        <label htmlFor="provider" className="field-label">E-Mail-Anbieter</label>
        <select id="provider" value={provider} onChange={(e) => choose(e.target.value)} className="input sm:max-w-sm">
          <option value="" disabled>Bitte wählen …</option>
          {SMTP_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
        <p className="field-hint">Füllt Server, Port und Verschlüsselung automatisch aus.</p>
      </div>

      {gmail && (
        <div className="rounded-lg bg-linen/70 p-4 text-sm leading-relaxed" data-testid="gmail-help">
          <p className="font-semibold">So richten Sie Gmail ein</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Im Google-Konto die <strong>Bestätigung in zwei Schritten</strong> einschalten (Google-Konto → Sicherheit).</li>
            <li>
              Unter{" "}
              <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" className="font-medium text-terracotta underline underline-offset-4">
                myaccount.google.com/apppasswords
              </a>{" "}
              ein <strong>App-Passwort</strong> erstellen (Name z. B. „Website“).
            </li>
            <li>Benutzername = Ihre Gmail-Adresse, Passwort = das 16-stellige App-Passwort (nicht Ihr normales Passwort).</li>
            <li>Als Absender nur diese Gmail-Adresse oder eine in Gmail hinterlegte Alias-Adresse verwenden.</li>
          </ol>
          <p className="mt-2 text-ink-soft">Ein privates Gmail-Konto darf rund 500 E-Mails pro Tag versenden, Google Workspace rund 2.000 – für Anfragen, Angebote und Rechnungen reicht das gut.</p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-[1fr_7rem_12rem]">
        <div>
          <label htmlFor="host" className="field-label">SMTP-Server</label>
          <AInput id="host" name="host" value={host} onChange={(e) => { setHost(e.target.value); setProvider(presetFor(e.target.value) || "custom"); }} placeholder="z. B. smtp.ionos.de" />
          <FieldError name="host" />
        </div>
        <div>
          <label htmlFor="port" className="field-label">Port</label>
          <AInput id="port" name="port" type="number" value={port} onChange={(e) => setPort(e.target.value)} />
          <FieldError name="port" />
        </div>
        <div>
          <label htmlFor="security" className="field-label">Verschlüsselung</label>
          <select id="security" name="security" value={security} onChange={(e) => setSecurity(e.target.value as Security)} className="input">
            <option value="starttls">STARTTLS (meist Port 587)</option>
            <option value="ssl">SSL/TLS (meist Port 465)</option>
            <option value="none">Keine (nur zum Testen)</option>
          </select>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="user" className="field-label">{gmail ? "Gmail-Adresse (Benutzername)" : "Benutzername"}</label>
          <AInput
            id="user"
            name="user"
            value={user}
            autoComplete="off"
            placeholder={gmail ? "name@gmail.com" : "meist die E-Mail-Adresse"}
            onChange={(e) => {
              // keep the sender in step with the login until it is edited by hand
              if (fromEmail === "" || fromEmail === user) setFromEmail(e.target.value);
              setUser(e.target.value);
            }}
          />
          <FieldError name="user" />
        </div>
        <div>
          <label htmlFor="password" className="field-label">{gmail ? "App-Passwort" : "Passwort"}</label>
          <AInput
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder={passwordSet ? "•••••••• (gespeichert – leer lassen zum Behalten)" : gmail ? "16 Zeichen, z. B. abcd efgh ijkl mnop" : ""}
          />
          {passwordSet && (
            <label className="mt-2 flex items-center gap-2 text-sm text-ink-soft">
              <input type="checkbox" name="clearPassword" /> Gespeichertes Passwort entfernen
            </label>
          )}
        </div>
        <div>
          <label htmlFor="fromEmail" className="field-label">Absender-E-Mail</label>
          <AInput id="fromEmail" name="fromEmail" type="email" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} placeholder="z. B. info@alsolecatering.de" />
          <p className="field-hint">{gmail ? "Ihre Gmail-Adresse oder ein in Gmail bestätigter Alias" : "Muss zum SMTP-Konto gehören"}</p>
          <FieldError name="fromEmail" />
        </div>
      </div>
    </>
  );
}
