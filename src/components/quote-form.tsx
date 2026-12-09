"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  BUDGETS,
  FORMATS,
  OCCASIONS,
  SERVICE_LEVELS,
  earliestDate,
  quoteSchema,
} from "@/lib/enquiry-schema";
import type { ServiceArea } from "@/lib/settings-schema";
import { ChoiceGroup, Field, Honeypot } from "./form-fields";

type PackageOption = { slug: string; name: string };
type Values = {
  occasion: string;
  eventDate: string;
  eventTime: string;
  guests: string;
  postalCode: string;
  city: string;
  serviceLevel: string;
  formats: string[];
  packageSlug: string;
  dietaryNotes: string;
  budget: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  consent: boolean;
  website: string;
};

const STEPS = [
  { title: "Ihr Anlass", fields: ["occasion", "eventDate", "eventTime", "guests", "postalCode", "city"] },
  { title: "Essen & Service", fields: ["serviceLevel", "formats", "packageSlug", "dietaryNotes", "budget"] },
  { title: "Ihre Kontaktdaten", fields: ["name", "email", "phone", "company", "message", "consent"] },
] as const;

type Success = { reference: string; inDeliveryArea: boolean | null; shortNotice: boolean };

export function QuoteForm({
  initial,
  packages,
  areas,
  minLeadDays,
  minGuests,
  phone,
  email,
}: {
  initial: Partial<Values>;
  packages: PackageOption[];
  areas: ServiceArea[];
  minLeadDays: number;
  minGuests: number;
  phone: string | null;
  email: string | null;
}) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>({
    occasion: "",
    eventDate: "",
    eventTime: "",
    guests: "",
    postalCode: "",
    city: "",
    serviceLevel: "",
    formats: [],
    packageSlug: "",
    dietaryNotes: "",
    budget: "",
    name: "",
    email: "",
    phone: "",
    company: "",
    message: "",
    consent: false,
    website: "",
    ...initial,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<Success | null>(null);
  const startedAt = useRef(Date.now());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const firstRender = useRef(true);
  const [today, setToday] = useState("");
  useEffect(() => setToday(earliestDate(0)), []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, success]);

  const set = <K extends keyof Values>(key: K, v: Values[K]) => {
    setValues((prev) => ({ ...prev, [key]: v }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const area = /^\d{5}$/.test(values.postalCode) ? areas.find((a) => a.postalCodes.includes(values.postalCode)) : undefined;
  const shortNotice = values.eventDate && today && values.eventDate < earliestDate(minLeadDays);
  const fewGuests = values.guests !== "" && Number(values.guests) > 0 && Number(values.guests) < minGuests;

  function payload() {
    return { ...values, guests: values.guests === "" ? undefined : Number(values.guests), startedAt: startedAt.current };
  }

  function validate(fields: readonly string[]): Record<string, string> {
    const result = quoteSchema.safeParse(payload());
    const next: Record<string, string> = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        if (fields.includes(key) && !next[key]) next[key] = issue.message;
      }
    }
    if (fields.includes("eventDate") && !next.eventDate && today && values.eventDate && values.eventDate < today) {
      next.eventDate = "Das Datum liegt in der Vergangenheit.";
    }
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => {
        const target = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], fieldset[aria-describedby] input');
        target?.scrollIntoView({ block: "center", behavior: "smooth" });
        target?.focus({ preventScroll: true });
      });
    }
    return next;
  }

  function next() {
    if (Object.keys(validate(STEPS[step].fields)).length === 0) setStep((s) => s + 1);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step < STEPS.length - 1) return next();
    const found = validate(STEPS.flatMap((s) => s.fields as readonly string[]));
    if (Object.keys(found).length) {
      const idx = STEPS.findIndex((s) => s.fields.some((f) => found[f]));
      if (idx >= 0 && idx !== step) setStep(idx);
      return;
    }
    setStatus("sending");
    setServerError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSuccess(data as Success);
        setStatus("idle");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (data.fieldErrors) {
        setErrors(data.fieldErrors);
        const idx = STEPS.findIndex((s) => s.fields.some((f) => data.fieldErrors[f]));
        if (idx >= 0) setStep(idx);
      }
      setServerError(data.error ?? "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.");
      setStatus("error");
    } catch {
      setServerError("Keine Verbindung. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.");
      setStatus("error");
    }
  }

  if (success) {
    return (
      <div className="rounded-[var(--radius-card)] bg-white p-7 ring-1 ring-sand md:p-10" role="status">
        <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-full bg-olive text-cream">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="mt-6 text-3xl outline-none md:text-4xl">Vielen Dank, {values.name.split(" ")[0]}!</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Ihre Anfrage ist bei uns angekommen. Ihre Anfragenummer lautet{" "}
          <strong className="font-semibold text-ink" data-testid="reference">{success.reference}</strong>.
        </p>
        <ul className="mt-6 space-y-2 leading-relaxed text-ink-soft">
          <li>• Wir melden uns per E-Mail{values.phone ? " oder telefonisch" : ""} mit Rückfragen oder einem Angebot.</li>
          {success.shortNotice && <li>• Ihr Termin ist recht kurzfristig – wir prüfen die Verfügbarkeit mit Vorrang.</li>}
          {success.inDeliveryArea === false && <li>• Ihr Ort liegt außerhalb unseres Standard-Liefergebiets. Wir prüfen die Lieferung und nennen Ihnen die Konditionen.</li>}
          <li>• Ihre Anfrage ist unverbindlich – verbindlich wird es erst mit Ihrer Bestätigung unseres Angebots.</li>
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-secondary">Zur Startseite</Link>
          <Link href="/menues" className="btn btn-secondary">Menüs ansehen</Link>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="relative rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-sand sm:p-7 md:p-10">
      <ol className="flex gap-2" aria-label="Fortschritt">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex-1" aria-current={i === step ? "step" : undefined}>
            <span className={`block h-1.5 rounded-full ${i <= step ? "bg-terracotta" : "bg-sand"}`} />
            <span className={`mt-2 hidden text-sm sm:block ${i === step ? "font-semibold text-ink" : "text-ink-soft"}`}>{s.title}</span>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm font-medium text-ink-soft">Schritt {step + 1} von {STEPS.length}</p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-3xl outline-none">{STEPS[step].title}</h2>

      <div className="mt-8 grid gap-7">
        {step === 0 && (
          <>
            <ChoiceGroup legend="Anlass" name="occasion" type="radio" options={OCCASIONS} value={values.occasion} onChange={(v) => set("occasion", v as string)} error={errors.occasion} />
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Datum" name="eventDate" required error={errors.eventDate} hint={shortNotice ? "Kurzfristiger Termin – wir prüfen die Verfügbarkeit gern." : undefined}>
                {(p) => <input {...p} type="date" className="input" min={today || undefined} value={values.eventDate} onChange={(e) => set("eventDate", e.target.value)} />}
              </Field>
              <Field label="Uhrzeit (Essensbeginn)" name="eventTime" error={errors.eventTime}>
                {(p) => <input {...p} type="time" className="input" value={values.eventTime} onChange={(e) => set("eventTime", e.target.value)} />}
              </Field>
            </div>
            <Field label="Anzahl Gäste" name="guests" required error={errors.guests} hint={fewGuests ? `Unsere Formate starten meist ab ${minGuests} Personen – fragen Sie trotzdem gern an.` : "Eine Schätzung genügt."}>
              {(p) => <input {...p} type="number" inputMode="numeric" min={1} max={2000} className="input sm:max-w-[12rem]" value={values.guests} onChange={(e) => set("guests", e.target.value)} />}
            </Field>
            <div className="grid gap-6 sm:grid-cols-[12rem_1fr]">
              <Field label="PLZ Veranstaltungsort" name="postalCode" required error={errors.postalCode}>
                {(p) => (
                  <input {...p} inputMode="numeric" autoComplete="postal-code" maxLength={5} className="input" value={values.postalCode} onChange={(e) => set("postalCode", e.target.value.replace(/\D/g, "").slice(0, 5))} />
                )}
              </Field>
              <Field label="Ort / Location" name="city" error={errors.city}>
                {(p) => <input {...p} autoComplete="address-level2" className="input" placeholder="z. B. Wedel, Schulauer Fährhaus" value={values.city} onChange={(e) => set("city", e.target.value)} />}
              </Field>
            </div>
            <p aria-live="polite" className="-mt-3 text-sm">
              {area && <span className="font-medium text-olive-dark">✓ Im Liefergebiet: {area.name}</span>}
              {!area && /^\d{5}$/.test(values.postalCode) && <span className="text-ink-soft">Außerhalb unseres Standard-Liefergebiets – wir prüfen die Lieferung gern.</span>}
            </p>
          </>
        )}

        {step === 1 && (
          <>
            <ChoiceGroup legend="Wie viel Service wünschen Sie?" name="serviceLevel" type="radio" options={SERVICE_LEVELS} value={values.serviceLevel} onChange={(v) => set("serviceLevel", v as string)} error={errors.serviceLevel} />
            <ChoiceGroup legend="Welche Formate interessieren Sie?" name="formats" type="checkbox" options={FORMATS} value={values.formats} onChange={(v) => set("formats", v as string[])} error={errors.formats} columns="grid-cols-2 sm:grid-cols-3" />
            {packages.length > 0 && (
              <Field label="Menü-Vorschlag" name="packageSlug" error={errors.packageSlug}>
                {(p) => (
                  <select {...p} className="input" value={values.packageSlug} onChange={(e) => set("packageSlug", e.target.value)}>
                    <option value="">Noch offen – bitte beraten Sie mich</option>
                    {packages.map((pk) => (
                      <option key={pk.slug} value={pk.slug}>{pk.name}</option>
                    ))}
                  </select>
                )}
              </Field>
            )}
            <Field label="Ernährungswünsche & Allergien" name="dietaryNotes" error={errors.dietaryNotes} hint="z. B. 8 vegetarisch, 2 vegan, 1× glutenfrei, Nussallergie">
              {(p) => <textarea {...p} className="input" rows={3} value={values.dietaryNotes} onChange={(e) => set("dietaryNotes", e.target.value)} />}
            </Field>
            <Field label="Budget" name="budget" error={errors.budget}>
              {(p) => (
                <select {...p} className="input sm:max-w-sm" value={values.budget} onChange={(e) => set("budget", e.target.value)}>
                  {BUDGETS.map((b) => (
                    <option key={b.value} value={b.value}>{b.label}</option>
                  ))}
                </select>
              )}
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Name" name="name" required error={errors.name}>
                {(p) => <input {...p} autoComplete="name" className="input" value={values.name} onChange={(e) => set("name", e.target.value)} />}
              </Field>
              <Field label="Firma" name="company" error={errors.company}>
                {(p) => <input {...p} autoComplete="organization" className="input" value={values.company} onChange={(e) => set("company", e.target.value)} />}
              </Field>
              <Field label="E-Mail" name="email" required error={errors.email}>
                {(p) => <input {...p} type="email" autoComplete="email" className="input" value={values.email} onChange={(e) => set("email", e.target.value)} />}
              </Field>
              <Field label="Telefon" name="phone" error={errors.phone} hint="Für schnelle Rückfragen">
                {(p) => <input {...p} type="tel" autoComplete="tel" className="input" value={values.phone} onChange={(e) => set("phone", e.target.value)} />}
              </Field>
            </div>
            <Field label="Ihre Nachricht" name="message" error={errors.message} hint="Ablauf, Location, besondere Wünsche – alles, was uns hilft.">
              {(p) => <textarea {...p} className="input" rows={4} value={values.message} onChange={(e) => set("message", e.target.value)} />}
            </Field>
            <div>
              <label className="flex cursor-pointer gap-3">
                <input
                  type="checkbox"
                  name="consent"
                  className="mt-1 h-5 w-5 shrink-0 accent-[#b8492a]"
                  checked={values.consent}
                  aria-invalid={errors.consent ? true : undefined}
                  aria-describedby={errors.consent ? "consent-err" : undefined}
                  onChange={(e) => set("consent", e.target.checked)}
                />
                <span className="leading-relaxed text-ink-soft">
                  Ich bin einverstanden, dass meine Angaben – einschließlich etwaiger Angaben zu Allergien und Unverträglichkeiten – zur Bearbeitung meiner Anfrage gespeichert und verwendet werden. Details in der{" "}
                  <Link href="/datenschutz" target="_blank" className="font-medium text-terracotta underline underline-offset-4">Datenschutzerklärung</Link>.
                  <span className="text-terracotta" aria-hidden="true"> *</span>
                </span>
              </label>
              {errors.consent && <p id="consent-err" className="field-error">{errors.consent}</p>}
            </div>
            <Honeypot value={values.website} onChange={(v) => set("website", v)} />
          </>
        )}
      </div>

      {serverError && (
        <div role="alert" className="mt-8 rounded-xl border border-[#a3261a]/30 bg-[#a3261a]/5 p-4 text-[#7d1c12]">
          <p className="font-semibold">{serverError}</p>
          {(phone || email) && (
            <p className="mt-1 text-sm">
              Alternativ erreichen Sie uns {phone && <>telefonisch unter <a className="underline" href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a></>}
              {phone && email && " oder "}
              {email && <>per E-Mail an <a className="underline" href={`mailto:${email}`}>{email}</a></>}.
            </p>
          )}
        </div>
      )}

      <div className="mt-10 flex flex-col-reverse gap-3 border-t border-sand pt-6 sm:flex-row sm:items-center sm:justify-between">
        {step > 0 ? (
          <button type="button" className="btn btn-secondary" onClick={() => { setErrors({}); setStep((s) => s - 1); }}>
            Zurück
          </button>
        ) : (
          <span className="text-sm text-ink-soft">Kostenlos & unverbindlich</span>
        )}
        {step < STEPS.length - 1 ? (
          <button key="next" type="button" className="btn btn-primary" onClick={next}>Weiter</button>
        ) : (
          <button key="submit" type="submit" className="btn btn-primary" disabled={status === "sending"} aria-busy={status === "sending"}>
            {status === "sending" ? "Wird gesendet …" : "Anfrage absenden"}
          </button>
        )}
      </div>
    </form>
  );
}
