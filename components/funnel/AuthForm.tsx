"use client";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export const GOOGLE_ENABLED = process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "1";

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function plain(msg: string, mode: "signup" | "login") {
  const m = msg.toLowerCase();
  if (m.includes("already registered") || m.includes("already been registered")) return { field: "email", text: "This email already has an account. Log in?" };
  if (m.includes("invalid login")) return { field: "password", text: mode === "login" ? "That email and password don't match. Try again or reset your password." : msg };
  if (m.includes("password") && m.includes("characters")) return { field: "password", text: "Use at least 8 characters." };
  if (m.includes("email") && (m.includes("invalid") || m.includes("valid"))) return { field: "email", text: "That email doesn't look right." };
  if (m.includes("rate")) return { field: "password", text: "Too many tries. Wait a minute and try again." };
  return { field: "password", text: "Something went wrong. Try again." };
}

export function AuthForm({
  mode: initial = "signup",
  next = "/solve",
  onDone,
  compact,
}: {
  mode?: "signup" | "login";
  next?: string;
  onDone?: (isNew: boolean) => void;
  compact?: boolean;
}) {
  const [mode, setMode] = useState(initial);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ field: string; text: string } | null>(null);
  const [sent, setSent] = useState(false);
  const sb = supabaseBrowser();

  async function finish(isNew: boolean) {
    await fetch("/api/claim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isNew }) }).catch(() => null);
    if (onDone) onDone(isNew);
    else window.location.href = next;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr({ field: "email", text: "That email doesn't look right." });
    if (password.length < 8) return setErr({ field: "password", text: "Use at least 8 characters." });
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await sb.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user && data.user.identities?.length === 0) throw new Error("already registered");
        if (!data.session) {
          const r = await sb.auth.signInWithPassword({ email, password });
          if (r.error) throw r.error;
        }
        await finish(true);
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await finish(false);
      }
    } catch (e2) {
      setErr(plain((e2 as Error).message || "", mode));
      setBusy(false);
    }
  }

  async function google() {
    const back = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: back } });
  }

  async function forgot() {
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr({ field: "email", text: "Type your email first, then tap Forgot password." });
    setBusy(true);
    await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/reset` });
    setBusy(false);
    setSent(true);
  }

  return (
    <div className="w-full">
      {GOOGLE_ENABLED && (
        <>
          <button
            type="button"
            onClick={google}
            className="flex h-[54px] w-full items-center justify-center gap-3 rounded-[16px] border border-rule bg-white text-[16px] font-semibold text-[#111] shadow-sm transition hover:shadow active:scale-[0.98]"
          >
            <GoogleG /> Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3 text-[13px] text-muted">
            <span className="h-px flex-1 bg-rule" /> or <span className="h-px flex-1 bg-rule" />
          </div>
        </>
      )}
      <form onSubmit={submit} noValidate className={cn("space-y-3", compact && "space-y-2.5")}>
        <div>
          <label htmlFor="email" className="sr-only">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            data-testid="email"
            className={cn("h-[54px] w-full rounded-[16px] border bg-card px-4 text-[16px] outline-none transition focus:border-indigo focus:ring-4 focus:ring-indigo/10", err?.field === "email" ? "border-red-400" : "border-rule")}
          />
          {err?.field === "email" && (
            <p className="mt-1.5 text-[14px] text-red-600">
              {err.text}
              {err.text.endsWith("Log in?") && (
                <button type="button" onClick={() => { setMode("login"); setErr(null); }} className="ml-1 font-semibold underline">
                  Log in
                </button>
              )}
            </p>
          )}
        </div>
        <div>
          <div className="relative">
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <input
              id="password"
              type={show ? "text" : "password"}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              placeholder={mode === "signup" ? "Create a password (8+ characters)" : "Your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="password"
              className={cn("h-[54px] w-full rounded-[16px] border bg-card pl-4 pr-12 text-[16px] outline-none transition focus:border-indigo focus:ring-4 focus:ring-indigo/10", err?.field === "password" ? "border-red-400" : "border-rule")}
            />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink">
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {err?.field === "password" && <p className="mt-1.5 text-[14px] text-red-600">{err.text}</p>}
        </div>
        <button
          type="submit"
          disabled={busy}
          data-testid="auth-submit"
          className="flex h-[56px] w-full items-center justify-center gap-2 rounded-[16px] bg-ink text-[16px] font-semibold text-paper transition hover:opacity-90 active:scale-[0.98] disabled:opacity-70"
        >
          {busy && <Loader2 className="h-5 w-5 animate-spin" />}
          {mode === "signup" ? "Create my free account" : "Log in"}
        </button>
      </form>
      <div className="mt-4 text-center text-[14px] text-muted">
        {mode === "signup" ? (
          <>
            Already have an account?{" "}
            <button onClick={() => { setMode("login"); setErr(null); }} className="font-semibold text-ink underline-offset-2 hover:underline" data-testid="to-login">
              Log in
            </button>
          </>
        ) : (
          <>
            {sent ? (
              <span className="text-ok">Check your inbox: we sent you a link to reset your password.</span>
            ) : (
              <button onClick={forgot} className="font-semibold text-ink underline-offset-2 hover:underline">
                Forgot password?
              </button>
            )}
            <span className="mx-2">·</span>
            <button onClick={() => { setMode("signup"); setErr(null); }} className="font-semibold text-ink underline-offset-2 hover:underline">
              Create an account
            </button>
          </>
        )}
      </div>
      <p className="mt-4 text-center text-[12.5px] text-muted">
        By continuing you agree to our{" "}
        <Link href="/terms" className="underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline">
          Privacy
        </Link>
        .
      </p>
    </div>
  );
}
