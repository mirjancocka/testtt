# Al Sole, Website

Neue Website für das Restaurant Al Sole in Wedel. Statisch gebaut mit Astro, Animationen mit GSAP und Lenis, Sonnenuntergang im Fuß als WebGL-Shader.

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
| Bilder | `src/assets/photos/` und `src/data/photos.ts` |

## Veröffentlichen

Inhalt von `dist/` auf den Webserver laden. `dist/.htaccess` leitet die alten WordPress-Adressen weiter (Apache/LiteSpeed). Die Adressen aller Seiten und Artikel sind gleich geblieben.

## Vor dem Start klären

- Öffnungszeiten: Die alte Seite nannte zwei verschiedene.
- Impressum und Datenschutz rechtlich prüfen lassen (TMG-Verweise, OS-Plattform, Hosting-Anbieter, Umsatzsteuer-ID).
