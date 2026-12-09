import { redirect } from "next/navigation";
import { ActionForm, AInput, SubmitButton } from "@/components/admin/action-form";
import { SunMark } from "@/components/logo";
import { loginAction } from "@/lib/admin-actions";
import { currentUser } from "@/lib/auth";

export const metadata = { title: "Anmelden" };

export default async function LoginPage() {
  if (await currentUser()) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center px-5 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3">
          <SunMark className="h-9 w-9 text-saffron" />
          <span className="font-display text-2xl">Al Sole · Verwaltung</span>
        </div>
        <div className="mt-8 rounded-2xl bg-white p-7 ring-1 ring-sand">
          <h1 className="text-2xl">Anmelden</h1>
          <ActionForm action={loginAction} className="mt-6 grid gap-5">
            <div>
              <label htmlFor="email" className="field-label">E-Mail</label>
              <AInput id="email" name="email" type="email" autoComplete="username" required />
            </div>
            <div>
              <label htmlFor="password" className="field-label">Passwort</label>
              <AInput id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
            <SubmitButton>Anmelden</SubmitButton>
          </ActionForm>
        </div>
        <p className="mt-6 text-sm text-ink-soft">Zugang vergessen? Die Inhaberin bzw. der Inhaber kann unter „Benutzer“ ein neues Passwort setzen.</p>
      </div>
    </main>
  );
}
