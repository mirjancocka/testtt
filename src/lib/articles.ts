import "server-only";
import { unstable_cache } from "next/cache";
import sanitizeHtml from "sanitize-html";
import { db, hasDatabase } from "./db";

export const ARTICLES_TAG = "articles";

export type Faq = { question: string; answer: string };

export type Article = {
  external_id: string;
  title: string | null;
  slug: string;
  content_html: string | null;
  meta_title: string | null;
  meta_description: string | null;
  subtitle: string | null;
  category: string | null;
  author_name: string | null;
  image_url: string | null;
  read_time: string | null;
  word_count: number | null;
  tags: unknown;
  faqs: unknown;
  json_ld_schema: unknown;
  language_code: string | null;
  published_at: string | null;
  updated_at: string;
};

export type ArticleSummary = Pick<
  Article,
  "slug" | "title" | "subtitle" | "meta_description" | "category" | "image_url" | "read_time" | "published_at" | "updated_at"
>;

/** An article is public once it has a slug and its publish date (if any) has passed. */
const isPublic = () => db()`slug is not null and (published_at is null or published_at <= now())`;

export const getArticles = unstable_cache(
  async (): Promise<ArticleSummary[]> => {
    if (!hasDatabase()) return [];
    return db()<ArticleSummary[]>`
      select slug, title, subtitle, meta_description, category, image_url, read_time, published_at, updated_at
      from articles where ${isPublic()}
      order by coalesce(published_at, updated_at) desc`;
  },
  ["articles:list"],
  { tags: [ARTICLES_TAG], revalidate: 3600 },
);

export const getArticle = unstable_cache(
  async (slug: string): Promise<Article | null> => {
    if (!hasDatabase() || !/^[a-z0-9][a-z0-9-]{0,200}$/i.test(slug)) return null;
    const [row] = await db()<Article[]>`select * from articles where slug = ${slug} and ${isPublic()}`;
    if (!row) return null;
    return { ...row, content_html: cleanHtml(row.content_html ?? "") };
  },
  ["articles:one"],
  { tags: [ARTICLES_TAG], revalidate: 3600 },
);

/** For the sitemap: read fresh on every request, no cache. */
export async function articlesForSitemap(): Promise<{ slug: string; updated_at: Date }[]> {
  if (!hasDatabase()) return [];
  return db()<{ slug: string; updated_at: Date }[]>`
    select slug, updated_at from articles where ${isPublic()} order by updated_at desc`;
}

/** A CSS value without url(), expression() or script: colours, sizes, keywords only. */
const SAFE_CSS = [/^(?!.*(?:url|expression|javascript|@import|\\))[#\w\s.,%()\-+/!]+$/i];
const STYLE_PROPS = [
  "color", "background", "background-color", "border", "border-top", "border-bottom", "border-left", "border-right",
  "border-color", "border-width", "border-style", "border-radius", "border-collapse",
  "margin", "margin-top", "margin-bottom", "margin-left", "margin-right",
  "padding", "padding-top", "padding-bottom", "padding-left", "padding-right",
  "display", "flex", "flex-wrap", "flex-direction", "align-items", "justify-content", "gap",
  "width", "min-width", "max-width", "height", "min-height", "max-height", "overflow",
  "font-size", "font-weight", "font-style", "line-height", "text-align", "text-decoration", "vertical-align", "opacity",
];
const allowedStyles = { "*": Object.fromEntries(STYLE_PROPS.map((p) => [p, SAFE_CSS])) };

/**
 * Article HTML comes from an external service. Keep ordinary article markup, classes and
 * simple inline styles (GrandRanker's summary box, CTA, tables and charts rely on them), and
 * drop scripts, event handlers and anything that loads resources from CSS.
 * The page already has an <h1>, so h1 becomes h2.
 */
export function cleanHtml(html: string): string {
  // Wrap tables so wide ones scroll sideways on phones while the table itself stays full width.
  return sanitizeHtml(html, {
    allowedTags: [
      "h2", "h3", "h4", "h5", "h6", "p", "br", "hr", "blockquote", "pre", "code",
      "ul", "ol", "li", "dl", "dt", "dd", "strong", "b", "em", "i", "u", "s", "mark", "small", "sub", "sup",
      "a", "img", "figure", "figcaption", "picture", "source",
      "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
      "div", "span", "section", "details", "summary", "iframe",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "srcset", "sizes", "alt", "title", "width", "height", "loading"],
      source: ["srcset", "type", "media", "sizes"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
      iframe: ["src", "title", "width", "height", "allow", "allowfullscreen", "loading"],
      "*": ["id", "class", "style", "title", "itemscope", "itemprop", "itemtype"],
    },
    allowedStyles,
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
    transformTags: {
      h1: "h2",
      a: (tagName, attribs) => {
        const external = /^https?:\/\//i.test(attribs.href ?? "") && !(attribs.href ?? "").includes("alsolecatering.de");
        return { tagName, attribs: external ? { ...attribs, target: "_blank", rel: "noopener" } : attribs };
      },
      img: (tagName, attribs) => ({ tagName, attribs: { loading: "lazy", ...attribs } }),
    },
  })
    .replace(/<table/g, '<div class="table-wrap"><table')
    .replace(/<\/table>/g, "</table></div>");
}

/** tags may arrive as ["a","b"] or [{name:"a"}]; anything else is ignored. */
export function tagList(tags: unknown): string[] {
  if (!Array.isArray(tags)) return [];
  return tags
    .map((t) => (typeof t === "string" ? t : t && typeof t === "object" ? String((t as Record<string, unknown>).name ?? (t as Record<string, unknown>).label ?? "") : ""))
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 20);
}

/** faqs may use question/answer or q/a keys. */
export function faqList(faqs: unknown): Faq[] {
  if (!Array.isArray(faqs)) return [];
  return faqs
    .map((f) => {
      if (!f || typeof f !== "object") return null;
      const o = f as Record<string, unknown>;
      const question = String(o.question ?? o.name ?? o.q ?? "").trim();
      const answer = String(o.answer ?? o.a ?? "").trim();
      return question && answer ? { question, answer } : null;
    })
    .filter((f): f is Faq => f !== null);
}

/** json_ld_schema may be an object, an array or a JSON string. */
export function jsonLdObject(value: unknown): object | null {
  if (!value) return null;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }
  return typeof value === "object" ? (value as object) : null;
}

export function articleDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
}
