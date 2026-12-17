import { expect, test } from "@playwright/test";

const PAGES = ["/", "/hochzeitscatering", "/firmencatering", "/private-feiern", "/menues", "/liefergebiet", "/ueber-uns", "/faq", "/kontakt", "/anfrage", "/impressum", "/datenschutz",
  "/eventlocation-wedel", "/seminare-wedel", "/weihnachtsfeier-catering", "/sommerfest-catering", "/geburtstag-catering", "/trauerfeier-catering",
  "/hochzeitscatering/blankenese", "/trauerfeier-catering/pinneberg", "/fingerfood-catering", "/weihnachts-catering", "/weihnachts-catering/wedel", "/grill-catering/pinneberg", "/menue-catering/altona", "/liefergebiet/blankenese", "/catering-hamburg", "/catering-kosten"];

for (const path of PAGES) {
  test(`page ${path} renders with SEO basics and no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    expect((await page.title()).length).toBeGreaterThan(10);
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description?.length ?? 0).toBeGreaterThan(50);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/|https?:/);
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    // every image-like svg with a role has a label; every form control has a label
    const unlabeled = await page.$$eval("input:not([type=hidden]):not([tabindex='-1']), select, textarea", (els) =>
      els.filter((el) => {
        const id = el.getAttribute("id");
        const hasLabel = (id && document.querySelector(`label[for="${id}"]`)) || el.closest("label") || el.getAttribute("aria-label");
        return !hasLabel;
      }).length,
    );
    expect(unlabeled).toBe(0);
    expect(errors).toEqual([]);
  });
}

test("all internal links resolve", async ({ page, request }) => {
  test.setTimeout(300_000); // crawls every service × town page
  const seen = new Set<string>();
  const queue = ["/"];
  while (queue.length) {
    const path = queue.shift()!;
    if (seen.has(path)) continue;
    seen.add(path);
    if (/\.(pdf|ics|txt|xml)$/.test(path)) continue; // files: only checked by status below
    await page.goto(path);
    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href") ?? ""));
    for (const h of hrefs) {
      if (!h.startsWith("/") || h.startsWith("//")) continue;
      const clean = h.split("#")[0].split("?")[0] || "/";
      if (!seen.has(clean) && !queue.includes(clean)) queue.push(clean);
    }
  }
  for (const path of seen) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect.soft(res.status(), path).toBeLessThan(400);
  }
  expect(seen.size).toBeGreaterThan(100);
});

test("robots, sitemap and structured data", async ({ page, request }) => {
  const res = await request.get("/robots.txt");
  const robots = await res.text();
  if (process.env.ALLOW_INDEXING === "true") {
    expect(robots).toContain("Disallow: /admin");
    expect(robots).toContain("Sitemap:");
    expect(res.headers()["x-robots-tag"]).toBeUndefined();
  } else {
    // before launch everything is blocked
    expect(robots).toMatch(/Disallow: \/\s*$/);
    expect((await request.get("/")).headers()["x-robots-tag"]).toBe("noindex, nofollow");
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/hochzeitscatering");
  expect(sitemap).toContain("/catering-hamburg");
  expect(sitemap).toContain("/liefergebiet/blankenese");
  // service×town and occasion×town pages are noindex and stay out of the sitemap
  expect(sitemap).not.toContain("/fingerfood-catering/blankenese");
  expect(sitemap).not.toContain("/hochzeitscatering/blankenese");
  expect(sitemap).not.toContain("/admin");
  await page.goto("/");
  const ld = await page.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => JSON.parse(x.textContent ?? "{}")));
  const business = ld.find((d) => [d["@type"]].flat().includes("LocalBusiness"));
  expect(business?.name).toBe("Al Sole Catering");
  // no invented facts: without owner input there is no address or phone
  expect(business?.address).toBeUndefined();
  expect(business?.telephone).toBeUndefined();
  // catering belongs to the Al Sole restaurant, which is linked from the footer
  expect(business?.parentOrganization).toMatchObject({ "@type": "Restaurant", name: "Al Sole", url: "https://alsole.de" });
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "alsole.de" })).toHaveAttribute("href", "https://alsole.de");
  // every page has a share/preview image from its own photos
  const ogUrl = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(ogUrl).toMatch(/\/og\/[A-Za-z]+\.jpg$/);
  const og = await request.get(new URL(ogUrl!).pathname);
  expect(og.headers()["content-type"]).toContain("image/jpeg");
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", ogUrl!);
});

test("unknown page returns a helpful 404", async ({ page }) => {
  const res = await page.goto("/gibt-es-nicht");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Diese Seite gibt es nicht." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Angebot anfragen" }).first()).toBeVisible();
});

test("security headers are set", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-frame-options"]).toBe("SAMEORIGIN");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
  expect(res.headers()["x-powered-by"]).toBeUndefined();
});

test("postcode checker answers for in- and out-of-area codes", async ({ page }) => {
  await page.goto("/liefergebiet");
  const input = page.getByLabel("Postleitzahl des Veranstaltungsorts");
  await page.getByRole("button", { name: "Prüfen" }).click();
  await expect(page.getByText("Bitte geben Sie eine fünfstellige Postleitzahl ein.")).toBeVisible();
  await input.fill("22880");
  await page.getByRole("button", { name: "Prüfen" }).click();
  await expect(page.getByText(/22880 gehört zu unserem Liefergebiet \(Wedel\)/)).toBeVisible();
  // all of Hamburg is covered through postcode ranges
  for (const plz of ["20095", "21029", "21109", "22305"]) {
    await input.fill(plz);
    await page.getByRole("button", { name: "Prüfen" }).click();
    await expect(page.getByText(new RegExp(`${plz} gehört zu unserem Liefergebiet \\(Hamburg`))).toBeVisible();
  }
  await input.fill("80331");
  await page.getByRole("button", { name: "Prüfen" }).click();
  await expect(page.getByText("80331 liegt außerhalb unseres Standard-Liefergebiets.")).toBeVisible();
  await page.getByRole("link", { name: "Anfrage stellen →" }).click();
  await expect(page).toHaveURL(/\/anfrage\?plz=80331/);
  await expect(page.getByText("Schritt 1 von 7")).toBeVisible();
});

test("service pages: unknown slugs 404, town pages link out and prefill the configurator", async ({ page }) => {
  expect((await page.goto("/fingerfood-catering/muenchen"))?.status()).toBe(404);
  expect((await page.goto("/sushi-catering"))?.status()).toBe(404);
  await page.goto("/fingerfood-catering/blankenese");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fingerfood-Catering in Blankenese");
  await expect(page.getByRole("link", { name: "Buffet-Catering Blankenese" })).toHaveAttribute("href", "/buffet-catering/blankenese");
  await expect(page.getByRole("link", { name: /Fingerfood-Catering Rissen/ })).toBeVisible();
  await page.getByRole("link", { name: "Angebot für Blankenese anfragen" }).click();
  await expect(page).toHaveURL(/art=fingerfood&plz=22587/);
  await page.locator("label").filter({ hasText: /^Geburtstag & Jubiläum/ }).click();
  await expect(page.getByRole("checkbox", { name: /^Fingerfood/ })).toBeChecked();
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.getByLabel(/^Datum/).fill(new Date(Date.now() + 50 * 86400_000).toISOString().slice(0, 10));
  await page.getByLabel(/Anzahl Gäste/).fill("40");
  await page.getByRole("button", { name: "Weiter" }).click();
  // the town's postcode is already filled in
  await expect(page.getByRole("radio", { name: /^Bei mir/ })).toBeChecked();
  await expect(page.getByLabel(/^Postleitzahl/)).toHaveValue("22587");
});

test("header dropdowns open and lead to service pages", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "desktop navigation");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Hauptnavigation" });
  await nav.getByRole("button", { name: "Kulinarik" }).click();
  await expect(nav.getByRole("button", { name: "Kulinarik" })).toHaveAttribute("aria-expanded", "true");
  await nav.getByRole("link", { name: "Grill & BBQ" }).click();
  await expect(page).toHaveURL(/\/grill-catering$/);
  await page.keyboard.press("Escape");
  await nav.getByRole("button", { name: "Catering" }).click();
  await nav.getByRole("link", { name: "Weihnachtsfeier" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Weihnachtsfeier");
});

test("seminar page leads to the configurator with Al Sole as venue", async ({ page }) => {
  await page.goto("/seminare-wedel");
  await page.getByRole("link", { name: "Seminar anfragen" }).first().click();
  await expect(page).toHaveURL(/anlass=tagung&ort=al-sole/);
  await expect(page.getByText("Schritt 2 von 7")).toBeVisible();
  await page.locator("label").filter({ hasText: /^Business-Lunch/ }).click();
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.getByLabel(/^Datum/).fill(new Date(Date.now() + 50 * 86400_000).toISOString().slice(0, 10));
  await page.getByLabel(/Anzahl Gäste/).fill("15");
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByRole("radio", { name: /^Im Al Sole/ })).toBeChecked();
});

test("occasion town pages: hochzeitscatering in Blankenese links services and prefills the configurator", async ({ page }) => {
  await page.goto("/hochzeitscatering");
  await page.getByRole("link", { name: "Hochzeitscatering Blankenese" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hochzeitscatering in Blankenese");
  await expect(page.getByRole("link", { name: "Buffet-Catering Blankenese" }).first()).toHaveAttribute("href", "/buffet-catering/blankenese");
  await expect(page.getByRole("link", { name: "Geburtstags-Catering Blankenese" })).toBeVisible();
  await page.getByRole("link", { name: "Angebot für Blankenese anfragen" }).first().click();
  await expect(page).toHaveURL(/anlass=hochzeit&plz=22587/);
  expect((await page.goto("/hochzeitscatering/muenchen"))?.status()).toBe(404);
});

test("titles stay short and combination pages are noindex", async ({ page }) => {
  for (const path of ["/", "/fingerfood-catering", "/liefergebiet/blankenese", "/seminare-wedel", "/catering-hamburg", "/fingerfood-catering/blankenese", "/hochzeitscatering/rissen"]) {
    await page.goto(path);
    const title = await page.title();
    expect(title.length, `${path}: ${title}`).toBeLessThanOrEqual(62);
    expect(title.match(/Al Sole/g)?.length ?? 0, `${path}: ${title}`).toBe(1);
  }
  for (const path of ["/fingerfood-catering/blankenese", "/hochzeitscatering/rissen"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /(^|, )follow/);
  }
  await page.goto("/liefergebiet/blankenese");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test("price page: FAQ markup, calculator hands menu and guests to the configurator", async ({ page }) => {
  await page.goto("/catering-kosten");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Was kostet Catering pro Person?");
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((s) => s.includes('"FAQPage"') && s.includes("Sind die Preise inklusive Mehrwertsteuer?"))).toBe(true);
  await expect(page.locator('footer a[href="/catering-kosten"]')).toHaveCount(1);
  const calc = page.locator("#rechner");
  if (await calc.count()) {
    const first = calc.locator('input[type="radio"]').first();
    await first.check();
    await calc.getByLabel("2. Anzahl Gäste").fill("30");
    const href = await calc.getByRole("link", { name: "Genaues Angebot anfragen" }).getAttribute("href");
    expect(href).toMatch(/^\/anfrage\?menue=[a-z0-9-]+&gaeste=30$/);
    await expect(calc.getByText(/Speisen für 30 Gäste/)).toBeVisible();
  }
});

test("configurator takes the guest count from the link", async ({ page }) => {
  await page.goto("/anfrage?anlass=tagung&ort=al-sole&gaeste=15");
  await page.locator("label").filter({ hasText: /^Business-Lunch/ }).click();
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByLabel(/Anzahl Gäste/)).toHaveValue("15");
});

test("AI search: llms.txt, IndexNow key and 'Auf einen Blick' facts", async ({ page, request }) => {
  const llms = await request.get("/llms.txt");
  expect(llms.status()).toBe(200);
  expect(llms.headers()["content-type"]).toContain("text/plain");
  const text = await llms.text();
  expect(text).toMatch(/^# .*Catering/);
  expect(text).toContain("/catering-kosten");
  expect(text).toContain("## Orte");

  const key = await request.get("/2caab98c9610bbf550910fcce827b5b5.txt");
  expect(key.status()).toBe(200);
  expect((await key.text()).trim()).toBe("2caab98c9610bbf550910fcce827b5b5");

  for (const path of ["/fingerfood-catering", "/hochzeitscatering"]) {
    await page.goto(path);
    const box = page.getByRole("region", { name: "Auf einen Blick" });
    await expect(box).toBeVisible();
    await expect(box.getByText("Liefergebiet")).toBeVisible();
    await expect(box).toContainText("Wedel");
  }
});

test("'Auf einen Blick' box is not covered by the fact strip on phones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fingerfood-catering");
  const box = await page.getByRole("region", { name: "Auf einen Blick" }).boundingBox();
  const strip = await page.getByText("Unverbindlich & schriftlich vorab").first().boundingBox();
  expect(box && strip).toBeTruthy();
  // the strip sits above the box and ends before it starts
  expect(strip!.y + strip!.height).toBeLessThanOrEqual(box!.y);
});

test("menu brochures: links download real PDFs", async ({ page, request }) => {
  await page.goto("/menues");
  const links = page.getByRole("link", { name: /Broschüre herunterladen/ });
  const count = await links.count();
  test.skip(count === 0, "no menu matches a rendered brochure in this database");
  for (let i = 0; i < count; i++) {
    const href = await links.nth(i).getAttribute("href");
    expect(href).toMatch(/^\/broschueren\/al-sole-[a-z0-9-]+\.pdf$/);
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
    expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
  }
});
