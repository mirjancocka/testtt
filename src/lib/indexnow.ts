import "server-only";
import { createHash } from "node:crypto";
import { db, hasDatabase } from "./db";
import { siteUrl } from "./format";

/**
 * IndexNow tells Bing, Yandex, Seznam and others right away when a page is new or changed.
 * Bing's index also feeds ChatGPT search and Copilot. The key is public by design: search
 * engines fetch it from /<key>.txt to check that we own the site.
 */
export const INDEXNOW_KEY = "2caab98c9610bbf550910fcce827b5b5";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const STATE_KEY = "indexnow";

function enabled(): boolean {
  return process.env.ALLOW_INDEXING === "true" && siteUrl().startsWith("https://");
}

/** Submits up to 10,000 URLs (paths or absolute URLs on this site). Never throws. */
export async function submitToIndexNow(paths: string[]): Promise<{ ok: boolean; status?: number; count: number }> {
  if (!enabled() || paths.length === 0) return { ok: false, count: 0 };
  const base = siteUrl();
  const urlList = [...new Set(paths.map((p) => (p.startsWith("http") ? p : `${base}${p}`)))].slice(0, 10_000);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(base).host, key: INDEXNOW_KEY, keyLocation: `${base}/${INDEXNOW_KEY}.txt`, urlList }),
      signal: AbortSignal.timeout(8000),
    });
    return { ok: res.status === 200 || res.status === 202, status: res.status, count: urlList.length };
  } catch (e) {
    console.error("IndexNow submit failed", e);
    return { ok: false, count: urlList.length };
  }
}

/**
 * Submits every sitemap URL once, and again whenever the list of pages changes (a new page
 * such as /catering-kosten). Called from the daily cron job.
 */
export async function submitSitemapIfChanged(urls: string[]): Promise<{ submitted: boolean; count: number; status?: number }> {
  if (!enabled() || !hasDatabase()) return { submitted: false, count: 0 };
  const hash = createHash("sha256").update([...urls].sort().join("\n")).digest("hex");
  const rows = await db()<{ value: { hash?: string } }[]>`select value from settings where key = ${STATE_KEY}`;
  if (rows[0]?.value?.hash === hash) return { submitted: false, count: urls.length };
  const result = await submitToIndexNow(urls);
  if (result.ok) {
    await db()`
      insert into settings (key, value, updated_at) values (${STATE_KEY}, ${db().json({ hash, submittedAt: new Date().toISOString(), count: result.count } as never)}, now())
      on conflict (key) do update set value = excluded.value, updated_at = now()`;
  }
  return { submitted: result.ok, count: result.count, status: result.status };
}
