import { JsonLd } from "@/components/json-ld";
import { RootHtml } from "@/components/root-html";
import { SiteChrome } from "@/components/site-chrome";
import { getArticle, jsonLdObject } from "@/lib/articles";
import { rootMetadata, rootViewport } from "@/lib/root-metadata";

export const metadata = rootMetadata;
export const viewport = rootViewport;

/**
 * Root layout for blog articles: its own <html> shell so the article's JSON-LD
 * (from GrandRanker) can be written into <head>, which a shared layout cannot do.
 */
export default async function ArticleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  const schema = article ? jsonLdObject(article.json_ld_schema) : null;
  // Article images come from GrandRanker's CDN: open that connection early.
  const imageOrigin = article?.image_url ? originOf(article.image_url) : null;
  return (
    <RootHtml
      head={
        <>
          {imageOrigin && <link rel="preconnect" href={imageOrigin} />}
          {schema && <JsonLd data={schema} />}
        </>
      }
    >
      <SiteChrome>{children}</SiteChrome>
    </RootHtml>
  );
}

function originOf(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.origin : null;
  } catch {
    return null;
  }
}
