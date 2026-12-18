import { expect, test, type Page } from "@playwright/test";

// The blueprint's whole funnel, as a brand-new visitor. Never pays.
const IGNORE = [/whop/i, /nsureapi/i, /braintree/i, /paypal/i, /apple/i, /ERR_TUNNEL/i, /Failed to load resource/i, /t\.whop\.tw/i, /kwop\.io\/flow/i];

function watch(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !IGNORE.some((r) => r.test(m.text()))) errors.push(m.text());
  });
  return errors;
}

test("new visitor: landing → solve → locked → sign-up → paywall → checkout → app → account", async ({ page }, info) => {
  const errors = watch(page);
  const shot = async (n: string) => (await page.waitForTimeout(900), page.screenshot({ path: `shots/e2e-${info.project.name}-${n}.png` }));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("homework");
  await expect(page.getByText(/pricing/i)).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText("/ month");

  // first action, right in the hero
  await page.getByTestId("example-algebra").click();
  await expect(page.getByTestId("solving")).toBeVisible();
  await expect(page.getByTestId("solution")).toBeVisible({ timeout: 90_000 });
  await expect(page.getByTestId("locked-steps")).toBeVisible();
  await expect(page.getByTestId("answer")).toContainText("Locked");
  await expect(page.getByTestId("step")).toHaveCount(1);

  // sign-up, in one sheet
  await page.getByTestId("unlock").click();
  await expect(page.getByTestId("signup-sheet")).toBeVisible();
  const email = `e2e+${Date.now()}${Math.floor(Math.random() * 1e4)}@snapsolve-test.dev`;
  await page.getByTestId("email").fill(email);
  await page.getByTestId("password").fill("Snapsolve-e2e-2026");
  await page.getByTestId("auth-submit").click();

  // 2 questions that make it theirs, then the paywall at the peak
  await expect(page.getByTestId("quiz")).toBeVisible({ timeout: 30_000 });
  await page.getByTestId("opt-college").click();
  await page.getByTestId("opt-test").click({ timeout: 10_000 });
  await expect(page.getByTestId("paywall")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("personal-line")).toContainText("test");
  await expect(page.getByTestId("plan-pro").first()).toContainText("/ day");
  await shot("paywall");

  // checkout inside the page (never pay)
  await page.getByTestId("paywall-continue").first().click();
  await expect(page.getByTestId("checkout")).toBeVisible();
  await expect(page.locator("#whop-checkout iframe").first()).toBeAttached({ timeout: 20_000 });
  await page.getByTestId("checkout-sheet").getByTestId("sheet-close").click();
  await expect(page.getByTestId("paywall")).toBeVisible();
  await page.getByTestId("paywall-sheet").getByTestId("sheet-close").click();
  await expect(page.getByTestId("solution").filter({ visible: true })).toBeVisible();

  // the app: the locked solution waits for them
  await page.goto("/solve");
  // While a page streams in, React briefly keeps a hidden copy of it: only the visible one counts.
  await expect(page.getByTestId("solution").filter({ visible: true })).toBeVisible();
  await shot("solve");
  for (const p of ["/history", "/practice", "/subjects"]) {
    await page.goto(p);
    await expect(page.locator("h1").filter({ visible: true })).toBeVisible();
    await shot(p.slice(1));
  }
  await page.goto("/history");
  await expect(page.locator("a[href^='/s/']").first()).toBeVisible();

  await page.goto("/account");
  await expect(page.getByTestId("account-email")).toHaveText(email);
  await expect(page.getByTestId("account-plan")).toHaveText("Free");
  await shot("account");

  // a returning user lands in the app, never on the landing page
  await page.goto("/");
  await expect(page).toHaveURL(/\/solve/);

  expect(errors, errors.join("\n")).toEqual([]);
});

test("public pages render without errors", async ({ page }) => {
  const errors = watch(page);
  for (const p of ["/login", "/signup", "/terms", "/privacy", "/nope-404"]) {
    await page.goto(p);
    await expect(page.locator("body")).toBeVisible();
  }
  // SEO subject pages: real worked examples in the HTML, FAQ answers readable
  for (const p of ["/chemistry", "/physics"]) {
    await page.goto(p);
    await expect(page.locator("h1")).toContainText("solver");
    await expect(page.getByTestId("worked-example")).toHaveCount(3);
    await expect(page.getByTestId("dropzone")).toBeVisible();
  }
  await page.goto("/login");
  await page.getByTestId("email").fill("nobody@snapsolve-test.dev");
  await page.getByTestId("password").fill("wrong-password-1");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByText(/don't match/)).toBeVisible({ timeout: 15_000 });
  expect(errors, errors.join("\n")).toEqual([]);
});
