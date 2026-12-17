import Link from "next/link";
import { articleDate, getArticles } from "@/lib/articles";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Blog – Tipps rund um Catering & Feiern",
  description: "Ratgeber von Al Sole Catering aus Wedel: Planung, Menüideen, Kosten und Tipps für Hochzeiten, Firmenfeiern und private Feste in Hamburg und Umgebung.",
  path: "/blog",
});

export default async function BlogPage() {
  const articles = await getArticles();
  return (
    <div className="container-page py-14 md:py-20">
      <p className="eyebrow">Blog</p>
      <h1 className="mt-3 max-w-3xl text-4xl md:text-6xl">Tipps rund um Catering &amp; Feiern</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-soft">Planung, Menüideen und Kosten – aus unserer Küche in Wedel.</p>

      {articles.length === 0 ? (
        <p className="mt-12 rounded-[var(--radius-card)] bg-linen p-6 text-ink-soft">Hier erscheinen bald unsere ersten Artikel.</p>
      ) : (
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <li key={a.slug}>
              <Link href={`/blog/${a.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-sand transition-transform hover:-translate-y-1">
                {a.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element -- external image URL from the article
                  <img src={a.image_url} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  {a.category && <p className="eyebrow">{a.category}</p>}
                  <h2 className="mt-2 text-xl leading-snug group-hover:underline">{a.title}</h2>
                  {(a.subtitle || a.meta_description) && <p className="mt-2 line-clamp-3 text-ink-soft">{a.subtitle || a.meta_description}</p>}
                  <p className="mt-auto pt-4 text-sm text-ink-soft">
                    {articleDate(a.published_at ?? a.updated_at)}
                    {a.read_time ? ` · ${a.read_time}` : ""}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
