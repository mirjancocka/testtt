"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/admin-actions";

const ErrorsCtx = createContext<Record<string, string>>({});

/**
 * Wraps a server action with pending/error/success handling. Submits via a
 * transition so the browser keeps the user's input when validation fails.
 */
export function ActionForm({
  action,
  children,
  className = "",
  resetOnSuccess = false,
  confirm,
}: {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  confirm?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
    if (state?.errors && Object.keys(state.errors).length) {
      ref.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state, resetOnSuccess]);
  return (
    <ErrorsCtx.Provider value={state?.errors ?? {}}>
      <form
        ref={ref}
        className={className}
        aria-busy={pending}
        onSubmit={(e) => {
          e.preventDefault();
          if (confirm && !window.confirm(confirm)) return;
          // keep the clicked button's name/value (e.g. intent=finalize)
          const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
          if (submitter?.dataset.confirm && !window.confirm(submitter.dataset.confirm)) return;
          const fd = new FormData(e.currentTarget, submitter);
          startTransition(() => formAction(fd));
        }}
      >
        {children}
        {state?.message && (
          <p role={state.ok ? "status" : "alert"} className={`mt-4 rounded-lg px-4 py-3 text-sm font-medium ${state.ok ? "bg-olive/10 text-olive-dark" : "bg-[#a3261a]/8 text-[#7d1c12]"}`}>
            {state.message}
          </p>
        )}
      </form>
    </ErrorsCtx.Provider>
  );
}

export function FieldError({ name }: { name: string }) {
  const errors = useContext(ErrorsCtx);
  if (!errors[name]) return null;
  return <p className="field-error" id={`${name}-error`}>{errors[name]}</p>;
}

/** Input that marks itself invalid when its action returned an error for it. */
export function AInput(props: React.InputHTMLAttributes<HTMLInputElement> & { name: string }) {
  const errors = useContext(ErrorsCtx);
  const bad = Boolean(errors[props.name]);
  return <input {...props} aria-invalid={bad || undefined} aria-describedby={bad ? `${props.name}-error` : undefined} className={`input ${props.className ?? ""}`} />;
}

export function ATextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { name: string }) {
  const errors = useContext(ErrorsCtx);
  const bad = Boolean(errors[props.name]);
  return <textarea {...props} aria-invalid={bad || undefined} aria-describedby={bad ? `${props.name}-error` : undefined} className={`input ${props.className ?? ""}`} />;
}

export function SubmitButton({
  children,
  variant = "primary",
  name,
  value,
  confirm,
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "danger";
  name?: string;
  value?: string;
  confirm?: string;
}) {
  const { pending } = useFormStatus();
  const cls = variant === "danger" ? "btn bg-[#a3261a] text-white hover:bg-[#7d1c12]" : `btn btn-${variant}`;
  return (
    <button type="submit" name={name} value={value} data-confirm={confirm} className={`${cls} !min-h-11 !py-2.5`} disabled={pending}>
      {pending ? "Bitte warten …" : children}
    </button>
  );
}

export function ConfirmButton({ children, message, className }: { children: React.ReactNode; message: string; className?: string }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function CopyButton({ text }: { text: string }) {
  return (
    <button
      type="button"
      className="rounded-full bg-linen px-3 py-1.5 text-sm font-medium hover:bg-sand"
      onClick={async (e) => {
        const btn = e.currentTarget;
        await navigator.clipboard.writeText(text);
        btn.textContent = "Kopiert ✓";
        setTimeout(() => (btn.textContent = "Link kopieren"), 1800);
      }}
    >
      Link kopieren
    </button>
  );
}
