import type { Metadata } from "next";
import { AuthCard } from "@/components/funnel/AuthCard";

export const metadata: Metadata = { title: "Create your free account", description: "Snap your homework, get every step. Free to try.", robots: { index: false, follow: false } };

export default function Signup() {
  return <AuthCard mode="signup" title="Save your solutions" sub="Free account, 30 seconds. Then snap your first exercise." next="/solve" />;
}
