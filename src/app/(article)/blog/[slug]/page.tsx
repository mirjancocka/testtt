import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articleDate, faqList, getArticle, tagList } from "@/lib/articles";
import { siteUrl } from "@/lib/format";

export const revalidate = 3600;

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
    alternates: { canonical: url },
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
  const faqs = faqList(a.faqs);
  const date = articleDate(a.published_at ?? a.updated_at);

  return (
    <article className="pb-16">
      <header className="container-page max-w-3xl pt-12 md:pt-16">
        <nav aria-label="Brotkrumen" className="text-sm text-ink-soft">
          <Link href="/" className="underline-offset-4 hover:underline">Start</Link>
          <span aria-hidden> / </span>
          <Link href="/blog" className="underline-offset-4 hover:underline">Blog</Link>
        </nav>
        {a.category && <p className="eyebrow mt-6">{a.category}</p>}
        <h1 className="mt-3 text-4xl leading-tight md:text-5xl">{a.title}</h1>
        {a.subtitle && <p className="mt-4 text-xl text-ink-soft">{a.subtitle}</p>}
        <p className="mt-5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-soft">
          {a.author_name && <span>{a.author_name}</span>}
          {date && <time dateTime={a.published_at ?? a.updated_at}>{date}</time>}
          {a.read_time && <span>{a.read_time}</span>}
        </p>
      </header>

      {a.image_url && (
        <div className="container-page mt-8 max-w-4xl">
          {/* eslint-disable-next-line @next/next/no-img-element -- external image URL from the article */}
          <img src={a.image_url} alt={a.title ?? ""} className="aspect-[16/9] w-full rounded-[var(--radius-card)] object-cover" fetchPriority="high" />
        </div>
      )}

      <div className="container-page mt-10 max-w-3xl">
        <div className="prose-article" dangerouslySetInnerHTML={{ __html: a.content_html ?? "" }} />

        {faqs.length > 0 && (
          <section className="mt-12" aria-labelledby="faq">
            <h2 id="faq" className="text-2xl md:text-3xl">Häufige Fragen</h2>
            <div className="mt-4 divide-y divide-sand rounded-[var(--radius-card)] bg-white ring-1 ring-sand">
              {faqs.map((f) => (
                <details key={f.question} className="group p-5">
                  <summary className="cursor-pointer list-none font-semibold">{f.question}</summary>
                  <p className="mt-2 text-ink-soft">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {tags.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-2" aria-label="Themen">
            {tags.map((t) => (
              <li key={t} className="rounded-full bg-linen px-3 py-1 text-sm text-ink-soft">{t}</li>
            ))}
          </ul>
        )}

        <aside className="mt-12 rounded-[var(--radius-card)] bg-ink p-6 text-cream md:p-8">
          <p className="text-2xl md:text-3xl" style={{ fontFamily: "var(--font-display)" }}>Planen Sie eine Feier?</p>
          <p className="mt-2 text-cream/85">Mediterranes Catering aus Wedel – geliefert in Hamburg und Umgebung. Fragen Sie unverbindlich an.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/anfrage" className="btn btn-primary">Angebot anfragen</Link>
            <Link href="/catering-kosten" className="btn border border-cream/40 text-cream">Preise ansehen</Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
