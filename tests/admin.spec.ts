import { expect, test, type Page } from "@playwright/test";
import { testDb } from "./db";
import { OWNER, STAFF } from "./global-setup";

async function login(page: Page, who: { email: string; password: string }) {
  await page.goto("/admin/login");
  await page.getByLabel("E-Mail").fill(who.email);
  await page.getByLabel("Passwort").fill(who.password);
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

async function seedEnquiry() {
  const sql = testDb();
  const ref = `AS-2099-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const [row] = await sql`insert into enquiries (reference, kind, occasion, event_date, guests, postal_code, city, in_delivery_area, service_level, name, email, consent_at)
    values (${ref}, 'quote', 'geburtstag', current_date + 20, 40, '22880', 'Wedel', true, 'aufbau', 'Admin Seed', 'seed@example.test', now()) returning id`;
  await sql`insert into enquiry_events (enquiry_id, type, detail) values (${row.id}, 'created', 'Seed')`;
  await sql.end();
  return { id: row.id as string, ref };
}

test("admin pages require a session", async ({ page, request }) => {
  await page.goto("/admin/anfragen");
  await expect(page).toHaveURL(/\/admin\/login$/);
  const csv = await request.get("/admin/anfragen/export", { maxRedirects: 0 });
  expect([302, 307, 401]).toContain(csv.status());
  // a forged cookie is not enough
  await page.context().addCookies([{ name: "alsole_admin", value: "forged", url: "http://localhost:3000" }]);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("wrong password is rejected", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("E-Mail").fill(OWNER.email);
  await page.getByLabel("Passwort").fill("falschfalsch123");
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page.getByText("E-Mail oder Passwort ist falsch.")).toBeVisible();
});

test("owner manages an enquiry end to end", async ({ page }) => {
  const { id, ref } = await seedEnquiry();
  await login(page, OWNER);
  await expect(page.getByText("Vor dem Start bitte ergänzen")).toBeVisible();
  await page.getByRole("link", { name: "Anfragen", exact: true }).click();
  await page.getByLabel("Suche").fill(ref);
  await page.getByRole("button", { name: "Filtern" }).click();
  await page.getByRole("link", { name: "Admin Seed" }).click();
  await expect(page).toHaveURL(new RegExp(`/admin/anfragen/${id}`));
  await page.getByLabel("Status").selectOption("quoted");
  await page.getByLabel(/Angebotssumme/).fill("abc");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("Ungültiger Betrag")).toBeVisible();
  await page.getByLabel(/Angebotssumme/).fill("2.450,50");
  await page.getByLabel("Interne Notizen").fill("Rückruf Donnerstag");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("Gespeichert.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Neu → Angebot gesendet")).toBeVisible();
  await expect(page.getByLabel(/Angebotssumme/)).toHaveValue("2450,50");

  const csv = await page.request.get("/admin/anfragen/export");
  expect(csv.status()).toBe(200);
  expect(await csv.text()).toContain(ref);

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Endgültig löschen" }).click();
  await expect(page.getByText("Die Anfrage wurde gelöscht.")).toBeVisible();
});

test("owner settings update the public site", async ({ page }) => {
  await login(page, OWNER);
  await page.goto("/admin/einstellungen");
  const phone = page.getByLabel("Telefon", { exact: true });
  const mail = page.getByLabel("Öffentliche E-Mail");
  const areas = page.getByLabel(/Liefergebiet \(eine Zeile/);
  const original = { phone: await phone.inputValue(), mail: await mail.inputValue(), areas: await areas.inputValue() };
  await phone.fill("04103 000000");
  await page.getByLabel("Öffentliche E-Mail").fill("kontakt@example.test");
  await page.getByLabel(/Liefergebiet \(eine Zeile/).fill("Wedel: 22880\nTestgebiet: 1234");
  await page.getByRole("button", { name: "Einstellungen speichern" }).click();
  await expect(page.getByText(/Format je Zeile/)).toBeVisible();
  await page.getByLabel(/Liefergebiet \(eine Zeile/).fill("Wedel: 22880\nTestgebiet: 12345");
  await page.getByRole("button", { name: "Einstellungen speichern" }).click();
  await expect(page.getByText("Einstellungen gespeichert.")).toBeVisible();
  await page.goto("/kontakt");
  await expect(page.getByRole("link", { name: "04103 000000" }).first()).toBeVisible();
  await page.goto("/liefergebiet");
  await expect(page.getByText("Testgebiet")).toBeVisible();
  // restore through the UI so the site cache is revalidated too
  await page.goto("/admin/einstellungen");
  await phone.fill(original.phone);
  await mail.fill(original.mail);
  await areas.fill(original.areas);
  await page.getByRole("button", { name: "Einstellungen speichern" }).click();
  await expect(page.getByText("Einstellungen gespeichert.")).toBeVisible();
});

test("menus: publish a package and see it on the site", async ({ page }) => {
  await login(page, STAFF);
  await page.goto("/admin/menues/neu");
  await page.getByLabel("Name").fill("E2E Testbuffet");
  await page.getByLabel(/Kurzbezeichnung/).fill("E2E Ungültig");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("Nur Kleinbuchstaben, Ziffern und Bindestriche")).toBeVisible();
  await page.getByLabel(/Kurzbezeichnung/).fill("e2e-testbuffet");
  await page.getByLabel("Speisen (eine pro Zeile)").fill("Vorspeisen:\nCaponata\nFocaccia\nHauptgang:\nLachs\noder\nRavioli");
  await page.getByLabel(/Preis ab/).fill("29,90");
  await page.getByRole("checkbox", { name: "vegan möglich" }).check();
  await page.getByRole("checkbox", { name: /Auf der Website veröffentlichen/ }).check();
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("Menü gespeichert.")).toBeVisible();

  await page.goto("/menues");
  const card = page.locator("article", { hasText: "E2E Testbuffet" });
  await expect(card).toBeVisible();
  await expect(card.getByText("29,90 €")).toBeVisible();
  // section titles become headings, "oder" becomes a divider instead of a bullet
  await expect(card.getByRole("heading", { name: "Vorspeisen" })).toBeVisible();
  await expect(card.getByRole("region", { name: "Hauptgang" }).getByRole("listitem")).toHaveText(["Lachs", "oder", "Ravioli"]);
  await card.getByRole("link", { name: /Anfragen/ }).click();
  await expect(page).toHaveURL(/menue=e2e-testbuffet/);

  // delete through the admin so the public cache is revalidated
  await page.goto("/admin/menues");
  await page.getByRole("link", { name: "E2E Testbuffet" }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Menü löschen" }).click();
  await expect(page.getByText("Menü gelöscht.")).toBeVisible();
  await page.goto("/menues");
  await expect(page.getByText("E2E Testbuffet")).toHaveCount(0);
});

test("staff cannot reach owner-only areas", async ({ page }) => {
  await login(page, STAFF);
  await expect(page.getByRole("link", { name: "Einstellungen" })).toHaveCount(0);
  await page.goto("/admin/einstellungen");
  await expect(page).toHaveURL(/fehler=berechtigung/);
  await expect(page.getByText("Für diesen Bereich fehlt Ihnen die Berechtigung.")).toBeVisible();
  await page.goto("/admin/benutzer");
  await expect(page).toHaveURL(/fehler=berechtigung/);
});

test("logout ends the session", async ({ page }) => {
  await login(page, STAFF);
  await page.getByRole("button", { name: "Abmelden" }).first().click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("payment pages: unknown token 404, open payment shows amount", async ({ page }) => {
  expect((await page.goto("/zahlung/doesnotexistdoesnotexist"))?.status()).toBe(404);
  const { id } = await seedEnquiry();
  const sql = testDb();
  const token = "e2eTokenAbcdefghijklmnop";
  await sql`insert into payments (enquiry_id, token, description, amount_cents) values (${id}, ${token}, 'Anzahlung Test', 50000)`;
  await page.goto(`/zahlung/${token}`);
  await expect(page.getByRole("heading", { name: "Anzahlung Test" })).toBeVisible();
  await expect(page.getByText("500,00 €")).toBeVisible();
  await expect(page.getByTestId("payment-status")).toHaveText("Offen");
  await sql`update payments set status = 'paid', paid_at = now() where token = ${token}`;
  await page.reload();
  await expect(page.getByTestId("payment-status")).toHaveText("Bezahlt");
  await sql`delete from enquiries where id = ${id}`;
  await sql.end();
});

test("stripe webhook rejects unsigned calls", async ({ request }) => {
  const res = await request.post("/api/stripe/webhook", { data: { type: "checkout.session.completed" } });
  expect([400, 503]).toContain(res.status());
});
