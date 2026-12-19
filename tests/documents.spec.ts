import { expect, request as pwRequest, test, type Page } from "@playwright/test";
import { simpleParser, type ParsedMail } from "mailparser";
import { SMTPServer } from "smtp-server";
import { testDb } from "./db";
import { OWNER } from "./global-setup";

/*
 * Offer → send → customer accepts → invoice → send → cancel, against a local
 * SMTP sink so the real mail path (SMTP settings, PDF attachment) is exercised.
 */

const SMTP_PORT = 2526;
const inbox: ParsedMail[] = [];
let server: SMTPServer;

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  server = new SMTPServer({
    authOptional: true,
    disabledCommands: ["STARTTLS"],
    onData(stream, _session, cb) {
      simpleParser(stream).then((m) => {
        inbox.push(m);
        cb();
      }, cb);
    },
  });
  await new Promise<void>((r) => server.listen(SMTP_PORT, "127.0.0.1", r));
});

test.afterAll(async () => {
  const sql = testDb();
  await sql`delete from settings where key in ('mail', 'billing', 'mailTemplates', 'reminders')`;
  await sql`delete from documents where customer_email like '%@example.test'`;
  await sql.end();
  await new Promise<void>((r) => server.close(() => r()));
});

async function login(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("E-Mail").fill(OWNER.email);
  await page.getByLabel("Passwort").fill(OWNER.password);
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

const TEAM = "team-notify@example.test";
let savedSite: unknown = undefined;
test.beforeAll(async () => {
  const sql = testDb();
  const [row] = await sql<{ value: unknown }[]>`select value from settings where key = 'site'`;
  savedSite = row?.value ?? null;
  await sql.end();
});
/** Points the team notification at the test inbox (direct DB write; restored in afterAll). */
async function setTeamAddress() {
  const sql = testDb();
  const [row] = await sql<{ value: Record<string, unknown> }[]>`select value from settings where key = 'site'`;
  const next = { ...(row?.value ?? {}), notificationEmail: TEAM };
  await sql`insert into settings (key, value, updated_at) values ('site', ${sql.json(next as never)}, now())
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
  await sql.end();
}
test.afterAll(async () => {
  if (savedSite === undefined) return;
  const sql = testDb();
  if (savedSite === null) await sql`delete from settings where key = 'site'`;
  else await sql`update settings set value = ${sql.json(savedSite as never)} where key = 'site'`;
  await sql.end();
});

async function waitForMail(to: string, subject: RegExp) {
  await expect.poll(() => inbox.find((m) => JSON.stringify(m.to).includes(to) && subject.test(m.subject ?? "")), { timeout: 15_000 }).toBeTruthy();
  return inbox.find((m) => JSON.stringify(m.to).includes(to) && subject.test(m.subject ?? ""))!;
}

test("SMTP settings: save, verify and send a test mail", async ({ page }) => {
  await login(page);
  await page.goto("/admin/einstellungen");
  const smtp = page.locator("#smtp");
  await smtp.getByLabel("SMTP-Versand einschalten").check();
  // the Gmail preset fills server, port and encryption and explains app passwords
  await smtp.getByLabel("E-Mail-Anbieter").selectOption("gmail");
  await expect(smtp.getByLabel("SMTP-Server")).toHaveValue("smtp.gmail.com");
  await expect(smtp.getByLabel("Port", { exact: true })).toHaveValue("465");
  await expect(smtp.getByLabel("Verschlüsselung")).toHaveValue("ssl");
  await expect(smtp.getByTestId("gmail-help")).toContainText("App-Passwort");
  await smtp.getByLabel("Gmail-Adresse (Benutzername)").fill("al.sole@gmail.com");
  await expect(smtp.getByLabel("Absender-E-Mail")).toHaveValue("al.sole@gmail.com");
  await smtp.getByLabel("E-Mail-Anbieter").selectOption("custom");
  await expect(smtp.getByTestId("gmail-help")).toHaveCount(0);
  await smtp.getByLabel("SMTP-Server").fill("127.0.0.1");
  await smtp.getByLabel("Port", { exact: true }).fill(String(SMTP_PORT));
  await smtp.getByLabel("Verschlüsselung").selectOption("none");
  await smtp.getByLabel("Benutzername").fill("");
  await smtp.getByLabel("Absender-E-Mail").fill("info@example.test");
  await smtp.getByRole("button", { name: "SMTP speichern & prüfen" }).click();
  await expect(smtp.getByText("Verbindung zum SMTP-Server erfolgreich geprüft")).toBeVisible();
  await smtp.getByLabel("Test-E-Mail senden an").fill("owner-test@example.test");
  await smtp.getByRole("button", { name: "Test-E-Mail senden" }).click();
  await expect(smtp.getByText(/Test-E-Mail an owner-test@example.test gesendet \(SMTP\)/)).toBeVisible();
  const testMail = await waitForMail("owner-test@example.test", /Test-E-Mail/);
  // every e-mail goes out branded, with a plain-text part
  expect(testMail.html).toContain("CATERING");
  expect(testMail.html).toContain("/email/header.jpg");
  expect(testMail.text).toContain("Test-E-Mail bestätigt");

  // editable confirmation e-mail
  const tpl = page.locator("#email-texte");
  await tpl.getByLabel("Überschrift").fill("Grazie, {vorname}!");
  await tpl.getByLabel("Text", { exact: true }).fill("wir haben Ihre Anfrage {nummer} erhalten und melden uns heute noch.");
  await tpl.getByLabel("Unterschrift").fill("Maria & das Al-Sole-Team");
  await tpl.getByRole("button", { name: "Texte speichern" }).click();
  await expect(tpl.getByText("E-Mail-Texte gespeichert.")).toBeVisible();
  const preview = await page.request.get("/admin/einstellungen/email-vorschau");
  const previewHtml = await preview.text();
  expect(previewHtml).toContain("Grazie, Erika!");
  expect(previewHtml).toContain("AS-2026-MUSTR erhalten und melden uns heute noch.");
  expect(previewHtml).toContain("Maria &amp; das Al-Sole-Team");
  await expect(tpl.frameLocator("iframe").getByText("Grazie, Erika!")).toBeVisible();
  await tpl.getByLabel("Vorschau senden an").fill("preview-test@example.test");
  await tpl.getByRole("button", { name: "Vorschau senden" }).click();
  await expect(tpl.getByText("Vorschau an preview-test@example.test gesendet.")).toBeVisible();
  const previewMail = await waitForMail("preview-test@example.test", /\[Vorschau\] Ihre Anfrage bei/);
  expect(previewMail.html).toContain("Ihre Angaben");
  expect(previewMail.text).toContain("Ihre Anfragenummer: AS-2026-MUSTR");
  page.once("dialog", (d) => d.accept());
  await tpl.getByRole("button", { name: "Standardtexte" }).click();
  await expect(tpl.getByText("Standardtexte wiederhergestellt.")).toBeVisible();
  await expect(tpl.getByLabel("Überschrift")).toHaveValue("Vielen Dank für Ihre Anfrage!");

  const billing = page.locator("#rechnungsdaten");
  await billing.getByLabel("Steuernummer").fill("18/123/45678");
  await billing.getByLabel("IBAN").fill("DE02 1203 0000 0000 2020 51");
  await billing.getByRole("button", { name: "Rechnungsdaten speichern" }).click();
  await expect(billing.getByText("Rechnungsdaten gespeichert.")).toBeVisible();
});

test("offer: create, finalize, send, accept online, invoice and cancel", async ({ page }) => {
  await login(page);
  // the seller address is required on documents
  await page.goto("/admin/einstellungen");
  const street = page.getByLabel("Straße und Hausnummer");
  const plz = page.getByLabel("PLZ", { exact: true });
  const original = { street: await street.inputValue(), plz: await plz.inputValue() };
  const needsAddress = !original.street || !original.plz;
  if (needsAddress) {
    await street.fill(original.street || "Teststraße 1");
    await plz.fill(original.plz || "22880");
    await page.getByRole("button", { name: "Einstellungen speichern" }).click();
    await expect(page.getByText("Einstellungen gespeichert.")).toBeVisible();
  }
  try {

    await page.goto("/admin/dokumente/neu?art=angebot");
    await page.getByLabel("Name *").fill("Erika Kundin");
    await page.getByLabel("E-Mail").fill("kundin@example.test");
    await page.getByLabel("Betreff").fill("Catering Geburtstag");
    // prices are entered as net by default; VAT is added on top
    await expect(page.getByLabel("Preise eingeben als")).toHaveValue("net");
    await page.getByLabel("Preise eingeben als").selectOption("gross");
    await page.getByRole("button", { name: "+ Position" }).click();
    const pos1 = page.getByRole("listitem", { name: "Position 1" });
    await pos1.getByLabel("Beschreibung").fill("Aperitivo für den Empfang");
    await pos1.getByLabel("Menge").fill("40");
    await pos1.getByLabel("Einzelpreis (€)").fill("29,50");
    await page.getByRole("button", { name: "+ Lieferung" }).click();
    await page.getByRole("listitem", { name: "Position 2" }).getByLabel("Einzelpreis (€)").fill("59");
    // 40 × 29,50 = 1.180,00 + 59,00 = 1.239,00 (gross)
    await expect(page.getByTestId("doc-total")).toHaveText(/1\.239,00/);
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Abschließen & Nummer vergeben" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Angebot AN-\d{4}-\d{4}/);
    const number = (await page.getByRole("heading", { level: 1 }).textContent())!.match(/AN-\d{4}-\d{4}/)![0];

    const pdf = await page.request.get(page.url().split("?")[0] + "/pdf");
    expect(pdf.headers()["content-type"]).toBe("application/pdf");
    expect((await pdf.body()).subarray(0, 4).toString()).toBe("%PDF");

    // extra attachments: a menu brochure (when one is current) and an own PDF; other files are refused
    // a photo brochure made from this offer is ticked by default and can be previewed
    const own = page.getByRole("checkbox", { name: "Angebotsbroschüre mit Fotos" });
    await expect(own).toBeChecked();
    const ownPdf1 = await page.request.get(page.url().split("?")[0] + "/broschuere");
    expect(ownPdf1.headers()["content-type"]).toBe("application/pdf");
    expect((await ownPdf1.body()).subarray(0, 4).toString()).toBe("%PDF");
    // the brochure of a menu named in the offer is ticked already and listed first; others are not
    const brochure = page.getByRole("checkbox", { name: /^Broschüre Aperitivo/ });
    const hasBrochure = (await brochure.count()) > 0;
    if (hasBrochure) {
      await expect(brochure).toBeChecked();
      await expect(page.getByRole("checkbox", { name: /^Broschüre / }).first()).toHaveAccessibleName(/Aperitivo/);
      await expect(page.getByText("passt zum Angebot")).toBeVisible();
      for (const other of await page.getByRole("checkbox", { name: /^Broschüre (?!Aperitivo)/ }).all()) await expect(other).not.toBeChecked();
    }
    const ownPdf = page.getByLabel("Eigene PDF (z. B. individuelles Angebot)");
    await ownPdf.setInputFiles({ name: "notiz.txt", mimeType: "text/plain", buffer: Buffer.from("keine pdf") });
    await page.getByRole("button", { name: "Angebot senden" }).click();
    await expect(page.getByText("„notiz.txt“ ist keine PDF-Datei.")).toBeVisible();
    await ownPdf.setInputFiles({ name: "Individuelles Angebot.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n% test\n") });

    await page.getByRole("button", { name: "Angebot senden" }).click();
    await expect(page.getByText("Gesendet an kundin@example.test.")).toBeVisible();
    const mail = await waitForMail("kundin@example.test", new RegExp(number));
    const names = mail.attachments.map((a) => a.filename);
    expect(names).toContain(`Angebot-${number}.pdf`);
    expect(names).toContain("Individuelles Angebot.pdf");
    expect(names).toContain(`Angebot-${number}-Broschuere.pdf`);
    if (hasBrochure) {
      const att = mail.attachments.find((a) => /^al-sole-[a-z0-9-]+\.pdf$/.test(a.filename ?? ""));
      expect(att?.content.subarray(0, 5).toString()).toBe("%PDF-");
    }
    expect(mail.attachments[0].content.subarray(0, 4).toString()).toBe("%PDF");
    const link = mail.text!.match(/https?:\/\/\S+\/dokument\/[A-Za-z0-9_-]+/)![0];

    // tracking: the e-mail carries a 1×1 image; opening it and viewing the link are recorded
    const pixel = String(mail.html ?? "").match(/<img src="(https?:\/\/[^"]+\/o\.gif)"/)?.[1];
    expect(pixel).toBeTruthy();
    const customer = await pwRequest.newContext();
    const gif = await customer.get(new URL(page.url()).origin + new URL(pixel!).pathname);
    expect(gif.headers()["content-type"]).toBe("image/gif");
    await customer.get(new URL(page.url()).origin + new URL(link).pathname);
    await customer.dispose();
    await expect(async () => {
      await page.reload();
      await expect(page.locator("dt", { hasText: "E-Mail geöffnet" }).locator("+ dd")).toContainText("Ja,", { timeout: 1000 });
      await expect(page.locator("dt", { hasText: "Online angesehen" }).locator("+ dd")).toContainText("Ja,", { timeout: 1000 });
    }).toPass({ timeout: 10_000 });

    // customer side
    const publicPath = new URL(link).pathname;
    await page.goto(publicPath);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Catering Geburtstag");
    await page.getByLabel("Ich nehme dieses Angebot verbindlich an.").check();
    // a signature is required
    await setTeamAddress();
    await page.getByRole("button", { name: "Angebot verbindlich annehmen" }).click();
    await expect(page.getByText("Bitte unterschreiben Sie im Feld oben.")).toBeVisible();
    const pad = page.getByTestId("signature-canvas");
    const box = (await pad.boundingBox())!;
    await page.mouse.move(box.x + 40, box.y + 120);
    await page.mouse.down();
    for (let i = 1; i <= 20; i++) await page.mouse.move(box.x + 40 + i * 12, box.y + 120 - Math.sin(i / 2) * 40, { steps: 2 });
    await page.mouse.up();
    await expect(page.getByRole("button", { name: "Unterschrift löschen" })).toBeVisible();
    await page.getByRole("button", { name: "Angebot verbindlich annehmen" }).click();
    await expect(page.getByRole("status").filter({ hasText: /Angebot (wurde )?angenommen/ })).toBeVisible();

    // back in the admin: accepted, then invoice from offer
    const sql = testDb();
    const [doc] = await sql<{ id: string; status: string; view_count: number; email_open_count: number }[]>`select id, status, view_count, email_open_count from documents where number = ${number}`;
    await sql.end();
    expect(doc.status).toBe("accepted");
    // the admin's own visit to the customer page (logged in) is not counted
    expect(doc.view_count).toBe(1);
    expect(doc.email_open_count).toBe(1);

    // the team gets a notification with the signed PDF attached
    const note = await waitForMail(TEAM, new RegExp(`Angebot ${number} unterschrieben`));
    expect(note.text).toContain("Erika Kundin hat soeben das Angebot");
    expect(note.text).toContain("handschriftlich");
    expect(note.html).toContain("Im Admin öffnen");
    expect(note.attachments.map((a) => a.contentType)).toContain("application/pdf");
    await page.goto(`/admin/dokumente/${doc.id}`);
    await expect(page.getByText(/Online angenommen und handschriftlich unterschrieben von Erika Kundin/)).toBeVisible();
    await expect(page.getByTestId("signature-image")).toBeVisible();
    const signedPdf = await page.request.get(`/admin/dokumente/${doc.id}/pdf`);
    expect((await signedPdf.body()).subarray(0, 4).toString()).toBe("%PDF");
    await page.getByRole("button", { name: "Rechnung aus Angebot erstellen" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Rechnung \(Entwurf\)/);

    // invoices need an address and a service date
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Abschließen & Nummer vergeben" }).click();
    await expect(page.getByText(/Bitte ergänzen: .*Rechnungsanschrift.*Leistungsdatum/)).toBeVisible();
    await page.getByLabel("Straße und Hausnummer").fill("Elbstraße 5");
    await page.getByLabel("PLZ").fill("22880");
    await page.getByLabel("Ort", { exact: true }).fill("Wedel");
    await page.getByLabel("Leistungsdatum").fill("12.06.2027");
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Abschließen & Nummer vergeben" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Rechnung RE-\d{4}-\d{4}/);
    const invNumber = (await page.getByRole("heading", { level: 1 }).textContent())!.match(/RE-\d{4}-\d{4}/)![0];
    // invoices offer no menu brochures or offer brochure, only own PDFs
    await expect(page.getByRole("checkbox", { name: /Broschüre/ })).toHaveCount(0);
    await expect(page.getByLabel("Eigene PDF (z. B. individuelles Angebot)")).toBeVisible();
    await page.getByRole("button", { name: "Rechnung senden" }).click();
    await expect(page.getByText("Gesendet an kundin@example.test.")).toBeVisible();
    const inv = await waitForMail("kundin@example.test", new RegExp(invNumber));
    expect(inv.attachments[0].filename).toBe(`Rechnung-${invNumber}.pdf`);

    // customer wants a change: correct the sent invoice (storno + editable copy)
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Rechnung korrigieren" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Rechnung \(Entwurf\)/);
    await expect(page.getByText(new RegExp(`Die alte Rechnung ${invNumber} wurde storniert`))).toBeVisible();
    await expect(page.getByLabel("Einleitung")).toHaveValue(new RegExp(`ersetzt die Rechnung ${invNumber}`));
    await page.getByRole("listitem", { name: "Position 1" }).getByLabel("Menge").fill("45");
    // 45 × 29,50 = 1.327,50 + 59,00 = 1.386,50
    await expect(page.getByTestId("doc-total")).toHaveText(/1\.386,50/);
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Abschließen & Nummer vergeben" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Rechnung RE-\d{4}-\d{4}/);
    const newNumber = (await page.getByRole("heading", { level: 1 }).textContent())!.match(/RE-\d{4}-\d{4}/)![0];
    expect(newNumber).not.toBe(invNumber);
    await page.getByRole("button", { name: "Rechnung senden" }).click();
    await expect(page.getByText("Gesendet an kundin@example.test.")).toBeVisible();
    const corrected = await waitForMail("kundin@example.test", new RegExp(newNumber));
    expect(corrected.text).toContain(`Sie ersetzt die Rechnung ${invNumber}`);
    expect(corrected.attachments.map((a) => a.filename)).toEqual([`Rechnung-${newNumber}.pdf`, expect.stringMatching(/^(Storno)?[Rr]echnung-RE-\d{4}-\d{4}\.pdf$/)]);
    // the old invoice is now cancelled and cannot be corrected again
    const sqlc = testDb();
    const [old] = await sqlc<{ status: string }[]>`select status from documents where number = ${invNumber}`;
    await sqlc.end();
    expect(old.status).toBe("cancelled");

    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Rechnung stornieren" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Stornorechnung RE-\d{4}-\d{4}/);
    await expect(page.getByText("-1.386,50 €").first()).toBeVisible();

  } finally {
    if (needsAddress) {
      await page.goto("/admin/einstellungen");
      await page.getByLabel("Straße und Hausnummer").fill(original.street);
      await page.getByLabel("PLZ", { exact: true }).fill(original.plz);
      await page.getByRole("button", { name: "Einstellungen speichern" }).click();
      await expect(page.getByText("Einstellungen gespeichert.")).toBeVisible();
    }
  }
});

test("booking reminders: digest mail for booked events, sent only once", async ({ page, request }) => {
  const sql = testDb();
  const ref = `AS-2099-R${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  await sql`insert into enquiries (reference, kind, status, occasion, event_date, event_time, guests, city, name, phone, email, consent_at)
    values (${ref}, 'quote', 'booked', 'geburtstag', (now() at time zone 'Europe/Berlin')::date + 1, '18:00', 35, 'Wedel', 'Erinnerung Testkunde', '0410 999', 'rem@example.test', now())`;
  await sql.end();
  await setTeamAddress();

  // the cron endpoint is closed without the secret
  expect((await request.get("/api/cron/erinnerungen")).status()).toBe(401);

  await login(page);
  await page.goto("/admin/einstellungen#kalender");
  const section = page.locator("#kalender");
  await section.getByLabel("Erinnerung im Kalender").selectOption("3h");
  await section.getByRole("checkbox", { name: "1 Tag vorher" }).check();
  await section.getByRole("button", { name: "Erinnerungen speichern" }).click();
  await expect(section.getByText("Erinnerungen gespeichert.")).toBeVisible();

  await section.getByRole("button", { name: "Jetzt prüfen & senden" }).click();
  await expect(section.getByText(/Erinnerung für \d+ Buchung\(en\) an team-notify@example.test gesendet/)).toBeVisible();
  const mail = await waitForMail(TEAM, /^Erinnerung/);
  expect(mail.text).toContain("Morgen:");
  expect(mail.text).toContain("Erinnerung Testkunde, 35 Gäste, in Wedel · Tel. 0410 999");

  // second run: nothing new
  await page.reload();
  await section.getByRole("button", { name: "Jetzt prüfen & senden" }).click();
  await expect(section.getByText(/Nichts gesendet: Keine anstehenden Buchungen/)).toBeVisible();
});

test("offer change: new version, old offer withdrawn for the customer", async ({ page }) => {
  const sql = testDb();
  const token = `chg${Math.random().toString(36).slice(2)}${"x".repeat(24)}`.slice(0, 32);
  const num = `AN-2099-${String(Math.floor(Math.random() * 9000) + 1000)}`;
  const [doc] = await sql`insert into documents (kind, status, number, token, customer_name, customer_email, title, intro, closing, issue_date, prices_gross, items)
    values ('offer', 'open', ${num}, ${token}, 'Version Kunde', 'version@example.test', 'Catering Test', 'Hallo', '', current_date, true,
            ${sql.json([{ description: "Buffet", quantity: 10, unit: "Pers.", unitPriceCents: 2500, vatRate: 7 }] as never)}) returning id`;
  await sql.end();
  await login(page);
  await page.goto(`/admin/dokumente/${doc.id}`);
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Angebot ändern" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Angebot \(Entwurf\)/);
  await expect(page.getByText(new RegExp(`Das alte Angebot ${num} ist zurückgezogen`))).toBeVisible();
  await expect(page.getByLabel("Betreff")).toHaveValue("Catering Test");

  await page.goto(`/dokument/${token}`);
  await expect(page.getByText("Dieses Angebot wurde durch eine neue Version ersetzt.", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Angebot verbindlich annehmen" })).toHaveCount(0);
});
