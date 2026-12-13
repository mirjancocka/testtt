"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { contactSchema } from "@/lib/enquiry-schema";
import { trackEvent } from "./consent";
import { Field, Honeypot } from "./form-fields";

export function ContactForm() {
  const [v, setV] = useState({ name: "", email: "", phone: "", company: "", message: "", consent: false, website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const [reference, setReference] = useState("");
  const startedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);

  const set = (k: keyof typeof v, value: string | boolean) => {
    setV((p) => ({ ...p, [k]: value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: "" }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const data = { ...v, startedAt: startedAt.current };
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const i of parsed.error.issues) next[String(i.path[0])] ??= i.message;
      setErrors(next);
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setReference(body.reference);
        setState("done");
        trackEvent("generate_lead", { form: "kontakt" });
        return;
      }
      if (body.fieldErrors) setErrors(body.fieldErrors);
      setServerError(body.error ?? "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.");
      setState("error");
    } catch {
      setServerError("Keine Verbindung. Bitte versuchen Sie es erneut.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="rounded-[var(--radius-card)] bg-white p-8 ring-1 ring-sand">
        <h2 className="text-3xl">Danke für Ihre Nachricht!</h2>
        <p className="mt-3 text-ink-soft">
          Wir antworten Ihnen so bald wie möglich. Ihre Referenz: <strong className="text-ink" data-testid="reference">{reference}</strong>
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="relative grid gap-6 rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-sand md:p-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Name" name="name" required error={errors.name}>
          {(p) => <input {...p} autoComplete="name" className="input" value={v.name} onChange={(e) => set("name", e.target.value)} />}
        </Field>
        <Field label="E-Mail" name="email" required error={errors.email}>
          {(p) => <input {...p} type="email" autoComplete="email" className="input" value={v.email} onChange={(e) => set("email", e.target.value)} />}
        </Field>
        <Field label="Telefon" name="phone" error={errors.phone}>
          {(p) => <input {...p} type="tel" autoComplete="tel" className="input" value={v.phone} onChange={(e) => set("phone", e.target.value)} />}
        </Field>
        <Field label="Firma" name="company" error={errors.company}>
          {(p) => <input {...p} autoComplete="organization" className="input" value={v.company} onChange={(e) => set("company", e.target.value)} />}
        </Field>
      </div>
      <Field label="Nachricht" name="message" required error={errors.message}>
        {(p) => <textarea {...p} rows={5} className="input" value={v.message} onChange={(e) => set("message", e.target.value)} />}
      </Field>
      <div>
        <label className="flex cursor-pointer gap-3">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#b8492a]" checked={v.consent} aria-invalid={errors.consent ? true : undefined} onChange={(e) => set("consent", e.target.checked)} />
          <span className="leading-relaxed text-ink-soft">
            Ich bin einverstanden, dass meine Angaben zur Beantwortung meiner Nachricht verarbeitet werden (
            <Link href="/datenschutz" target="_blank" className="text-terracotta underline underline-offset-4">Datenschutzerklärung</Link>).
            <span className="text-terracotta" aria-hidden="true"> *</span>
          </span>
        </label>
        {errors.consent && <p className="field-error">{errors.consent}</p>}
      </div>
      <Honeypot value={v.website} onChange={(x) => set("website", x)} />
      {state === "error" && <p role="alert" className="rounded-xl bg-[#a3261a]/5 p-4 font-semibold text-[#7d1c12]">{serverError}</p>}
      <div>
        <button type="submit" className="btn btn-primary" disabled={state === "sending"}>{state === "sending" ? "Wird gesendet …" : "Nachricht senden"}</button>
      </div>
    </form>
  );
}
