"use client";

/*
 * Quote request as a short funnel: one question per screen, icon tiles,
 * single choices advance on click. Sends the same payload as before to
 * /api/enquiries, so the backend, admin and e-mails are unchanged.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BUDGETS, FORMATS, OCCASIONS, SERVICE_LEVELS, earliestDate, labelFor, quoteSchema } from "@/lib/enquiry-schema";
import { telHref } from "@/lib/format";
import { findArea, type ServiceArea } from "@/lib/settings-schema";
import * as I from "./funnel-icons";
import { trackEvent } from "./consent";
import { Honeypot } from "./form-fields";

type PackageOption = { slug: string; name: string };
type Tile = { value: string; label: string; hint?: string; icon: React.ReactNode };

const OCCASION_TILES: Tile[] = [
  { value: "hochzeit", label: "Hochzeit", icon: <I.IconRings /> },
  { value: "geburtstag", label: "Geburtstag & Jubiläum", icon: <I.IconCake /> },
  { value: "familienfeier", label: "Familienfeier", hint: "Taufe, Kommunion, Konfirmation", icon: <I.IconFamily /> },
  { value: "gartenfest", label: "Garten- & Grillfest", icon: <I.IconSun /> },
  { value: "firmenfeier", label: "Firmenfeier", hint: "Sommerfest, Weihnachtsfeier", icon: <I.IconParty /> },
  { value: "tagung", label: "Meeting & Tagung", icon: <I.IconPresentation /> },
  { value: "empfang", label: "Empfang & Networking", icon: <I.IconGlasses /> },
  { value: "office-lunch", label: "Mittagessen im Büro", icon: <I.IconLunch className="h-9 w-9" /> },
  { value: "trauerfeier", label: "Trauerfeier", icon: <I.IconCandle /> },
  { value: "sonstiges", label: "Etwas anderes", icon: <I.IconSparkle /> },
];

const FORMAT_ICONS: Record<string, React.ReactNode> = {
  fingerfood: <I.IconFingerfood className="h-9 w-9" />,
  buffet: <I.IconBuffet className="h-9 w-9" />,
  menue: <I.IconMenu className="h-9 w-9" />,
  grill: <I.IconGrill />,
  office: <I.IconLunch className="h-9 w-9" />,
  dessert: <I.IconDessert />,
};
const ADVICE = "beratung";
const FORMAT_TILES: Tile[] = [
  ...FORMATS.map((f) => ({ value: f.value, label: f.label, icon: FORMAT_ICONS[f.value] })),
  { value: ADVICE, label: "Beraten Sie mich", hint: "Wir machen einen Vorschlag", icon: <I.IconQuestion /> },
];

const VENUE_TILES: Tile[] = [
  { value: "eigene", label: "Bei mir", hint: "Zuhause, im Büro oder in Ihrer Location", icon: <I.IconHome /> },
  { value: "al-sole", label: "Im Al Sole", hint: "In unseren Räumen am Wasser in Wedel", icon: <I.IconRestaurant /> },
  { value: "offen", label: "Steht noch nicht fest", icon: <I.IconQuestion /> },
];

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  lieferung: <I.IconTruck className="h-9 w-9" />,
  aufbau: <I.IconTable />,
  service: <I.IconWaiter />,
  unsicher: <I.IconQuestion />,
};
const SERVICE_TILES: Tile[] = SERVICE_LEVELS.map((s) => ({ value: s.value, label: s.label, hint: s.hint, icon: SERVICE_ICONS[s.value] }));

const BUDGET_TILES: Tile[] = [
  ...BUDGETS.filter((b) => b.value).map((b, i) => ({ value: b.value, label: b.label.replace(" pro Person", ""), hint: "pro Person", icon: <I.IconCoins count={i + 1} /> })),
  { value: "", label: "Weiß ich noch nicht", hint: "Wir beraten Sie", icon: <I.IconQuestion /> },
];

const GUEST_CHIPS = [10, 20, 30, 50, 80, 120];

type Values = {
  occasion: string;
  formats: string[];
  advice: boolean;
  eventDate: string;
  guests: string;
  venue: string;
  postalCode: string;
  serviceLevel: string;
  budget: string | null;
  packageSlug: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
  consent: boolean;
  website: string;
};

type StepId = "anlass" | "essen" | "termin" | "ort" | "service" | "budget" | "kontakt";
const STEPS: { id: StepId; title: string; sub?: string }[] = [
  { id: "anlass", title: "Was feiern Sie?", sub: "Wählen Sie den Anlass – der Rest dauert nur ein paar Klicks." },
  { id: "essen", title: "Was darf es sein?", sub: "Mehrfachauswahl möglich." },
  { id: "termin", title: "Wann und für wie viele Gäste?" },
  { id: "ort", title: "Wo findet Ihr Event statt?" },
  { id: "service", title: "Wie viel Service wünschen Sie?" },
  { id: "budget", title: "Welches Budget pro Person stellen Sie sich vor?", sub: "Hilft uns beim passenden Vorschlag – ganz unverbindlich." },
  { id: "kontakt", title: "Wohin dürfen wir Ihr Angebot schicken?", sub: "Kostenlos und unverbindlich – wir melden uns persönlich." },
];

const FIELDS_OF: Record<StepId, string[]> = {
  anlass: ["occasion"],
  essen: ["formats"],
  termin: ["eventDate", "guests"],
  ort: ["venue", "postalCode"],
  service: ["serviceLevel"],
  budget: ["budget"],
  kontakt: ["name", "company", "email", "phone", "message", "consent"],
};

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
  initial: { occasion?: string; format?: string; postalCode?: string; packageSlug?: string; guests?: string; venue?: string };
  packages: PackageOption[];
  areas: ServiceArea[];
  minLeadDays: number;
  minGuests: number;
  phone: string | null;
  email: string | null;
}) {
  const [values, setValues] = useState<Values>({
    occasion: initial.occasion ?? "",
    formats: initial.format ? [initial.format] : [],
    advice: false,
    eventDate: "",
    guests: initial.guests ?? "",
    venue: initial.venue ?? (initial.postalCode ? "eigene" : ""),
    postalCode: initial.postalCode ?? "",
    serviceLevel: "",
    budget: null,
    packageSlug: initial.packageSlug ?? "",
    name: "",
    company: "",
    email: "",
    phone: "",
    message: "",
    consent: false,
    website: "",
  });
  // a preset occasion skips the first question
  const [step, setStep] = useState(initial.occasion ? 1 : 0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<Success | null>(null);
  const startedAt = useRef(Date.now());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
  useEffect(() => () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
  }, []);

  const current = STEPS[step];
  const eventType = OCCASIONS.find((o) => o.value === values.occasion)?.type;
  const isCompany = eventType === "firma";
  const area = /^\d{5}$/.test(values.postalCode) ? findArea(areas, values.postalCode) : undefined;
  const shortNotice = Boolean(values.eventDate && today && values.eventDate < earliestDate(minLeadDays));
  const fewGuests = values.guests !== "" && Number(values.guests) > 0 && Number(values.guests) < minGuests;
  const pkg = packages.find((p) => p.slug === values.packageSlug);

  const set = <K extends keyof Values>(key: K, v: Values[K]) => {
    setValues((prev) => ({ ...prev, [key]: v }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));
  };

  function payload() {
    const ownPlace = values.venue === "eigene";
    const note = values.advice ? "Bitte beraten Sie mich zur Catering-Art." : "";
    return {
      eventType: eventType === "privat" || eventType === "firma" ? eventType : undefined,
      occasion: values.occasion,
      formats: values.formats,
      eventDate: values.eventDate,
      guests: values.guests === "" ? undefined : Number(values.guests),
      venue: values.venue || undefined,
      postalCode: ownPlace ? values.postalCode : "",
      serviceLevel: values.serviceLevel,
      budget: values.budget ?? "",
      packageSlug: values.packageSlug,
      name: values.name,
      company: isCompany ? values.company : "",
      email: values.email,
      phone: values.phone,
      message: [note, values.message.trim()].filter(Boolean).join("\n\n"),
      consent: values.consent,
      website: values.website,
      startedAt: startedAt.current,
    };
  }

  /** Errors for one step: the shared schema plus the funnel's own required choices. */
  function check(id: StepId): Record<string, string> {
    const e: Record<string, string> = {};
    const parsed = quoteSchema.safeParse(payload());
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const k = String(issue.path[0]);
        if (FIELDS_OF[id].includes(k)) e[k] ??= issue.message;
      }
    }
    if (id === "anlass" && !values.occasion) e.occasion = "Bitte wählen Sie einen Anlass.";
    if (id === "essen" && !values.formats.length && !values.advice) e.formats = "Bitte wählen Sie mindestens eine Option.";
    if (id === "termin" && values.eventDate && today && values.eventDate < today) e.eventDate = "Das Datum liegt in der Vergangenheit.";
    if (id === "ort" && !values.venue) e.venue = "Bitte wählen Sie, wo Ihr Event stattfindet.";
    if (id === "ort" && values.venue === "eigene" && !/^\d{5}$/.test(values.postalCode)) e.postalCode = "Bitte eine fünfstellige Postleitzahl.";
    if (id === "service" && !values.serviceLevel) e.serviceLevel = "Bitte wählen Sie eine Option.";
    if (id === "kontakt" && isCompany && !values.company.trim()) e.company = "Bitte geben Sie den Firmennamen an.";
    return e;
  }

  function go(i: number) {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    setErrors({});
    setServerError(null);
    setStep(i);
  }

  function next() {
    const e = check(current.id);
    setErrors(e);
    if (Object.keys(e).length === 0) go(step + 1);
  }

  /** Single choice: advance right away when picked by mouse or touch; keyboard users continue with "Weiter". */
  function pick(key: "occasion" | "venue" | "serviceLevel" | "budget", value: string, ev: React.MouseEvent) {
    set(key, value);
    const pointer = ev.detail > 0;
    const needsMore = key === "venue" && value === "eigene";
    if (pointer && !needsMore) {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      advanceTimer.current = setTimeout(() => go(step + 1), 200);
    }
  }

  function toggleFormat(v: string) {
    if (v === ADVICE) {
      setValues((p) => ({ ...p, advice: !p.advice, formats: [] }));
    } else {
      setValues((p) => ({ ...p, advice: false, formats: p.formats.includes(v) ? p.formats.filter((x) => x !== v) : [...p.formats, v] }));
    }
    setErrors((prev) => ({ ...prev, formats: "" }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (current.id !== "kontakt") return next();
    for (let i = 0; i < STEPS.length; i++) {
      const found = check(STEPS[i].id);
      if (Object.keys(found).length) {
        if (i !== step) setStep(i);
        setErrors(found);
        return;
      }
    }
    setStatus("sending");
    setServerError(null);
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSuccess(data as Success);
        trackEvent("generate_lead", { form: "anfrage", occasion: values.occasion, guests: Number(values.guests) || null });
        setStatus("idle");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (data.fieldErrors) {
        const idx = STEPS.findIndex((s) => FIELDS_OF[s.id].some((f) => data.fieldErrors[f]));
        if (idx >= 0 && idx !== step) setStep(idx);
        setErrors(data.fieldErrors);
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
      <div className="mx-auto max-w-3xl rounded-[2rem] bg-white p-8 text-center shadow-[0_30px_60px_rgba(43,33,25,0.10)] ring-1 ring-sand md:p-12" role="status">
        <span aria-hidden="true" className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-olive text-cream">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="mt-6 text-3xl outline-none md:text-4xl">Vielen Dank, {values.name.split(" ")[0]}!</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Ihre Anfrage ist angekommen. Ihre Anfragenummer: <strong className="font-semibold text-ink" data-testid="reference">{success.reference}</strong>
        </p>
        <ul className="mx-auto mt-6 max-w-xl space-y-2 text-left leading-relaxed text-ink-soft">
          <li>• Wir melden uns per E-Mail{values.phone ? " oder telefonisch" : ""} mit Rückfragen oder Ihrem Angebot.</li>
          {success.shortNotice && <li>• Ihr Termin ist recht kurzfristig – wir prüfen die Verfügbarkeit mit Vorrang.</li>}
          {success.inDeliveryArea === false && <li>• Ihr Ort liegt außerhalb unseres Standard-Liefergebiets. Wir prüfen die Lieferung und nennen Ihnen die Konditionen.</li>}
          <li>• Ihre Anfrage ist unverbindlich – verbindlich wird es erst mit Ihrer Zusage zu unserem Angebot.</li>
        </ul>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-secondary">Zur Startseite</Link>
          <Link href="/menues" className="btn btn-secondary">Menüs ansehen</Link>
        </div>
      </div>
    );
  }

  const summary = [
    values.occasion && labelFor(OCCASIONS, values.occasion).replace(/ \(.*\)$/, ""),
    values.advice ? "Beratung zur Catering-Art" : values.formats.map((f) => labelFor(FORMATS, f)).join(" + "),
    values.eventDate && new Date(`${values.eventDate}T12:00:00`).toLocaleDateString("de-DE", { day: "numeric", month: "short", year: "numeric" }),
    values.guests && `${values.guests} Gäste`,
    values.venue === "al-sole" ? "Im Al Sole" : values.venue === "eigene" && values.postalCode ? `PLZ ${values.postalCode}` : "",
  ].filter(Boolean) as string[];
  const progress = Math.round((step / (STEPS.length - 1)) * 100);

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-4xl">
      <div className="rounded-[2rem] bg-white shadow-[0_30px_60px_rgba(43,33,25,0.10)] ring-1 ring-sand">
        <div className="flex items-center gap-4 border-b border-sand/70 px-4 py-3 md:px-8 md:py-4">
          {step > 0 ? (
            <button type="button" onClick={() => go(step - 1)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-linen hover:bg-sand" aria-label="Zurück">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
          ) : (
            <span className="h-10 w-10 shrink-0" aria-hidden="true" />
          )}
          <div className="flex-1">
            <div className="flex justify-between gap-3 text-sm font-medium text-ink-soft">
              <span>Schritt {step + 1} von {STEPS.length}</span>
              <span className="hidden sm:inline">Kostenlos & unverbindlich</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-linen" role="progressbar" aria-label="Fortschritt" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <div className="h-full rounded-full bg-terracotta transition-[width] duration-300 ease-out motion-reduce:transition-none" style={{ width: `${Math.max(progress, 4)}%` }} />
            </div>
          </div>
        </div>

        <div className="px-4 py-6 md:px-10 md:py-10">
          <h2 ref={headingRef} tabIndex={-1} className="text-center text-2xl leading-tight outline-none sm:text-3xl md:text-4xl">{current.title}</h2>
          {current.sub && <p className="mt-2 text-center text-sm text-ink-soft sm:text-base">{current.sub}</p>}

          <div className="mt-6 md:mt-8">
            {current.id === "anlass" && (
              <Tiles name="occasion" legend="Anlass" tiles={OCCASION_TILES} selected={[values.occasion]} error={errors.occasion} onPick={(v, e) => pick("occasion", v, e)} />
            )}

            {current.id === "essen" && (
              <>
                <Tiles name="formats" legend="Catering-Art" multiple tiles={FORMAT_TILES} selected={values.advice ? [ADVICE] : values.formats} error={errors.formats} onToggle={toggleFormat} columns={4} />
                {pkg && <p className="mt-5 rounded-xl bg-linen/70 px-4 py-3 text-center text-sm">Gewähltes Menü: <strong>{pkg.name}</strong> – wir berücksichtigen es im Angebot.</p>}
              </>
            )}

            {current.id === "termin" && (
              <div className="mx-auto grid max-w-xl gap-8">
                <div>
                  <label htmlFor="eventDate" className="field-label text-center text-lg">Datum<span className="text-terracotta" aria-hidden="true"> *</span></label>
                  <input
                    id="eventDate"
                    type="date"
                    min={today || undefined}
                    className="input text-center text-lg"
                    value={values.eventDate}
                    aria-invalid={errors.eventDate ? true : undefined}
                    aria-describedby={errors.eventDate ? "eventDate-err" : shortNotice ? "eventDate-hint" : undefined}
                    onChange={(e) => set("eventDate", e.target.value)}
                  />
                  {errors.eventDate && <p id="eventDate-err" className="field-error text-center">{errors.eventDate}</p>}
                  {!errors.eventDate && shortNotice && <p id="eventDate-hint" className="field-hint text-center">Kurzfristig? Kein Problem – wir prüfen die Verfügbarkeit mit Vorrang.</p>}
                </div>
                <div>
                  <label htmlFor="guests" className="field-label text-center text-lg">Anzahl Gäste<span className="text-terracotta" aria-hidden="true"> *</span></label>
                  <div className="flex items-center justify-center gap-3">
                    <button type="button" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-linen text-2xl hover:bg-sand" aria-label="5 Gäste weniger" onClick={() => set("guests", String(Math.max(1, (Number(values.guests) || 0) - 5)))}>−</button>
                    <input
                      id="guests"
                      inputMode="numeric"
                      className="input max-w-[9rem] text-center text-2xl font-semibold"
                      placeholder="0"
                      value={values.guests}
                      aria-invalid={errors.guests ? true : undefined}
                      aria-describedby={errors.guests ? "guests-err" : undefined}
                      onChange={(e) => set("guests", e.target.value.replace(/\D/g, "").slice(0, 4))}
                    />
                    <button type="button" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-linen text-2xl hover:bg-sand" aria-label="5 Gäste mehr" onClick={() => set("guests", String((Number(values.guests) || 0) + 5))}>+</button>
                  </div>
                  <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Schnellauswahl Gäste">
                    {GUEST_CHIPS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={values.guests === String(n)}
                        className={`min-h-10 rounded-full px-4 text-sm font-semibold ring-1 ${values.guests === String(n) ? "bg-terracotta text-cream ring-terracotta" : "bg-white ring-sand hover:ring-terracotta"}`}
                        onClick={() => set("guests", String(n))}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  {errors.guests && <p id="guests-err" className="field-error text-center">{errors.guests}</p>}
                  {!errors.guests && fewGuests && <p className="field-hint text-center">Unser Catering startet in der Regel ab {minGuests} Personen – fragen Sie trotzdem gern an.</p>}
                </div>
              </div>
            )}

            {current.id === "ort" && (
              <>
                <Tiles name="venue" legend="Veranstaltungsort" tiles={VENUE_TILES} selected={[values.venue]} error={errors.venue} onPick={(v, e) => pick("venue", v, e)} columns={3} />
                {values.venue === "eigene" && (
                  <div className="mx-auto mt-6 max-w-xs">
                    <label htmlFor="postalCode" className="field-label text-center">Postleitzahl<span className="text-terracotta" aria-hidden="true"> *</span></label>
                    <input
                      id="postalCode"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={5}
                      className="input text-center text-lg"
                      placeholder="z. B. 22880"
                      value={values.postalCode}
                      aria-invalid={errors.postalCode ? true : undefined}
                      aria-describedby="postalCode-msg"
                      onChange={(e) => set("postalCode", e.target.value.replace(/\D/g, "").slice(0, 5))}
                    />
                    <p id="postalCode-msg" aria-live="polite" className={errors.postalCode ? "field-error text-center" : "field-hint text-center"}>
                      {errors.postalCode
                        ? errors.postalCode
                        : area
                          ? `✓ Im Liefergebiet: ${area.name}`
                          : /^\d{5}$/.test(values.postalCode)
                            ? "Außerhalb unseres Standardgebiets – wir prüfen das gern für Sie."
                            : ""}
                    </p>
                  </div>
                )}
              </>
            )}

            {current.id === "service" && (
              <Tiles name="serviceLevel" legend="Service" tiles={SERVICE_TILES} selected={[values.serviceLevel]} error={errors.serviceLevel} onPick={(v, e) => pick("serviceLevel", v, e)} columns={4} />
            )}

            {current.id === "budget" && (
              <Tiles name="budget" legend="Budget pro Person" tiles={BUDGET_TILES} selected={values.budget === null ? [] : [values.budget]} onPick={(v, e) => pick("budget", v, e)} />
            )}

            {current.id === "kontakt" && (
              <div className="mx-auto grid max-w-xl gap-4">
                {summary.length > 0 && <p className="rounded-xl bg-linen/70 px-4 py-3 text-center text-sm text-ink-soft" data-testid="funnel-summary">{summary.join(" · ")}</p>}
                <Input id="name" label="Ihr Name" required autoComplete="name" value={values.name} error={errors.name} onChange={(v) => set("name", v)} />
                {isCompany && <Input id="company" label="Firma" required autoComplete="organization" value={values.company} error={errors.company} onChange={(v) => set("company", v)} />}
                <Input id="email" label="E-Mail" type="email" required autoComplete="email" value={values.email} error={errors.email} onChange={(v) => set("email", v)} />
                <Input id="phone" label="Telefon (optional)" type="tel" autoComplete="tel" value={values.phone} error={errors.phone} onChange={(v) => set("phone", v)} hint="Für schnelle Rückfragen" />
                <div>
                  <label htmlFor="message" className="field-label">Wünsche, Allergien, Fragen (optional)</label>
                  <textarea id="message" rows={3} className="input" value={values.message} onChange={(e) => set("message", e.target.value)} />
                </div>
                <div>
                  <label className="flex cursor-pointer gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-5 w-5 shrink-0 accent-[#b8492a]"
                      checked={values.consent}
                      aria-invalid={errors.consent ? true : undefined}
                      aria-describedby={errors.consent ? "consent-err" : undefined}
                      onChange={(e) => set("consent", e.target.checked)}
                    />
                    <span className="text-sm leading-relaxed text-ink-soft">
                      Ich bin einverstanden, dass meine Angaben – einschließlich Angaben zu Allergien – zur Bearbeitung meiner Anfrage gespeichert und verwendet werden. Details in der{" "}
                      <Link href="/datenschutz" target="_blank" className="font-medium text-terracotta underline underline-offset-4">Datenschutzerklärung</Link>.
                      <span className="text-terracotta" aria-hidden="true"> *</span>
                    </span>
                  </label>
                  {errors.consent && <p id="consent-err" className="field-error">{errors.consent}</p>}
                </div>
                <Honeypot value={values.website} onChange={(v) => set("website", v)} />
              </div>
            )}
          </div>

          {serverError && (
            <div role="alert" className="mx-auto mt-8 max-w-xl rounded-xl border border-[#a3261a]/30 bg-[#a3261a]/5 p-4 text-[#7d1c12]">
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

          <div className="mx-auto mt-10 flex max-w-xl justify-center">
            {current.id !== "kontakt" ? (
              <button key="next" type="button" className="btn btn-primary w-full sm:w-auto sm:min-w-[14rem]" onClick={next}>
                {current.id === "budget" && values.budget === null ? "Überspringen" : "Weiter"}
              </button>
            ) : (
              <button key="submit" type="submit" className="btn btn-primary w-full" disabled={status === "sending"} aria-busy={status === "sending"}>
                {status === "sending" ? "Wird gesendet …" : "Kostenloses Angebot anfordern"}
              </button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}

function Tiles({
  name,
  legend,
  tiles,
  selected,
  multiple,
  error,
  columns = 5,
  onPick,
  onToggle,
}: {
  name: string;
  legend: string;
  tiles: Tile[];
  selected: string[];
  multiple?: boolean;
  error?: string;
  columns?: 3 | 4 | 5;
  onPick?: (v: string, e: React.MouseEvent) => void;
  onToggle?: (v: string) => void;
}) {
  const cols = { 3: "sm:grid-cols-3", 4: "sm:grid-cols-3 lg:grid-cols-4", 5: "sm:grid-cols-3 lg:grid-cols-5" }[columns];
  return (
    <fieldset aria-describedby={error ? `${name}-err` : undefined}>
      <legend className="sr-only">{legend}</legend>
      <div className={`grid grid-cols-2 gap-3 ${cols}`}>
        {tiles.map((t) => {
          const checked = selected.includes(t.value);
          return (
            <label
              key={t.value || "none"}
              className={`group relative flex min-h-[7.5rem] cursor-pointer sm:min-h-[8.5rem] flex-col items-center justify-center gap-2 rounded-2xl border-2 px-3 py-4 text-center transition-colors focus-within:outline focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-saffron ${
                checked ? "border-terracotta bg-terracotta/5" : "border-sand bg-white hover:border-terracotta/60"
              }`}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={t.value}
                checked={checked}
                className="sr-only"
                onChange={() => (multiple ? onToggle?.(t.value) : undefined)}
                onClick={(e) => (!multiple ? onPick?.(t.value, e) : undefined)}
              />
              {checked && (
                <span aria-hidden="true" className="absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full bg-terracotta text-cream">
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                </span>
              )}
              <span className={`grid h-14 w-14 place-items-center rounded-full transition-colors ${checked ? "bg-terracotta text-cream" : "bg-linen text-terracotta group-hover:bg-terracotta/10"}`}>{t.icon}</span>
              <span className="text-[0.95rem] font-semibold leading-tight text-ink">{t.label}</span>
              {t.hint && <span className="text-xs leading-snug text-ink-soft">{t.hint}</span>}
            </label>
          );
        })}
      </div>
      {error && <p id={`${name}-err`} className="field-error mt-3 text-center">{error}</p>}
    </fieldset>
  );
}

function Input({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  type = "text",
  required,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}{required && <span className="text-terracotta" aria-hidden="true"> *</span>}</label>
      <input id={id} type={type} autoComplete={autoComplete} className="input" value={value} aria-invalid={error ? true : undefined} aria-describedby={describedBy} aria-required={required || undefined} onChange={(e) => onChange(e.target.value)} />
      {error ? <p id={`${id}-err`} className="field-error">{error}</p> : hint ? <p id={`${id}-hint`} className="field-hint">{hint}</p> : null}
    </div>
  );
}
