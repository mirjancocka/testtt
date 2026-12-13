"use client";

import Image, { type StaticImageData } from "next/image";
import { useId } from "react";

type BaseProps = { label: string; name: string; error?: string; hint?: string; required?: boolean };

export function Field({
  label,
  name,
  error,
  hint,
  required,
  children,
}: BaseProps & { children: (props: { id: string; "aria-invalid"?: true; "aria-describedby"?: string; name: string; required?: boolean }) => React.ReactNode }) {
  const id = useId();
  const describedBy = [error ? `${id}-err` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="text-terracotta" aria-hidden="true"> *</span> : <span className="font-normal text-ink-soft"> (optional)</span>}
      </label>
      {children({ id, name, required, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {hint && !error && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </div>
  );
}

export function ChoiceGroup({
  legend,
  name,
  type,
  options,
  value,
  onChange,
  error,
  columns = "sm:grid-cols-2",
  optional = false,
}: {
  optional?: boolean;
  legend: string;
  name: string;
  type: "radio" | "checkbox";
  options: readonly { value: string; label: string; hint?: string }[];
  value: string | string[];
  onChange: (v: string | string[]) => void;
  error?: string;
  columns?: string;
}) {
  const id = useId();
  const selected = (v: string) => (Array.isArray(value) ? value.includes(v) : value === v);
  return (
    <fieldset aria-describedby={error ? `${id}-err` : undefined} data-field={name}>
      <legend className="field-label">
        {legend}
        {type === "radio" && !optional ? (
          <span className="text-terracotta" aria-hidden="true"> *</span>
        ) : (
          <span className="font-normal text-ink-soft"> ({type === "checkbox" ? "Mehrfachauswahl" : "optional"})</span>
        )}
      </legend>
      <div className={`mt-1 grid gap-2.5 ${columns}`}>
        {options.map((o) => {
          const checked = selected(o.value);
          return (
            <label
              key={o.value}
              className={`flex cursor-pointer gap-3 rounded-xl border-[1.5px] bg-white p-3.5 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-saffron ${checked ? "border-terracotta bg-terracotta/5" : "border-sand hover:border-[#cdb894]"}`}
            >
              <input
                type={type}
                name={name}
                value={o.value}
                checked={checked}
                className="mt-1 h-4 w-4 shrink-0 accent-[#b8492a]"
                onChange={(e) => {
                  if (type === "radio") onChange(o.value);
                  else {
                    const list = Array.isArray(value) ? value : [];
                    onChange(e.target.checked ? [...list, o.value] : list.filter((v) => v !== o.value));
                  }
                }}
              />
              <span>
                <span className="block font-medium">{o.label}</span>
                {o.hint && <span className="block text-sm text-ink-soft">{o.hint}</span>}
              </span>
            </label>
          );
        })}
      </div>
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </fieldset>
  );
}

export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input tabIndex={-1} autoComplete="off" name="website" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

/** Large selectable cards with a photo, used for the main configurator choices. */
export function ImageChoice({
  legend,
  name,
  options,
  value,
  onChange,
  error,
  columns = "sm:grid-cols-2",
}: {
  legend: string;
  name: string;
  options: readonly { value: string; label: string; hint?: string; image?: { src: StaticImageData; position?: string } }[];
  value: string;
  onChange: (v: string) => void;
  error?: string;
  columns?: string;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={error ? `${id}-err` : undefined} data-field={name}>
      <legend className="field-label">
        {legend}
        <span className="text-terracotta" aria-hidden="true"> *</span>
      </legend>
      <div className={`mt-1 grid gap-4 ${columns}`}>
        {options.map((o) => {
          const checked = value === o.value;
          return (
            <label
              key={o.value}
              className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 bg-white transition-all has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-saffron ${checked ? "border-terracotta shadow-[0_12px_30px_rgba(184,73,42,0.18)]" : "border-sand hover:border-[#cdb894]"}`}
            >
              <input type="radio" name={name} value={o.value} checked={checked} onChange={() => onChange(o.value)} className="absolute inset-0 z-10 h-full w-full cursor-pointer appearance-none opacity-0" />
              {o.image && (
                <Image
                  src={o.image.src}
                  alt=""
                  placeholder="blur"
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw"
                  className="aspect-[16/10] w-full object-cover"
                  style={{ objectPosition: o.image.position }}
                />
              )}
              <span className="flex flex-1 items-start gap-3 p-4">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${checked ? "border-terracotta bg-terracotta" : "border-[#cdb894]"}`}
                >
                  {checked && <span className="h-2 w-2 rounded-full bg-cream" />}
                </span>
                <span>
                  <span className="block text-lg font-semibold leading-snug">{o.label}</span>
                  {o.hint && <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{o.hint}</span>}
                </span>
              </span>
            </label>
          );
        })}
      </div>
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </fieldset>
  );
}
