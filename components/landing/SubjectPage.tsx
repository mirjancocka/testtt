import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { ArrowRight, Check, Lightbulb } from "lucide-react";
import { TryFlow } from "@/components/funnel/TryFlow";
import { FinalCta, Footer, StickyMobileCta, TopBar } from "@/components/landing/Sections";
import { MathBlock, MathText } from "@/components/ui/MathText";
import { JsonLd, SITE, appJsonLd, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { SUBJECTS, examplesFor, type SubjectId, type WorkedExample } from "@/lib/subjects";

// Public subject page (/chemistry, /physics): live try box, real worked examples, FAQ.
// Everything is server-rendered so search engines and AI assistants can read it.
export function SubjectPage({ id }: { id: SubjectId }) {
  const s = SUBJECTS[id];
  const examples = examplesFor(id);
  const other = SUBJECTS[s.other];

  return (
    <>
      <JsonLd
        data={[
          appJsonLd({ name: `Snapsolve ${s.name} Solver`, url: `${SITE}/${id}`, description: s.metaDescription }),
          faqJsonLd(s.faq),
          breadcrumbJsonLd([
            { name: "Snapsolve", path: "/" },
            { name: `${s.name} solver`, path: `/${id}` },
          ]),
        ]}
      />
      <Script src="https://kwop.io/flow.js" data-site="s_4e9e2409f9" strategy="lazyOnload" />
      <TopBar />
      <main>
        {/* Hero + the live product */}
        <section className="relative overflow-hidden px-5 pb-14 pt-[110px] sm:pb-20 sm:pt-[150px]">
          <div className="dot-grid pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute left-1/2 top-[-120px] h-[380px] w-[760px] -translate-x-1/2 rounded-full bg-indigo/15 blur-[100px]" />
          <div className="relative mx-auto max-w-[780px] text-center">
            <nav aria-label="Breadcrumb" className="label">
              [ <Link href="/" className="hover:text-ink">Snapsolve</Link> / {s.label} ]
            </nav>
            <h1 className="display mt-5 text-[38px] sm:text-[64px]">
              {s.h1[0]} <span className="hl sm:whitespace-nowrap">{s.h1[1]}</span>
            </h1>
            <p className="mx-auto mt-5 max-w-[580px] text-[17px] leading-relaxed text-ink-2 sm:text-[19px]">{s.sub}</p>
          </div>
          <div id="try" className="relative mx-auto mt-9 max-w-[720px] scroll-mt-28">
            <TryFlow viewer={null} variant="hero" />
            <p className="mt-5 text-center font-mono text-[12px] uppercase tracking-[0.14em] text-muted">Free to try · No card · About 10 seconds</p>
          </div>
        </section>

        {/* Worked examples: real output */}
        <section className="border-t border-rule px-5 py-16 sm:py-24" aria-labelledby="examples">
          <div className="mx-auto max-w-[820px]">
            <p className="label text-center">[ Real examples ]</p>
            <h2 id="examples" className="display mt-4 text-center text-[34px] sm:text-[48px]">
              {examples.length} {s.name.toLowerCase()} exercises, <span className="fade-line">solved by Snapsolve.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-[560px] text-center text-[17px] leading-relaxed text-muted">
              The photo, the answer and every step, exactly as Snapsolve explained them. This is what you get for your own homework.
            </p>
            <div className="mt-12 space-y-10">
              {examples.map((x, i) => (
                <Example key={x.id} x={x} n={i + 1} />
              ))}
            </div>
          </div>
        </section>

        {/* Topics */}
        <section className="bg-paper-2/60 px-5 py-16 sm:py-24" aria-labelledby="topics">
          <div className="mx-auto max-w-[1040px]">
            <p className="label text-center">[ What it covers ]</p>
            <h2 id="topics" className="display mx-auto mt-4 max-w-[720px] text-center text-[34px] sm:text-[48px]">
              {s.topicsTitle}
            </h2>
            <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {s.topics.map((t) => (
                <li key={t.t} className="rounded-[20px] border border-rule bg-card p-5">
                  <Check className="h-5 w-5 text-indigo" />
                  <h3 className="mt-3 text-[17px] font-bold tracking-[-0.02em]">{t.t}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{t.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ: answers in the HTML (details/summary), not hidden behind JS */}
        <section className="px-5 py-16 sm:py-24" aria-labelledby="faq">
          <div className="mx-auto max-w-[760px]">
            <p className="label text-center">[ Questions ]</p>
            <h2 id="faq" className="display mt-4 text-center text-[34px] sm:text-[48px]">
              {s.name} homework, <span className="fade-line">answered.</span>
            </h2>
            <div className="mt-10 divide-y divide-rule overflow-hidden rounded-[22px] border border-rule bg-card">
              {s.faq.map((f, i) => (
                <details key={f.q} open={i === 0} className="group px-5 sm:px-7">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                    <h3>{f.q}</h3>
                    <span className="text-[22px] leading-none text-muted transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-5 text-[15.5px] leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-8 text-center text-[15.5px] text-muted">
              Also stuck in {other.name.toLowerCase()}?{" "}
              <Link href={`/${other.id}`} className="inline-flex items-center gap-1 font-semibold text-indigo hover:underline">
                Snapsolve {other.name.toLowerCase()} solver <ArrowRight className="h-4 w-4" />
              </Link>
            </p>
          </div>
        </section>

        <FinalCta />
      </main>
      <Footer />
      <StickyMobileCta />
    </>
  );
}

function Example({ x, n }: { x: WorkedExample; n: number }) {
  return (
    <article className="overflow-hidden rounded-[24px] border border-rule bg-card shadow-[0_20px_50px_-30px_rgba(17,17,17,.25)]" data-testid="worked-example">
      <div className="grid gap-0 sm:grid-cols-[260px_1fr]">
        <div className="relative aspect-[900/620] bg-paper-2 sm:aspect-auto">
          <Image src={x.image} alt={`Photo of the exercise: ${x.title}`} fill sizes="(max-width: 640px) 100vw, 260px" className="object-cover sm:object-contain sm:p-3" />
        </div>
        <div className="p-5 sm:p-7">
          <p className="label">
            [ Example {n} · {x.topic} ]
          </p>
          <h3 className="mt-2 text-[22px] font-bold leading-tight tracking-[-0.03em]">
            <MathText text={x.title} />
          </h3>
          <MathText as="p" text={x.problem} className="mt-3 text-[16px] leading-relaxed text-ink-2" />
          <div className="mt-4 rounded-[16px] border border-dashed border-ink/15 px-4 py-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Answer</p>
            <MathText as="p" text={x.answer} className="hl hl-static mt-1 w-fit text-[17px] font-bold" />
          </div>
        </div>
      </div>
      <ol className="notebook space-y-5 border-t border-rule px-5 py-6 pl-12 sm:px-7 sm:pl-16">
        {x.steps.map((st, i) => (
          <li key={i} className="relative">
            <span className="absolute -left-9 top-0 grid h-7 w-7 place-items-center rounded-full bg-ink text-[13px] font-bold text-paper sm:-left-11">{i + 1}</span>
            <h4 className="text-[16.5px] font-bold tracking-[-0.02em]">
              <MathText text={st.title} />
            </h4>
            <MathText as="p" text={st.explanation} className="mt-1 text-[15.5px] leading-relaxed text-ink-2" />
            {st.math ? <MathBlock tex={st.math} className="mt-2 rounded-xl bg-paper-2 px-4 py-2.5 text-[15px]" /> : null}
          </li>
        ))}
      </ol>
      {(x.check || x.tip) && (
        <div className="grid gap-px border-t border-rule bg-rule sm:grid-cols-2">
          {x.check && (
            <div className="bg-card p-5 sm:p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Check it</p>
              <MathText as="p" text={x.check} className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2" />
            </div>
          )}
          {x.tip && (
            <div className="bg-card p-5 sm:p-6">
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                <Lightbulb className="h-3.5 w-3.5" /> For the test
              </p>
              <MathText as="p" text={x.tip} className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2" />
            </div>
          )}
        </div>
      )}
    </article>
  );
}
