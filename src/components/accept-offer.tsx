"use client";

import { useActionState } from "react";
import { acceptOfferAction } from "@/lib/public-document-actions";

export function AcceptOffer({ token, defaultName }: { token: string; defaultName: string }) {
  const [state, action, pending] = useActionState(acceptOfferAction, undefined);
  if (state?.ok) {
    return <p role="status" className="rounded-xl bg-olive/10 p-4 font-medium text-olive-dark">Vielen Dank! Sie haben das Angebot angenommen. Wir melden uns in Kürze mit den nächsten Schritten.</p>;
  }
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="accept-name" className="field-label">Ihr Name</label>
        <input id="accept-name" name="name" defaultValue={defaultName} className="input" autoComplete="name" />
      </div>
      <label className="flex items-start gap-3 text-[0.95rem]">
        <input type="checkbox" name="confirm" className="mt-1 h-5 w-5 accent-[var(--color-terracotta)]" />
        <span>Ich nehme dieses Angebot verbindlich an.</span>
      </label>
      {state?.error && <p role="alert" className="field-error">{state.error}</p>}
      <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Bitte warten …" : "Angebot annehmen"}</button>
    </form>
  );
}
