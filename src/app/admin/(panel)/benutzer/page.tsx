import { ActionForm, AInput, ConfirmButton, FieldError, SubmitButton } from "@/components/admin/action-form";
import { createUserAction, setUserPasswordAction, toggleUserAction } from "@/lib/admin-actions";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTimeDe } from "@/lib/format";

export const metadata = { title: "Benutzer" };

export default async function UsersPage() {
  const me = await requireUser("owner");
  const users = await db()<{ id: string; name: string; email: string; role: string; active: boolean; last_login_at: string | null }[]>`
    select id, name, email, role, active, last_login_at from admin_users order by active desc, name`;
  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl">Benutzer</h1>
        <p className="mt-1 text-ink-soft">„Team“ kann Anfragen und Menüs bearbeiten. „Inhaber/in“ darf zusätzlich Einstellungen, Benutzer und Löschungen verwalten.</p>
      </div>
      <ul className="divide-y divide-sand rounded-xl bg-white ring-1 ring-sand">
        {users.map((u) => (
          <li key={u.id} className="grid gap-4 p-5 md:grid-cols-[1fr_auto]">
            <div>
              <p className="font-semibold">{u.name} {u.id === me.id && <span className="text-sm font-normal text-ink-soft">(Sie)</span>}</p>
              <p className="text-sm text-ink-soft">{u.email} · {u.role === "owner" ? "Inhaber/in" : "Team"} · {u.active ? "aktiv" : "deaktiviert"}</p>
              <p className="text-xs text-ink-soft">Letzte Anmeldung: {u.last_login_at ? dateTimeDe(u.last_login_at) : "nie"}</p>
            </div>
            {u.id !== me.id && (
              <div className="flex flex-wrap items-start gap-3">
                <form action={toggleUserAction}>
                  <input type="hidden" name="id" value={u.id} />
                  <ConfirmButton message={u.active ? `${u.name} deaktivieren?` : `${u.name} wieder aktivieren?`} className="text-sm font-semibold underline">
                    {u.active ? "Deaktivieren" : "Aktivieren"}
                  </ConfirmButton>
                </form>
                <ActionForm action={setUserPasswordAction} resetOnSuccess className="flex flex-wrap items-start gap-2">
                  <input type="hidden" name="id" value={u.id} />
                  <label className="sr-only" htmlFor={`pw-${u.id}`}>Neues Passwort für {u.name}</label>
                  <AInput id={`pw-${u.id}`} name="password" type="password" autoComplete="new-password" placeholder="Neues Passwort" className="!min-h-10 !w-48" />
                  <SubmitButton variant="secondary">Setzen</SubmitButton>
                  <FieldError name="password" />
                </ActionForm>
              </div>
            )}
          </li>
        ))}
      </ul>
      <section className="rounded-xl bg-white p-6 ring-1 ring-sand">
        <h2 className="text-xl font-semibold">Neuen Benutzer anlegen</h2>
        <ActionForm action={createUserAction} resetOnSuccess className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="field-label">Name</label>
            <AInput id="name" name="name" required />
            <FieldError name="name" />
          </div>
          <div>
            <label htmlFor="email" className="field-label">E-Mail</label>
            <AInput id="email" name="email" type="email" required />
            <FieldError name="email" />
          </div>
          <div>
            <label htmlFor="role" className="field-label">Rolle</label>
            <select id="role" name="role" className="input" defaultValue="staff">
              <option value="staff">Team</option>
              <option value="owner">Inhaber/in</option>
            </select>
          </div>
          <div>
            <label htmlFor="password" className="field-label">Startpasswort</label>
            <AInput id="password" name="password" type="password" autoComplete="new-password" required />
            <p className="field-hint">Mind. 12 Zeichen, Buchstaben und Ziffern.</p>
            <FieldError name="password" />
          </div>
          <div className="sm:col-span-2"><SubmitButton>Benutzer anlegen</SubmitButton></div>
        </ActionForm>
      </section>
    </div>
  );
}
