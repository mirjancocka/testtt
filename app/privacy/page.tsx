import type { Metadata } from "next";
import { Legal } from "@/components/ui/Legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Snapsolve keeps, why, and how to delete it: your email, your homework photos and your solutions stay private.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <Legal title="Privacy" updated="December 9, 2026">
      <p>Short version: we keep only what Snapsolve needs to work, your photos are private, and you can delete everything in two taps.</p>
      <h2>What we keep</h2>
      <ul>
        <li><b>Your email</b> and a password (stored securely by our login provider, never readable by us).</li>
        <li><b>Your answers</b> to the setup questions (grade, what you need, explanation style).</li>
        <li><b>Your exercises</b>: the photos you upload and the solutions, so you can find them in History.</li>
        <li><b>Usage</b>: how many solves you used this month, to apply your plan&apos;s limits.</li>
      </ul>
      <h2>Where it lives</h2>
      <ul>
        <li>Database, login and photo storage: <b>Supabase</b> (United States). Photos sit in a private bucket only you can access through the app.</li>
        <li>Hosting: <b>Vercel</b>.</li>
        <li>Solutions: your photo is sent to <b>Google Gemini</b> to read and solve the exercise.</li>
        <li>Payments: <b>Whop</b>, through our billing partner <b>Kwop</b>. We never see your card.</li>
        <li>Visit analytics by <b>Kwop</b> on our public pages (home, sign-up, log-in), never inside the app.</li>
      </ul>
      <h2>What we don&apos;t do</h2>
      <p>We don&apos;t sell your data, and we don&apos;t use your photos for advertising.</p>
      <h2>Deleting</h2>
      <p>Delete any exercise from History, or your whole account (email, answers, photos, solutions, practice) in Account → Delete my account. It&apos;s permanent.</p>
    </Legal>
  );
}
