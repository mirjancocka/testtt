import { expect, test } from "@playwright/test";

test("mobile menu opens, traps nothing, closes with Escape", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menü öffnen" });
  await toggle.click();
  const menu = page.getByRole("navigation", { name: "Mobile Navigation" });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Menü öffnen" })).toBeFocused();
  await page.getByRole("button", { name: "Menü öffnen" }).click();
  await menu.getByRole("link", { name: "Hochzeitscatering" }).click();
  await expect(page).toHaveURL(/hochzeitscatering/);
  await expect(menu).toBeHidden();
});

test("no horizontal overflow on key pages", async ({ page }) => {
  for (const path of ["/", "/anfrage", "/liefergebiet", "/menues", "/kontakt", "/hochzeitscatering"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("sticky mobile call to action is present and hidden on the form", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("div.fixed").getByRole("link", { name: "Angebot anfragen" })).toBeVisible();
  await page.goto("/anfrage");
  await expect(page.locator("div.fixed").getByRole("link", { name: "Angebot anfragen" })).toHaveCount(0);
});
