import type { Metadata } from "next";
import Script from "next/script";
import { existsSync } from "node:fs";
import path from "node:path";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { TryFlow } from "@/components/funnel/TryFlow";
import { LazyVsl } from "@/components/landing/LazyVsl";
import { Features, FinalCta, Footer, HowItWorks, Problem, Questions, StickyMobileCta, TopBar, WhatChanges } from "@/components/landing/Sections";
import { JsonLd, appJsonLd, faqJsonLd } from "@/lib/seo";
import { QA } from "@/lib/faq";

export const revalidate = 300;

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { url: "/" } };

async function solvedCount() {
  try {
    const { count } = await supabaseAdmin().from("solves").select("id", { count: "exact", head: true }).not("user_id", "is", null);
    return count ?? 0;
  } catch {
    return 0;
  }
}

export default async function Home() {
  const count = await solvedCount();
  const hasVideo = existsSync(path.join(process.cwd(), "public", "vsl.mp4"));

  return (
    <>
      <Script src="https://kwop.io/flow.js" data-site="s_4e9e2409f9" strategy="lazyOnload" />
      <JsonLd data={[appJsonLd(), faqJsonLd(QA)]} />
      <TopBar />
      <main>
        <section className="relative overflow-hidden px-5 pb-16 pt-[110px] sm:pb-24 sm:pt-[150px]">
          <div className="dot-grid pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute left-1/2 top-[-120px] h-[380px] w-[760px] -translate-x-1/2 rounded-full bg-indigo/15 blur-[100px]" />
          <div className="relative mx-auto max-w-[760px] text-center">
            <p className="label">[ Homework help ]</p>
            <h1 className="display mt-5 text-[44px] sm:text-[72px]">
              I did my homework <br className="hidden sm:block" />
              <span className="hl whitespace-nowrap">in 10 minutes.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-[540px] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]">
              Snap your math, chemistry or physics exercise. Get the answer and <b>every step</b> explained in <b>plain words</b>, so you get it for the test.
            </p>
          </div>
          <div id="try" className="relative mx-auto mt-9 max-w-[720px] scroll-mt-28">
            <TryFlow viewer={null} variant="hero" />
            <p className="mt-5 text-center font-mono text-[12px] uppercase tracking-[0.14em] text-muted">
              Free to try · No card · About 10 seconds
              {count >= 500 ? ` · ${(Math.floor(count / 100) * 100).toLocaleString("en-US")}+ exercises solved` : ""}
            </p>
          </div>
        </section>

        <section className="on-night bg-night px-4 py-16 sm:py-24">
          <div className="mx-auto max-w-[1040px]">
            <p className="label text-center !text-white/50">[ Watch: 60 seconds ]</p>
            <h2 className="display mx-auto mt-4 max-w-[680px] text-center text-[34px] text-white sm:text-[48px]">
              From stuck <span className="fade-line">to done.</span>
            </h2>
            <div className="mt-10">
              <LazyVsl hasVideo={hasVideo} />
            </div>
          </div>
        </section>

        <Problem />
        <HowItWorks />
        <Features />
        <WhatChanges />
        <Questions />
        <FinalCta />
      </main>
      <Footer />
      <StickyMobileCta />
    </>
  );
}
