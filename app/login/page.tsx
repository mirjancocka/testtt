import type { Metadata } from "next";
import { AuthCard } from "@/components/funnel/AuthCard";

export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const safe = next && next.startsWith("/") && !next.startsWith("//") ? next : "/solve";
  return (
    <AuthCard
      mode="login"
      title="Welcome back"
      sub={error ? "That link expired. Log in, or reset your password again." : "Your solutions are waiting."}
      next={safe}
    />
  );
}
