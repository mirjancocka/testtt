# Verwaltung – Kurzanleitung

Adresse: **https://alsolecatering.de/admin**. Die Seite ist nicht in Google sichtbar und passwortgeschützt.

## Erste Schritte (einmalig)
1. Anmelden mit dem Inhaber-Konto.
2. **Einstellungen** öffnen und ausfüllen: rechtlicher Firmenname, Inhaber/in, Adresse, Telefon, E-Mail, ggf. USt-IdNr. und Registereintrag, Erreichbarkeit. Ohne diese Angaben ist das Impressum unvollständig.
3. **Liefergebiet** prüfen: eine Zeile je Gebiet im Format `Name: 22880, 22869`.
4. **Menüs** öffnen: Es gibt vier Beispiel-Entwürfe. Speisen und Preise anpassen, dann „Veröffentlichen“. Entwürfe sieht niemand außer Ihnen.
5. Unter **Benutzer** bei Bedarf Konten für das Team anlegen (Rolle „Team“ darf Anfragen und Menüs bearbeiten, aber keine Einstellungen, Benutzer oder Löschungen).

## Anfragen bearbeiten
- Neue Anfragen erscheinen in der **Übersicht** (rote Kachel) und unter **Anfragen**. Mit E-Mail-Versand kommt zusätzlich eine Benachrichtigung.
- In der Anfrage: E-Mail- oder Telefonlink klicken, um zu antworten. Dann **Status** setzen (Kontaktiert → Angebot gesendet → Gebucht → Erledigt, oder „Nicht zustande gekommen“ bzw. „Spam“), Angebotssumme und interne Notizen eintragen. Jede Statusänderung steht im Verlauf.
- „Außerhalb Liefergebiet“ und „kurzfristig“ werden automatisch markiert.
- **CSV exportieren** öffnet die Liste in Excel (Semikolon-getrennt, UTF-8).

## Anzahlung per Link (wenn Stripe eingerichtet ist)
In der Anfrage unter **Zahlungen**: Bezeichnung und Betrag eingeben → „Zahlungslink erstellen“ → „Link kopieren“ → in die Angebots-Mail einfügen. Der Status springt automatisch auf „Bezahlt“. Offene Links können storniert werden.

## Datenschutz
- **Löschwunsch** einer Kundin oder eines Kunden: Anfrage öffnen → „Endgültig löschen“ (nur Inhaber/in).
- **Einstellungen → Datenbereinigung:** löscht Anfragen ohne Auftrag, die über 24 Monate alt sind. Ein- bis zweimal im Jahr ausführen, oder es läuft automatisch per Cron.
- Allergieangaben sind Gesundheitsdaten: nur für die Küchenplanung nutzen und nicht weitergeben.

## Passwort
- Eigenes Passwort: **Mein Konto**.
- Passwort vergessen: Die Inhaberin bzw. der Inhaber setzt unter **Benutzer** ein neues. Fürs Inhaber-Konto selbst hilft der Technik-Befehl `npm run admin:create` (siehe DEPLOYMENT.md).
