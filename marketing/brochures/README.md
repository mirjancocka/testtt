# Menü-Broschüren (PDF)

One 2-page A4 brochure per published menu, downloadable on the website
(link "Broschüre herunterladen" on each menu card, `/menues` and the home page).

- Output: `public/broschueren/al-sole-<slug>.pdf`
- Index used by the site: `src/lib/brochures.json`
- Template and photo choice per menu: `render.cjs`
- Data snapshot: `source/packages.json`, `source/settings.json` (from the live database)
- QR codes: `source/qr-<slug>.png` → `/anfrage?menue=<slug>` with `utm_source=broschuere`

## When a menu changes

The site only shows a brochure link while the menu in the database still matches the
snapshot in `src/lib/brochures.json` (name, summary, dishes, dietary notes, price, minimum
guests). Change a price in the admin and that link disappears until the brochures are
rendered again – nobody downloads an old price.

To refresh:

1. Export the published menus to `source/packages.json`
   (`select slug,name,category,summary,items,dietary,price_per_person_cents,min_guests
   from packages where published order by sort_order, name`) and the contact data to
   `source/settings.json`.
2. For a new menu, add a QR code `source/qr-<slug>.png` and pick photos in `PHOTOS` in `render.cjs`
   (otherwise a default set is used).
3. `npm run brochures` (set `PREVIEW_DIR=/some/dir` for PNG previews), then commit and deploy.
