"use client";

import { startTransition, useActionState, useState } from "react";
import { acceptOfferAction } from "@/lib/public-document-actions";
import { SignaturePad } from "./signature-pad";

export function AcceptOffer({ token, defaultName }: { token: string; defaultName: string }) {
  const [state, action, pending] = useActionState(acceptOfferAction, undefined);
  const [name, setName] = useState(defaultName);
  const [confirmed, setConfirmed] = useState(false);
  if (state?.ok) {
    return <p role="status" className="rounded-xl bg-olive/10 p-4 font-medium text-olive-dark">Vielen Dank! Sie haben das Angebot angenommen. Wir melden uns in Kürze mit den nächsten Schritten.</p>;
  }
  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        // submit without React's automatic form reset, so a missing signature does not clear the other fields
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="accept-name" className="field-label">Ihr Name</label>
        <input id="accept-name" name="name" value={name} onChange={(e) => setName(e.target.value)} className="input" autoComplete="name" />
      </div>
      <SignaturePad typedName={name} name={name.trim()} />
      <label className="flex items-start gap-3 text-[0.95rem]">
        <input type="checkbox" name="confirm" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1 h-5 w-5 accent-[var(--color-terracotta)]" />
        <span>Ich nehme dieses Angebot verbindlich an.</span>
      </label>
      {state?.error && <p role="alert" className="field-error">{state.error}</p>}
      <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Bitte warten …" : "Angebot verbindlich annehmen"}</button>
    </form>
  );
}
