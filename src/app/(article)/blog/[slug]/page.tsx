import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { faqList, getArticle, tagList } from "@/lib/articles";
import { siteUrl } from "@/lib/format";
import { hreflang } from "@/lib/seo";

export const revalidate = 3600;

const CATEGORY_DE: Record<string, string> = {
  "how-to": "Anleitung", guide: "Ratgeber", listicle: "Liste", comparison: "Vergleich", review: "Test", news: "Neuigkeiten", explainer: "Erklärt",
};

/** "6 min read" -> "6 Min. Lesezeit"; anything else is shown as given. */
function readTimeDe(value: string | null): string | null {
  if (!value) return null;
  const m = /(\d+)\s*min/i.exec(value);
  return m ? `${m[1]} Min. Lesezeit` : value;
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: "Artikel nicht gefunden", robots: { index: false, follow: true } };
  const url = `${siteUrl()}/blog/${a.slug}`;
  const title = a.meta_title || a.title || "Blog";
  const description = a.meta_description || a.subtitle || undefined;
  const images = a.image_url ? [{ url: a.image_url, alt: a.title ?? title }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: hreflang(url) },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      images,
      siteName: "Al Sole Catering",
      locale: "de_DE",
      publishedTime: a.published_at ?? undefined,
      modifiedTime: a.updated_at,
      authors: a.author_name ? [a.author_name] : undefined,
    },
    twitter: { card: a.image_url ? "summary_large_image" : "summary", title, description, images: a.image_url ? [a.image_url] : undefined },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) notFound();
  const tags = tagList(a.tags);
  const html = a.content_html ?? "";
  // GrandRanker usually writes the FAQ into the article itself; only add ours when it did not.
  const faqs = /FAQPage/.test(html) ? [] : faqList(a.faqs);
  const iso = a.published_at ?? a.updated_at;
  const date = new Date(iso).toLocaleDateString("de-DE", { day: "numeric", month: "short", year: "numeric" });
  const category = a.category?.trim();
  const categoryDe = category ? CATEGORY_DE[category.toLowerCase()] : undefined;
  const readTime = readTimeDe(a.read_time);
  const author = a.author_name?.trim();

  return (
    <article className="bg-white pb-16">
      {a.image_url && (
        <div className="container-page max-w-5xl pt-6 md:pt-10">
          {/* eslint-disable-next-line @next/next/no-img-element -- external image URL from the article */}
          <img src={a.image_url} alt={a.title ?? ""} className="aspect-[16/9] w-full rounded-2xl object-cover" fetchPriority="high" />
        </div>
      )}

      <header className="container-page max-w-5xl pt-8 md:pt-10">
        <nav aria-label="Brotkrumen" className="text-xs text-gray-500">
          <Link href="/" className="underline-offset-4 hover:underline">Start</Link>
          <span aria-hidden> / </span>
          <Link href="/blog" className="underline-offset-4 hover:underline">Blog</Link>
        </nav>
        {category && (
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em]">
            <span className="text-[#0e9f6e]">{category}</span>
            {categoryDe && <span className="text-gray-500"> · {categoryDe}</span>}
          </p>
        )}
        <h1 className="mt-2 font-sans text-3xl font-bold leading-tight tracking-tight text-gray-900 md:text-[2.5rem]" style={{ fontFamily: "var(--font-sans)", fontVariationSettings: "normal" }}>
          {a.title}
        </h1>
        {a.subtitle && <p className="mt-3 text-lg text-gray-600">{a.subtitle}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-gray-200 pb-5 text-sm text-gray-500">
          {author && (
            <span className="flex items-center gap-2">
              <span aria-hidden className="grid size-7 place-items-center rounded-full bg-[#e7f6ef] text-xs font-semibold text-[#0e9f6e]">
                {author.charAt(0).toUpperCase()}
              </span>
              <span className="font-semibold text-gray-900">{author}</span>
            </span>
          )}
          <time dateTime={iso}>{date}</time>
          {readTime && (
            <span className="flex items-center gap-1.5">
              <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 3h9l3 3v15H6z" /><path d="M9 10h6M9 14h6M9 18h4" /></svg>
              {readTime}
            </span>
          )}
          {a.word_count ? <span>{a.word_count.toLocaleString("de-DE")} Wörter</span> : null}
        </div>
      </header>

      <div className="container-page mt-8 max-w-5xl">
        <div className="prose-article" dangerouslySetInnerHTML={{ __html: html }} />

        {faqs.length > 0 && (
          <section className="prose-article mt-12" aria-labelledby="faq">
            <h2 id="faq">Häufig gestellte Fragen</h2>
            {faqs.map((f) => (
              <div key={f.question} className="border-b border-gray-200 py-5">
                <h3 style={{ marginTop: 0 }}>{f.question}</h3>
                <p className="mt-2">{f.answer}</p>
              </div>
            ))}
          </section>
        )}

        {tags.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-2" aria-label="Themen">
            {tags.map((t) => (
              <li key={t} className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-sm text-gray-600">#{t}</li>
            ))}
          </ul>
        )}

        <aside className="mt-12 flex flex-wrap items-center gap-4 rounded-xl border border-[#b8492a33] bg-[#fbf6f4] p-5 md:p-6">
          <div className="min-w-0 flex-[1_1_240px]">
            <p className="text-lg font-bold text-gray-900">Planen Sie eine Feier?</p>
            <p className="mt-1 text-sm text-gray-600">Mediterranes Catering aus Wedel – geliefert in Hamburg und Umgebung. Fragen Sie unverbindlich an.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/anfrage" className="btn btn-primary">Angebot anfragen</Link>
            <Link href="/catering-kosten" className="btn btn-secondary">Preise ansehen</Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
