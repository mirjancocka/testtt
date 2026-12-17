import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { after, NextResponse } from "next/server";
import { ARTICLES_TAG } from "@/lib/articles";
import { db } from "@/lib/db";
import { submitToIndexNow } from "@/lib/indexnow";

/**
 * GrandRanker webhook. Events:
 *   publish_articles   → upsert every item of data.articles, keyed on its id
 *   unpublish_article  → delete the article whose id is data.id
 * Authenticated with the shared key in the X-API-Key header (env GRANDRANKER_SECRET).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_BODY_BYTES = 10 * 1024 * 1024;

export function GET() {
  return NextResponse.json({ ok: true, service: "articles-webhook" });
}

export function HEAD() {
  return new NextResponse(null, { status: 200 });
}

function authorized(req: Request): boolean {
  const secret = process.env.GRANDRANKER_SECRET ?? "";
  const given = req.headers.get("x-api-key") ?? "";
  if (!secret || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Reads the body as text, stopping at 10 MB. */
async function readBody(req: Request): Promise<string | null> {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return null;
  if (!req.body) return "";
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const str = (v: unknown): string | null => (v === null || v === undefined || v === "" ? null : String(v));

function int(v: unknown): number | null {
  const n = typeof v === "number" ? v : Number.parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

function date(v: unknown): Date | null {
  if (!v) return null;
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** JSON columns: keep objects/arrays; parse JSON strings; anything else becomes null. */
function json(v: unknown): unknown {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "string") {
    try {
      return JSON.parse(v);
    } catch {
      return null;
    }
  }
  return typeof v === "object" ? v : null;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/** Only the table's columns are taken from the payload; every other field is ignored. */
function toRow(item: Record<string, unknown>) {
  const externalId = str(item.id);
  if (!externalId) return null;
  const title = str(item.title);
  const slug = slugify(str(item.slug) ?? title ?? externalId) || slugify(externalId);
  return {
    external_id: externalId,
    title,
    slug,
    content_html: str(item.content_html),
    content_markdown: str(item.content_markdown),
    meta_title: str(item.meta_title),
    meta_description: str(item.meta_description),
    subtitle: str(item.subtitle),
    category: str(item.category),
    author_name: str(item.author_name),
    image_url: str(item.image_url),
    read_time: str(item.read_time),
    word_count: int(item.word_count),
    tags: json(item.tags),
    faqs: json(item.faqs),
    json_ld_schema: json(item.json_ld_schema),
    language_code: str(item.language_code),
    published_at: date(item.publish_date),
    updated_at: date(item.updated_at) ?? new Date(),
  };
}

type Row = NonNullable<ReturnType<typeof toRow>>;

async function upsert(row: Row): Promise<string> {
  const sql = db();
  // A slug that already belongs to another article gets the id appended, so neither is overwritten.
  const [clash] = await sql<{ n: number }[]>`
    select 1 as n from articles where slug = ${row.slug} and external_id <> ${row.external_id}`;
  const slug = clash ? `${row.slug}-${slugify(row.external_id).slice(0, 12)}` : row.slug;
  await sql`
    insert into articles (external_id, title, slug, content_html, content_markdown, meta_title, meta_description,
      subtitle, category, author_name, image_url, read_time, word_count, tags, faqs, json_ld_schema,
      language_code, published_at, updated_at)
    values (${row.external_id}, ${row.title}, ${slug}, ${row.content_html}, ${row.content_markdown}, ${row.meta_title},
      ${row.meta_description}, ${row.subtitle}, ${row.category}, ${row.author_name}, ${row.image_url}, ${row.read_time},
      ${row.word_count}, ${row.tags === null ? null : sql.json(row.tags as never)}, ${row.faqs === null ? null : sql.json(row.faqs as never)},
      ${row.json_ld_schema === null ? null : sql.json(row.json_ld_schema as never)}, ${row.language_code},
      ${row.published_at}, ${row.updated_at})
    on conflict (external_id) do update set
      title = excluded.title, slug = excluded.slug, content_html = excluded.content_html,
      content_markdown = excluded.content_markdown, meta_title = excluded.meta_title,
      meta_description = excluded.meta_description, subtitle = excluded.subtitle, category = excluded.category,
      author_name = excluded.author_name, image_url = excluded.image_url, read_time = excluded.read_time,
      word_count = excluded.word_count, tags = excluded.tags, faqs = excluded.faqs,
      json_ld_schema = excluded.json_ld_schema, language_code = excluded.language_code,
      published_at = excluded.published_at, updated_at = excluded.updated_at`;
  return slug;
}

function refresh(paths: string[]) {
  revalidateTag(ARTICLES_TAG);
  revalidatePath("/blog");
  for (const p of paths) revalidatePath(p);
  after(() => submitToIndexNow(["/blog", ...paths]));
}

export async function POST(req: Request) {
  if (!authorized(req)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const raw = await readBody(req);
  if (raw === null) return NextResponse.json({ ok: false, error: "payload too large (max 10 MB)" }, { status: 413 });

  let body: { event_type?: unknown; data?: Record<string, unknown> };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "invalid JSON" }, { status: 400 });
  }
  const data = body?.data && typeof body.data === "object" ? body.data : {};

  try {
    if (body.event_type === "publish_articles") {
      const items = Array.isArray(data.articles) ? (data.articles as Record<string, unknown>[]) : [];
      const rows = items.filter((i) => i && typeof i === "object").map(toRow).filter((r): r is Row => r !== null);
      const slugs: string[] = [];
      for (const row of rows) slugs.push(await upsert(row));
      refresh(slugs.map((s) => `/blog/${s}`));
      return NextResponse.json({ ok: true, event_type: body.event_type, upserted: rows.length, slugs });
    }

    if (body.event_type === "unpublish_article") {
      const id = str(data.id);
      if (!id) return NextResponse.json({ ok: false, error: "data.id missing" }, { status: 400 });
      const deleted = await db()<{ slug: string | null }[]>`delete from articles where external_id = ${id} returning slug`;
      refresh(deleted.filter((d) => d.slug).map((d) => `/blog/${d.slug}`));
      return NextResponse.json({ ok: true, event_type: body.event_type, deleted: deleted.length });
    }

    // Unknown events (e.g. a connection test) are acknowledged so the sender does not retry.
    return NextResponse.json({ ok: true, ignored: true, event_type: body.event_type ?? null });
  } catch (err) {
    console.error("[articles-webhook] failed", err);
    return NextResponse.json({ ok: false, error: "server error" }, { status: 500 });
  }
}
