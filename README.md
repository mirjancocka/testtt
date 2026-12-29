# Al Sole, Website

Neue Website für das Restaurant Al Sole in Wedel. Statisch gebaut mit Astro, Animationen mit GSAP und Lenis. Pizza-Bestellungen laufen über eine PHP-Datei mit SQLite auf dem eigenen Webserver.

```bash
npm install
npm run dev      # Vorschau auf http://localhost:4321
npm run build    # fertige Seite in dist/
```

## Inhalte ändern

| Was | Datei |
| --- | --- |
| Öffnungszeiten, Telefon, Links | `src/data/site.ts` |
| Speisen, Getränke, Preise, Allergene | `src/data/menu.json` (Stand: PDF vom 19.12.2026) |
| Speisekarte als PDF | `public/speisekarte.pdf` |
| Magazin-Artikel | `src/data/posts.json` |
| Liefergebiet, Lieferkosten, Mindestwert, Zeiten, Zahlung | `src/data/lieferung.ts` |
| Bilder | `src/assets/photos/` und `src/data/photos.ts` |

## Veröffentlichen

Inhalt von `dist/` auf den Webserver laden. `dist/.htaccess` leitet die alten WordPress-Adressen weiter (Apache/LiteSpeed). Die Adressen aller Seiten und Artikel sind gleich geblieben.

## Pizza-Bestellungen einschalten

Benötigt PHP ab 8.1 mit `pdo_sqlite` und `mbstring`. Ohne `config.php` zeigt die Seite die Pizzen, nimmt aber keine Bestellungen an.

1. Werte in `src/data/lieferung.ts` prüfen (zurzeit Beispielwerte) und neu bauen.
2. `dist/` hochladen, auf dem Server `bestellung/config.beispiel.php` als `bestellung/config.php` kopieren.
3. In `config.php` Passwort (mindestens 10 Zeichen), E-Mail-Adressen und den Datenordner außerhalb des Webordners eintragen.
4. `/kueche/` auf einem Tablet öffnen, anmelden, Ton einschalten und geöffnet lassen. Ist die Seite länger als 3 Minuten zu, nimmt die Website keine Sofort-Bestellungen an, nur Vorbestellungen.
5. Eine Testbestellung machen und prüfen, ob die E-Mails ankommen.

Preise ändern sich nur über `src/data/menu.json` und einen neuen Build. Der Server rechnet immer selbst.

## Vor dem Start klären

- Bestellung: Allergene der gelieferten Speisen (Pesto, Trüffelcreme, Wurst) und rechtliche Texte prüfen.

- Impressum und Datenschutz rechtlich prüfen lassen (TMG-Verweise, OS-Plattform, Hosting-Anbieter, Umsatzsteuer-ID).
