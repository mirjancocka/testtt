import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of ["/", "/anfrage", "/hochzeitscatering", "/liefergebiet", "/kontakt", "/menues", "/faq", "/admin/login", "/fingerfood-catering", "/buffet-catering/blankenese", "/liefergebiet/wedel", "/eventlocation-wedel", "/seminare-wedel", "/catering-hamburg", "/hochzeitscatering/rissen"]) {
  test(`no WCAG 2.1 AA violations on ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
    expect(summary).toEqual([]);
  });
}
