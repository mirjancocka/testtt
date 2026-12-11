import type { Metadata } from "next";
import { Legal } from "@/components/ui/Legal";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms for using Snapsolve, the AI homework helper: fair use, subscriptions, cancelling and refunds.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <Legal title="Terms" updated="December 9, 2026">
      <p>Snapsolve helps you understand homework: you send a photo of an exercise, and it explains a solution step by step. By using it you agree to these terms.</p>
      <h2>Using Snapsolve</h2>
      <ul>
        <li>Use it to learn. Follow your school&apos;s rules about graded work and tests.</li>
        <li>Explanations are made by AI and can contain mistakes. Check important answers.</li>
        <li>Only upload photos you have the right to share. Don&apos;t upload other people&apos;s private information.</li>
        <li>If you are under 13, ask a parent or guardian before using Snapsolve.</li>
      </ul>
      <h2>Plans and payments</h2>
      <ul>
        <li>You can try Snapsolve for free (3 solves a day, first step only). Paid plans unlock every step and other features, with the monthly limits shown before you pay.</li>
        <li>Subscriptions renew automatically every month or year until you cancel. Prices are in US dollars.</li>
        <li>Payments are processed by Whop, through our billing partner Kwop. Cancel anytime in Account → Billing; you keep your plan until the end of the period you paid for.</li>
      </ul>
      <h2>Your account</h2>
      <p>You can delete your account and all its data at any time in Account. We may suspend accounts that abuse the service (for example automated use to drain it).</p>
      <h2>Contact</h2>
      <p>Questions about these terms: reply to any email from us, or write to us through the Kwop page that sent you here.</p>
    </Legal>
  );
}
