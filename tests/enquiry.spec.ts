import { expect, test } from "@playwright/test";
import { testDb } from "./db";

function futureDate(days: number) {
  return new Date(Date.now() + days * 86400_000).toISOString().slice(0, 10);
}

const tile = (page: import("@playwright/test").Page, name: RegExp) => page.locator("label").filter({ hasText: name });

test("quote funnel: validation per step, auto-advance, submission, stored in database", async ({ page }) => {
  await page.goto("/anfrage");
  await expect(page.getByText("Schritt 1 von 7")).toBeVisible();
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText("Bitte wählen Sie einen Anlass.")).toBeVisible();
  // picking a tile with the mouse moves on by itself
  await tile(page, /^Hochzeit$/).click();
  await expect(page.getByRole("heading", { name: "Was darf es sein?" })).toBeFocused();
  await expect(page.getByText("Schritt 2 von 7")).toBeVisible();

  // step 2 – several formats
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText("Bitte wählen Sie mindestens eine Option.")).toBeVisible();
  await tile(page, /^Buffet/).click();
  await tile(page, /^Dessert/).click();
  await expect(page.getByRole("checkbox", { name: /^Buffet/ })).toBeChecked();
  await page.getByRole("button", { name: "Weiter" }).click();

  // step 3 – date & guests
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText("Bitte wählen Sie ein Datum.")).toBeVisible();
  await page.getByLabel(/^Datum/).fill(futureDate(60));
  await page.getByRole("button", { name: "80", exact: true }).click();
  await expect(page.getByLabel(/Anzahl Gäste/)).toHaveValue("80");
  await page.getByRole("button", { name: "5 Gäste mehr" }).click();
  await expect(page.getByLabel(/Anzahl Gäste/)).toHaveValue("85");
  await page.getByRole("button", { name: "5 Gäste weniger" }).click();
  await page.getByRole("button", { name: "Weiter" }).click();

  // step 4 – own place needs a postcode, so it does not auto-advance
  await tile(page, /^Bei mir/).click();
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText("Bitte eine fünfstellige Postleitzahl.")).toBeVisible();
  await page.getByLabel(/^Postleitzahl/).fill("22587");
  await expect(page.getByText("✓ Im Liefergebiet: Blankenese & Osdorf")).toBeVisible();
  await page.getByRole("button", { name: "Weiter" }).click();

  // step 5 – service
  await tile(page, /^Mit Servicepersonal/).click();
  await expect(page.getByText("Schritt 6 von 7")).toBeVisible();
  // step 6 – budget can be skipped
  await expect(page.getByRole("button", { name: "Überspringen" })).toBeVisible();
  await page.getByRole("button", { name: "Überspringen" }).click();

  // step 7 – contact
  await expect(page.getByTestId("funnel-summary")).toContainText("80 Gäste");
  await expect(page.getByTestId("funnel-summary")).toContainText("PLZ 22587");
  await page.getByRole("button", { name: "Kostenloses Angebot anfordern" }).click();
  await expect(page.getByText("Bitte geben Sie Ihren Namen an.")).toBeVisible();
  await expect(page.getByText("Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu.")).toBeVisible();
  await page.getByLabel(/^Ihr Name/).fill("Erika Testfrau");
  await page.getByLabel(/^E-Mail/).fill("erika@example.test");
  await page.getByLabel(/^Telefon/).fill("040 1234567");
  await page.getByLabel(/Wünsche, Allergien/).fill("10 vegetarisch, Trauung um 14 Uhr.");
  await page.getByRole("checkbox", { name: /Ich bin einverstanden/ }).check();

  // back and forth keeps values
  await page.getByRole("button", { name: "Zurück" }).click();
  await page.getByRole("button", { name: "Zurück" }).click();
  await page.getByRole("button", { name: "Zurück" }).click();
  await page.getByRole("button", { name: "Zurück" }).click();
  await expect(page.getByLabel(/Anzahl Gäste/)).toHaveValue("80");
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: /^(Weiter|Überspringen)$/ }).click();
  await expect(page.getByLabel(/^Ihr Name/)).toHaveValue("Erika Testfrau");

  await page.getByRole("button", { name: "Kostenloses Angebot anfordern" }).click();
  await expect(page.getByRole("heading", { name: "Vielen Dank, Erika!" })).toBeVisible();
  const reference = (await page.getByTestId("reference").textContent())!;
  expect(reference).toMatch(/^AS-\d{4}-[A-Z2-9]{5}$/);

  const sql = testDb();
  const [row] = await sql`select * from enquiries where reference = ${reference}`;
  await sql.end();
  expect(row.status).toBe("new");
  expect(row.occasion).toBe("hochzeit");
  expect(row.guests).toBe(80);
  expect(row.postal_code).toBe("22587");
  expect(row.in_delivery_area).toBe(true);
  expect(row.service_level).toBe("service");
  expect(row.formats).toEqual(["buffet", "dessert"]);
  expect(row.details).toMatchObject({ eventType: "privat", venue: "eigene" });
});

test("quote funnel: preset occasion, event at the restaurant, company name, keyboard use", async ({ page }) => {
  await page.goto("/anfrage?anlass=firmenfeier&art=fingerfood");
  // preset occasion starts at step 2 with the format ticked
  await expect(page.getByText("Schritt 2 von 7")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /^Fingerfood/ })).toBeChecked();
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.getByLabel(/^Datum/).fill(futureDate(40));
  await page.getByLabel(/Anzahl Gäste/).fill("30");
  await page.getByRole("button", { name: "Weiter" }).click();
  // keyboard selection does not jump ahead
  await page.getByRole("radio", { name: /^Im Al Sole/ }).focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("radio", { name: /^Im Al Sole/ })).toBeChecked();
  await expect(page.getByLabel(/^Postleitzahl/)).toHaveCount(0);
  await expect(page.getByText("Schritt 4 von 7")).toBeVisible();
  await page.getByRole("button", { name: "Weiter" }).click();
  await tile(page, /^Nur Lieferung/).click();
  await expect(page.getByText("Schritt 6 von 7")).toBeVisible();
  await tile(page, /^Weiß ich noch nicht/).click();
  await page.getByLabel(/^Ihr Name/).fill("Firmen Test");
  await page.getByLabel(/^E-Mail/).fill("firma@example.test");
  await page.getByRole("checkbox", { name: /Ich bin einverstanden/ }).check();
  await page.getByRole("button", { name: "Kostenloses Angebot anfordern" }).click();
  // business events need a company name
  await expect(page.getByText(/Firmennamen/)).toBeVisible();
  await page.getByLabel(/^Firma/).fill("Testfirma GmbH");
  await page.getByRole("button", { name: "Kostenloses Angebot anfordern" }).click();
  await expect(page.getByRole("heading", { name: "Vielen Dank, Firmen!" })).toBeVisible();
});

test("quote funnel: advice option instead of a format", async ({ page }) => {
  await page.goto("/anfrage?anlass=geburtstag");
  await tile(page, /^Buffet/).click();
  await tile(page, /^Beraten Sie mich/).click();
  await expect(page.getByRole("checkbox", { name: /^Buffet/ })).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: /^Beraten Sie mich/ })).toBeChecked();
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByRole("heading", { name: /Wann und für wie viele/ })).toBeVisible();
});

test("contact form submits and validates", async ({ page }) => {
  await page.goto("/kontakt");
  await page.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(page.getByText("Bitte schreiben Sie uns ein paar Worte.")).toBeVisible();
  await page.getByLabel(/^Name/).fill("Max Kontakt");
  await page.getByLabel(/^E-Mail/).fill("keine-mail");
  await page.getByRole("textbox", { name: "Nachricht" }).fill("Haben Sie am 3. Oktober noch Kapazität?");
  await page.getByRole("checkbox", { name: /Ich bin einverstanden/ }).check();
  await page.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(page.getByText("Bitte prüfen Sie Ihre E-Mail-Adresse.")).toBeVisible();
  await page.getByLabel(/^E-Mail/).fill("max@example.test");
  await page.waitForTimeout(2600); // honour the anti-bot timing window
  await page.getByRole("button", { name: "Nachricht senden" }).click();
  await expect(page.getByRole("heading", { name: "Danke für Ihre Nachricht!" })).toBeVisible();
});

test.describe("enquiry API hardening", () => {
  const valid = () => ({
    occasion: "firmenfeier",
    eventDate: futureDate(30),
    guests: 25,
    postalCode: "22880",
    serviceLevel: "lieferung",
    name: "API Test",
    email: "api@example.test",
    consent: true,
    startedAt: Date.now() - 60_000,
  });

  test("rejects cross-origin posts", async ({ request }) => {
    const res = await request.post("/api/enquiries", { data: valid(), headers: { Origin: "https://evil.example" } });
    expect(res.status()).toBe(403);
  });

  test("returns field errors for invalid data", async ({ request, baseURL }) => {
    const res = await request.post("/api/enquiries", { data: { ...valid(), email: "x", guests: 0 }, headers: { Origin: baseURL! } });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.fieldErrors.email).toBeTruthy();
    expect(body.fieldErrors.guests).toBeTruthy();
  });

  test("rejects past dates", async ({ request, baseURL }) => {
    const res = await request.post("/api/enquiries", { data: { ...valid(), eventDate: "2020-01-01" }, headers: { Origin: baseURL! } });
    expect(res.status()).toBe(422);
    expect((await res.json()).fieldErrors.eventDate).toContain("Vergangenheit");
  });

  test("honeypot submissions are accepted silently but not stored", async ({ request, baseURL }) => {
    const res = await request.post("/api/enquiries", { data: { ...valid(), name: "Bot Honey", website: "http://spam" }, headers: { Origin: baseURL! } });
    // honeypot fails validation (must be empty) → 422 without storing; either way nothing is saved
    expect([201, 422]).toContain(res.status());
    const sql = testDb();
    const rows = await sql`select 1 from enquiries where name = 'Bot Honey'`;
    await sql.end();
    expect(rows.length).toBe(0);
  });

  test("rate limits repeated submissions", async ({ request, baseURL }) => {
    const sql = testDb();
    await sql`delete from rate_limits`;
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const res = await request.post("/api/enquiries", { data: { ...valid(), name: `Rate ${i}` }, headers: { Origin: baseURL!, "X-Forwarded-For": "203.0.113.9" } });
      statuses.push(res.status());
    }
    await sql`delete from rate_limits`;
    await sql.end();
    expect(statuses.slice(0, 5)).toEqual([201, 201, 201, 201, 201]);
    expect(statuses[5]).toBe(429);
  });
});
