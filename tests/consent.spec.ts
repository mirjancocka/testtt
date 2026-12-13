import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Runs only when the site is built with NEXT_PUBLIC_GTM_ID.
test.use({ storageState: { cookies: [], origins: [] } });

test("cookie banner: nothing from Google before consent, GTM after accept, can be withdrawn", async ({ page }) => {
  test.skip(!process.env.NEXT_PUBLIC_GTM_ID, "Google Tag Manager not configured");
  const google: string[] = [];
  page.on("request", (r) => {
    if (/googletagmanager|google-analytics|doubleclick/.test(r.url())) google.push(r.url());
  });
  // block the real GTM so tests do not depend on the network
  await page.route(/googletagmanager\.com/, (route) => route.fulfill({ status: 200, contentType: "application/javascript", body: "" }));

  await page.goto("/");
  const banner = page.getByRole("dialog", { name: "Cookies & Statistik" });
  await expect(banner).toBeVisible();
  // reject and accept are equally prominent
  await expect(banner.getByRole("button", { name: "Ablehnen" })).toHaveClass(/btn-secondary/);
  await expect(banner.getByRole("button", { name: "Akzeptieren" })).toHaveClass(/btn-secondary/);
  await page.waitForTimeout(500);
  expect(google).toEqual([]);
  const axe = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(axe.violations).toEqual([]);

  await banner.getByRole("button", { name: "Ablehnen" }).click();
  await expect(banner).toBeHidden();
  await page.reload();
  await expect(banner).toBeHidden();
  expect(google).toEqual([]);

  // change of mind via the footer
  await page.getByRole("contentinfo").getByRole("button", { name: "Cookie-Einstellungen" }).click();
  await banner.getByRole("button", { name: "Akzeptieren" }).click();
  await expect.poll(() => google.some((u) => u.includes(`gtm.js?id=${process.env.NEXT_PUBLIC_GTM_ID}`))).toBe(true);
  await page.reload();
  await expect(banner).toBeHidden();
  expect(await page.evaluate(() => Boolean(document.getElementById("gtm-script")))).toBe(true);

  // withdrawal reloads without GTM
  await page.getByRole("contentinfo").getByRole("button", { name: "Cookie-Einstellungen" }).click();
  await banner.getByRole("button", { name: "Ablehnen" }).click();
  await page.waitForLoadState("load");
  await expect.poll(() => page.evaluate(() => Boolean(document.getElementById("gtm-script")))).toBe(false);

  await page.goto("/datenschutz");
  await expect(page.getByText(/Google Tag Manager und Google-Dienste \(nur mit Einwilligung\)/)).toBeVisible();
});
