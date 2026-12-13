"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ALLERGENS,
  BUDGETS,
  DRINKS,
  EQUIPMENT,
  EVENT_TYPES,
  FORMATS,
  OCCASIONS,
  SCOPES,
  SERVICE_LEVELS,
  STAFF,
  VENUES,
  earliestDate,
  labelFor,
  labelsFor,
  occasionsFor,
  quoteSchema,
} from "@/lib/enquiry-schema";
import { telHref } from "@/lib/format";
import { PHOTOS } from "@/lib/photos";
import type { ServiceArea } from "@/lib/settings-schema";
import { ChoiceGroup, Field, Honeypot, ImageChoice } from "./form-fields";

type PackageOption = { slug: string; name: string };
type Values = {
  eventType: string;
  occasion: string;
  format: string;
  withDessert: boolean;
  scope: string;
  packageSlug: string;
  drinks: string[];
  serviceLevel: string;
  staff: string[];
  equipment: string[];
  eventDate: string;
  eventTime: string;
  eventEnd: string;
  venue: string;
  street: string;
  postalCode: string;
  city: string;
  guests: string;
  budget: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  allergens: string[];
  dietaryNotes: string;
  message: string;
  consent: boolean;
  website: string;
};

const STEPS = [
  { title: "Anlass", heading: "Was dürfen wir für Sie ausrichten?", fields: ["eventType", "occasion"] },
  { title: "Catering", heading: "Welche Art von Catering passt zu Ihnen?", fields: ["formats", "scope", "packageSlug"] },
  { title: "Getränke & Service", heading: "Getränke, Service und Ausstattung", fields: ["drinks", "serviceLevel", "staff", "equipment"] },
  { title: "Ablauf & Ort", heading: "Wann und wo findet Ihr Event statt?", fields: ["eventDate", "eventTime", "eventEnd", "venue", "street", "postalCode", "city"] },
  { title: "Gäste & Budget", heading: "Für wie viele Gäste planen Sie?", fields: ["guests", "budget"] },
  { title: "Kontakt & Wünsche", heading: "Fast geschafft – wie erreichen wir Sie?", fields: ["name", "company", "email", "phone", "allergens", "dietaryNotes", "message", "consent"] },
] as const;

const TYPE_CARDS = EVENT_TYPES.map((t) => ({ ...t, image: t.value === "privat" ? PHOTOS.festtafel : PHOTOS.fingerfoodBuffet }));
const FORMAT_IMAGES: Record<string, (typeof PHOTOS)[keyof typeof PHOTOS]> = {
  fingerfood: PHOTOS.blaetterteig,
  buffet: PHOTOS.buffet,
  menue: PHOTOS.roastbeef,
  grill: PHOTOS.garnelen,
  office: PHOTOS.vitello,
};
const FORMAT_CARDS = FORMATS.filter((f) => f.value !== "dessert").map((f) => ({ ...f, image: FORMAT_IMAGES[f.value] }));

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
  const presetType = OCCASIONS.find((o) => o.value === initial.occasion)?.type;
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [values, setValues] = useState<Values>({
    eventType: presetType && presetType !== "beide" ? presetType : "",
    occasion: "",
    format: "",
    withDessert: false,
    scope: "",
    packageSlug: "",
    drinks: [],
    serviceLevel: "",
    staff: [],
    equipment: [],
    eventDate: "",
    eventTime: "",
    eventEnd: "",
    venue: initial.postalCode ? "eigene" : "",
    street: "",
    postalCode: "",
    city: "",
    guests: "",
    budget: "",
    name: "",
    company: "",
    email: "",
    phone: "",
    allergens: [],
    dietaryNotes: "",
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
    const errorKey = key === "format" ? "formats" : key;
    if (errors[errorKey]) setErrors((prev) => ({ ...prev, [errorKey]: "" }));
  };

  const area = /^\d{5}$/.test(values.postalCode) ? areas.find((a) => a.postalCodes.includes(values.postalCode)) : undefined;
  const shortNotice = values.eventDate && today && values.eventDate < earliestDate(minLeadDays);
  const fewGuests = values.guests !== "" && Number(values.guests) > 0 && Number(values.guests) < minGuests;
  const occasionOptions = values.eventType ? occasionsFor(values.eventType) : [];

  function payload() {
    const { format, withDessert, ...rest } = values;
    const atRestaurant = values.venue === "al-sole";
    return {
      ...rest,
      eventType: values.eventType || undefined,
      venue: values.venue || undefined,
      scope: values.scope || undefined,
      formats: [format, withDessert ? "dessert" : ""].filter(Boolean),
      street: atRestaurant ? "" : values.street,
      postalCode: atRestaurant ? "" : values.postalCode,
      city: atRestaurant ? "" : values.city,
      staff: values.serviceLevel === "service" ? values.staff : [],
      guests: values.guests === "" ? undefined : Number(values.guests),
      startedAt: startedAt.current,
    };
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
    // configurator choices that the API treats as optional, but the form asks for
    const required: [string, boolean, string][] = [
      ["eventType", !values.eventType, "Bitte wählen Sie die Art Ihres Events."],
      ["formats", !values.format, "Bitte wählen Sie eine Catering-Art."],
      ["venue", !values.venue, "Bitte wählen Sie, wo Ihr Event stattfindet."],
      // cross-field rules live in superRefine, which zod skips while other fields are still empty
      ["postalCode", values.venue === "eigene" && !values.postalCode, "Bitte eine fünfstellige Postleitzahl."],
      ["company", values.eventType === "firma" && !values.company.trim(), "Bitte geben Sie den Firmennamen an."],
      ["eventEnd", Boolean(values.eventEnd) && values.eventEnd === values.eventTime, "Bitte prüfen Sie die Endzeit."],
    ];
    for (const [key, missing, message] of required) if (fields.includes(key) && missing && !next[key]) next[key] = message;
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

  function goTo(i: number) {
    setErrors({});
    setStep(i);
    setReached((r) => Math.max(r, i));
  }

  function next() {
    if (Object.keys(validate(STEPS[step].fields)).length === 0) goTo(step + 1);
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

  const summary: [string, string][] = [
    ["Anlass", values.occasion ? labelFor(OCCASIONS, values.occasion) : values.eventType ? labelFor(EVENT_TYPES, values.eventType) : ""],
    ["Catering", [labelFor(FORMATS, values.format), values.withDessert ? "Desserts" : ""].filter(Boolean).join(" + ")],
    ["Umfang", values.scope ? labelFor(SCOPES, values.scope) : ""],
    ["Getränke", labelsFor(DRINKS, values.drinks)],
    ["Service", values.serviceLevel ? labelFor(SERVICE_LEVELS, values.serviceLevel) : ""],
    ["Datum", values.eventDate ? new Date(`${values.eventDate}T12:00:00`).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }) : ""],
    ["Ort", values.venue === "eigene" ? [values.postalCode, values.city].filter(Boolean).join(" ") || "Bei Ihnen" : values.venue ? labelFor(VENUES, values.venue) : ""],
    ["Gäste", values.guests],
  ].filter((r): r is [string, string] => Boolean(r[1]));

  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_1fr] lg:items-start">
      <aside className="hidden flex-col gap-5 rounded-[var(--radius-card)] bg-ink p-6 text-cream lg:sticky lg:top-24 lg:flex">
        <ol aria-label="Schritte" className="space-y-1">
          {STEPS.map((s, i) => {
            const done = i < step || (i <= reached && i !== step);
            const current = i === step;
            const canJump = i <= reached && !current;
            const inner = (
              <>
                <span
                  aria-hidden="true"
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${current ? "bg-saffron text-ink" : done ? "bg-olive text-cream" : "bg-cream/10 text-cream/60"}`}
                >
                  {done && !current ? "✓" : i + 1}
                </span>
                <span className={current ? "font-semibold" : done ? "text-cream/90" : "text-cream/55"}>{s.title}</span>
              </>
            );
            return (
              <li key={s.title} aria-current={current ? "step" : undefined}>
                {canJump ? (
                  <button type="button" onClick={() => goTo(i)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-cream/10">
                    {inner}
                  </button>
                ) : (
                  <span className="flex items-center gap-3 px-2 py-2">{inner}</span>
                )}
              </li>
            );
          })}
        </ol>
        {summary.length > 0 && (
          <div className="border-t border-cream/15 pt-5">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#f6cf8f]">Ihre Auswahl</p>
            <dl className="mt-3 space-y-2 text-sm">
              {summary.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-cream/60">{k}</dt>
                  <dd className="text-cream">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {(phone || email) && (
          <div className="rounded-2xl bg-cream/5 p-4 ring-1 ring-cream/10">
            <p className="font-semibold">Lieber direkt sprechen?</p>
            {phone && <a className="mt-2 block font-semibold text-[#f6cf8f] underline-offset-4 hover:underline" href={telHref(phone)}>{phone}</a>}
            {email && <a className="mt-1 block break-all text-sm text-cream/85 underline-offset-4 hover:underline" href={`mailto:${email}`}>{email}</a>}
          </div>
        )}
      </aside>

      <form ref={formRef} onSubmit={submit} noValidate className="relative rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-sand sm:p-7 md:p-10">
        <div className="lg:hidden">
          <div className="flex gap-1.5" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span key={s.title} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-terracotta" : "bg-sand"}`} />
            ))}
          </div>
        </div>
        <p className="mt-5 text-sm font-medium text-ink-soft lg:mt-0">
          Schritt {step + 1} von {STEPS.length} · {STEPS[step].title}
        </p>
        <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-3xl outline-none md:text-4xl">{STEPS[step].heading}</h2>

        <div className="mt-8 grid gap-8">
          {step === 0 && (
            <>
              <ImageChoice
                legend="Welche Art von Event planen Sie?"
                name="eventType"
                options={TYPE_CARDS}
                value={values.eventType}
                onChange={(v) => {
                  set("eventType", v);
                  if (!occasionsFor(v).some((o) => o.value === values.occasion)) set("occasion", "");
                }}
                error={errors.eventType}
              />
              {values.eventType && (
                <ChoiceGroup
                  legend={values.eventType === "firma" ? "Um welches Firmen-Event handelt es sich?" : "Was feiern Sie?"}
                  name="occasion"
                  type="radio"
                  options={occasionOptions}
                  value={values.occasion}
                  onChange={(v) => set("occasion", v as string)}
                  error={errors.occasion}
                  columns="sm:grid-cols-2"
                />
              )}
            </>
          )}

          {step === 1 && (
            <>
              <ImageChoice
                legend="Catering-Art"
                name="format"
                options={FORMAT_CARDS}
                value={values.format}
                onChange={(v) => set("format", v)}
                error={errors.formats}
                columns="sm:grid-cols-2 xl:grid-cols-3"
              />
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-sand p-3.5 has-[:checked]:border-terracotta has-[:checked]:bg-terracotta/5">
                <input type="checkbox" name="withDessert" className="h-4 w-4 accent-[#b8492a]" checked={values.withDessert} onChange={(e) => set("withDessert", e.target.checked)} />
                <span><span className="font-medium">Desserts dazu</span> <span className="text-ink-soft">– Süßes im Glas oder als Dessertbuffet</span></span>
              </label>
              <ChoiceGroup legend="Wie umfangreich soll das Essen sein?" name="scope" type="radio" optional options={SCOPES} value={values.scope} onChange={(v) => set("scope", v as string)} error={errors.scope} columns="sm:grid-cols-3" />
              {packages.length > 0 && (
                <Field label="Oder direkt ein Menü aus unserer Karte" name="packageSlug" error={errors.packageSlug}>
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
            </>
          )}

          {step === 2 && (
            <>
              <ChoiceGroup
                legend="Getränke"
                name="drinks"
                type="checkbox"
                options={DRINKS}
                value={values.drinks}
                onChange={(v) => {
                  const list = v as string[];
                  // "no drinks" excludes everything else, and vice versa
                  const picked = list.find((d) => !values.drinks.includes(d));
                  set("drinks", picked === "keine" ? ["keine"] : list.filter((d) => d !== "keine"));
                }}
                error={errors.drinks}
                columns="sm:grid-cols-2 xl:grid-cols-3"
              />
              <ChoiceGroup legend="Wie viel Service wünschen Sie?" name="serviceLevel" type="radio" options={SERVICE_LEVELS} value={values.serviceLevel} onChange={(v) => set("serviceLevel", v as string)} error={errors.serviceLevel} />
              {values.serviceLevel === "service" && (
                <ChoiceGroup legend="Welches Personal brauchen Sie?" name="staff" type="checkbox" options={STAFF} value={values.staff} onChange={(v) => set("staff", v as string[])} error={errors.staff} columns="sm:grid-cols-3" />
              )}
              <ChoiceGroup legend="Ausstattung" name="equipment" type="checkbox" options={EQUIPMENT} value={values.equipment} onChange={(v) => set("equipment", v as string[])} error={errors.equipment} columns="sm:grid-cols-2 xl:grid-cols-3" />
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid gap-6 sm:grid-cols-3">
                <Field label="Datum" name="eventDate" required error={errors.eventDate} hint={shortNotice ? "Kurzfristiger Termin – wir prüfen die Verfügbarkeit gern." : undefined}>
                  {(p) => <input {...p} type="date" className="input" min={today || undefined} value={values.eventDate} onChange={(e) => set("eventDate", e.target.value)} />}
                </Field>
                <Field label="Beginn" name="eventTime" error={errors.eventTime}>
                  {(p) => <input {...p} type="time" className="input" value={values.eventTime} onChange={(e) => set("eventTime", e.target.value)} />}
                </Field>
                <Field label="Ende" name="eventEnd" error={errors.eventEnd}>
                  {(p) => <input {...p} type="time" className="input" value={values.eventEnd} onChange={(e) => set("eventEnd", e.target.value)} />}
                </Field>
              </div>
              <ChoiceGroup legend="Wo findet Ihr Event statt?" name="venue" type="radio" options={VENUES} value={values.venue} onChange={(v) => set("venue", v as string)} error={errors.venue} columns="sm:grid-cols-3" />
              {values.venue === "eigene" && (
                <>
                  <Field label="Straße & Hausnummer" name="street" error={errors.street}>
                    {(p) => <input {...p} autoComplete="street-address" className="input" value={values.street} onChange={(e) => set("street", e.target.value)} />}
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
                    {area && <span className="font-medium text-olive-dark">✓ Im Liefergebiet: <span translate="no" className="notranslate">{area.name}</span></span>}
                    {!area && /^\d{5}$/.test(values.postalCode) && <span className="text-ink-soft">Außerhalb unseres Standard-Liefergebiets – wir prüfen die Lieferung gern.</span>}
                  </p>
                </>
              )}
              {values.venue === "offen" && (
                <Field label="In welcher Gegend? (PLZ)" name="postalCode" error={errors.postalCode} hint="Hilft uns, Anfahrt und Lieferung einzuschätzen.">
                  {(p) => (
                    <input {...p} inputMode="numeric" autoComplete="postal-code" maxLength={5} className="input sm:max-w-[12rem]" value={values.postalCode} onChange={(e) => set("postalCode", e.target.value.replace(/\D/g, "").slice(0, 5))} />
                  )}
                </Field>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <Field label="Anzahl Gäste" name="guests" required error={errors.guests} hint={fewGuests ? `Unsere Formate starten meist ab ${minGuests} Personen – fragen Sie trotzdem gern an.` : "Eine Schätzung genügt."}>
                {(p) => <input {...p} type="number" inputMode="numeric" min={1} max={2000} className="input sm:max-w-[12rem]" value={values.guests} onChange={(e) => set("guests", e.target.value)} />}
              </Field>
              <ChoiceGroup legend="Budget pro Person (Essen)" name="budget" type="radio" optional options={BUDGETS} value={values.budget} onChange={(v) => set("budget", v as string)} error={errors.budget} columns="sm:grid-cols-2 xl:grid-cols-3" />
            </>
          )}

          {step === 5 && (
            <>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Name" name="name" required error={errors.name}>
                  {(p) => <input {...p} autoComplete="name" className="input" value={values.name} onChange={(e) => set("name", e.target.value)} />}
                </Field>
                <Field label="Firma" name="company" required={values.eventType === "firma"} error={errors.company}>
                  {(p) => <input {...p} autoComplete="organization" className="input" value={values.company} onChange={(e) => set("company", e.target.value)} />}
                </Field>
                <Field label="E-Mail" name="email" required error={errors.email}>
                  {(p) => <input {...p} type="email" autoComplete="email" className="input" value={values.email} onChange={(e) => set("email", e.target.value)} />}
                </Field>
                <Field label="Telefon" name="phone" error={errors.phone} hint="Für schnelle Rückfragen">
                  {(p) => <input {...p} type="tel" autoComplete="tel" className="input" value={values.phone} onChange={(e) => set("phone", e.target.value)} />}
                </Field>
              </div>
              <ChoiceGroup legend="Gibt es Allergien oder Unverträglichkeiten?" name="allergens" type="checkbox" options={ALLERGENS} value={values.allergens} onChange={(v) => set("allergens", v as string[])} error={errors.allergens} columns="grid-cols-2 xl:grid-cols-3" />
              <Field label="Ernährungswünsche" name="dietaryNotes" error={errors.dietaryNotes} hint="z. B. 8 vegetarisch, 2 vegan, 1× glutenfrei">
                {(p) => <textarea {...p} className="input" rows={2} value={values.dietaryNotes} onChange={(e) => set("dietaryNotes", e.target.value)} />}
              </Field>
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
                Alternativ erreichen Sie uns {phone && <>telefonisch unter <a className="underline" href={telHref(phone)}>{phone}</a></>}
                {phone && email && " oder "}
                {email && <>per E-Mail an <a className="underline" href={`mailto:${email}`}>{email}</a></>}.
              </p>
            )}
          </div>
        )}

        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-sand pt-6 sm:flex-row sm:items-center sm:justify-between">
          {step > 0 ? (
            <button type="button" className="btn btn-secondary" onClick={() => goTo(step - 1)}>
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
    </div>
  );
}
