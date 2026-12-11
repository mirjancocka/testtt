"use client";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Reset() {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setErr("Use at least 8 characters.");
    setBusy(true);
    const { error } = await supabaseBrowser().auth.updateUser({ password: pw });
    if (error) {
      setBusy(false);
      return setErr("That link expired. Ask for a new one from the log-in page.");
    }
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload on purpose: fresh session cookies
    window.location.href = "/solve";
  }
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <form onSubmit={save} className="w-full max-w-[400px] rounded-[26px] border border-rule bg-card p-7">
        <Logo />
        <h1 className="mt-6 text-[26px] font-bold tracking-[-0.03em]">Choose a new password</h1>
        <input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New password (8+ characters)" className="mt-5 h-[54px] w-full rounded-[16px] border border-rule bg-card px-4 text-[16px] outline-none focus:border-indigo" />
        {err && <p className="mt-2 text-[14px] text-red-600">{err}</p>}
        <button disabled={busy} className="mt-4 flex h-[54px] w-full items-center justify-center gap-2 rounded-[16px] bg-ink font-semibold text-paper">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Save and continue
        </button>
      </form>
    </div>
  );
}
