import { expect, test } from "@playwright/test";

const KEY = process.env.GRANDRANKER_SECRET ?? "";
const HOOK = "/api/articles-webhook";
const ID = "e2e-article-1";
const SLUG = "e2e-catering-ratgeber";

const article = {
  id: ID,
  title: "E2E Catering Ratgeber",
  slug: SLUG,
  content_html: "<h1>Zweite H1</h1><p>Inhalt des <strong>Testartikels</strong>.</p><script>window.__x=1</script>",
  content_markdown: "# Test",
  meta_title: "E2E Meta Titel",
  meta_description: "E2E Meta Beschreibung für den Testartikel.",
  subtitle: "Untertitel",
  category: "Ratgeber",
  author_name: "Team",
  author_initials: "T", // not a column: must be ignored
  hreflang_tags: [{ lang: "de" }], // not a column: must be ignored
  image_url: "https://www.alsolecatering.de/og/buffet.jpg",
  read_time: "3 Min.",
  word_count: 321,
  tags: ["Catering"],
  faqs: [{ question: "Frage?", answer: "Antwort." }],
  json_ld_schema: { "@context": "https://schema.org", "@type": "BlogPosting", headline: "E2E Catering Ratgeber" },
  language_code: "de",
  publish_date: "2026-01-01T09:00:00Z",
};

test.skip(!KEY, "GRANDRANKER_SECRET not set");

test("articles webhook: health check and key", async ({ request }) => {
  expect((await request.get(HOOK)).status()).toBe(200);
  expect((await request.head(HOOK)).status()).toBe(200);
  expect((await request.post(HOOK, { data: { event_type: "publish_articles", data: { articles: [] } } })).status()).toBe(401);
  expect((await request.post(HOOK, { headers: { "X-API-Key": "wrong" }, data: {} })).status()).toBe(401);
});

test("articles webhook: publish → blog pages, sitemap; unpublish → 404", async ({ request, page }) => {
  const pub = await request.post(HOOK, { headers: { "X-API-Key": KEY }, data: { event_type: "publish_articles", data: { articles: [article] } } });
  expect(pub.status()).toBe(200);

  await page.goto("/blog");
  await expect(page.getByRole("link", { name: /E2E Catering Ratgeber/ })).toBeVisible();

  const res = await request.get(`/blog/${SLUG}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  const head = html.slice(html.indexOf("<head>"), html.indexOf("</head>"));
  expect(head).toContain("<title>E2E Meta Titel</title>");
  expect(head).toMatch(/<link rel="canonical" href="https?:\/\/[^"]+\/blog\/e2e-catering-ratgeber"/);
  for (const p of ["og:title", "og:description", "og:image", "og:url"]) expect(head).toContain(`property="${p}"`);
  expect(head).toContain('type="application/ld+json"');
  expect(head).toContain("BlogPosting");
  // content is in the server HTML, sanitized, with a single h1
  expect(html).toContain("Testartikels");
  expect(html).not.toContain("window.__x");
  expect(html.match(/<h1[\s>]/g)?.length).toBe(1);

  const sm = await request.get("/sitemap.xml");
  expect(sm.headers()["content-type"]).toContain("application/xml");
  const xml = await sm.text();
  expect(xml).toContain("/blog</loc>");
  expect(xml).toMatch(new RegExp(`/blog/${SLUG}</loc>\\s*<lastmod>`));

  const del = await request.post(HOOK, { headers: { "X-API-Key": KEY }, data: { event_type: "unpublish_article", data: { id: ID } } });
  expect(del.status()).toBe(200);
  expect((await request.get(`/blog/${SLUG}`)).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(SLUG);
});

test("unknown blog slug is a 404", async ({ request }) => {
  expect((await request.get("/blog/gibt-es-nicht-xyz")).status()).toBe(404);
});
