import { ActionForm, AInput, FieldError, SubmitButton } from "@/components/admin/action-form";
import { changePasswordAction } from "@/lib/admin-actions";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Mein Konto" };

export default async function AccountPage() {
  const me = await requireUser();
  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-3xl md:text-4xl">Mein Konto</h1>
      <p className="text-ink-soft">{me.name} · {me.email}</p>
      <ActionForm action={changePasswordAction} resetOnSuccess className="grid gap-4 rounded-xl bg-white p-6 ring-1 ring-sand">
        <h2 className="text-xl font-semibold">Passwort ändern</h2>
        <div>
          <label htmlFor="current" className="field-label">Aktuelles Passwort</label>
          <AInput id="current" name="current" type="password" autoComplete="current-password" required />
          <FieldError name="current" />
        </div>
        <div>
          <label htmlFor="next" className="field-label">Neues Passwort</label>
          <AInput id="next" name="next" type="password" autoComplete="new-password" required />
          <p className="field-hint">Mind. 12 Zeichen, Buchstaben und Ziffern.</p>
          <FieldError name="next" />
        </div>
        <div>
          <label htmlFor="confirm" className="field-label">Neues Passwort wiederholen</label>
          <AInput id="confirm" name="confirm" type="password" autoComplete="new-password" required />
          <FieldError name="confirm" />
        </div>
        <SubmitButton>Passwort ändern</SubmitButton>
      </ActionForm>
    </div>
  );
}
