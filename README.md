# Al Sole Catering — website & enquiry management

The production website for **Al Sole Catering** (Wedel / Hamburg-West): mediterranean catering with delivery for weddings, companies and private parties. German-language public site, three-step quote request, contact form, and a protected admin for enquiries, menus, business settings, users and optional Stripe deposit links.

## Features
- **Public site:** home, Hochzeitscatering, Firmencatering, Private Feiern, Menüs (from the database), Liefergebiet with a postcode checker, Über uns, FAQ, Kontakt, Impressum, Datenschutz, custom 404/error pages.
- **Conversion:** three-step quote form with per-step validation, live delivery-area feedback, deep links (`/anfrage?anlass=hochzeit&plz=22880&menue=…`), success screen with a reference number, confirmation and notification e-mails (when configured), and a sticky mobile CTA.
- **Admin (`/admin`):** dashboard, enquiry pipeline with search, filters and CSV export, notes, quoted amount, audit trail, menu CMS (draft/publish), editable business facts, delivery area, users and roles, password management, GDPR deletion and retention clean-up.
- **Payments:** optional Stripe Checkout deposit links per enquiry, with signed webhooks.
- **SEO:** per-page titles, descriptions and canonicals, Open Graph image, sitemap.xml, robots.txt, LocalBusiness / FAQPage / BreadcrumbList JSON-LD built only from facts the owner entered, semantic HTML, fast static pages.
- **Privacy:** no tracking and no third-party embeds, so no cookie banner is needed. Fonts are self-hosted and IPs are stored only as hashes.

## Quick start
```bash
npm install
cp .env.example .env.local           # set DATABASE_URL to a local Postgres
npm run db:migrate
npm run admin:create -- --email you@example.test --name "Your Name"
npm run dev                          # http://localhost:3000 and /admin
```

## Scripts
| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` | static checks |
| `npm run test:e2e` | Playwright end-to-end tests (built app + disposable DB) |
| `npm run db:migrate` | apply SQL migrations |
| `npm run admin:create` | create or reset an admin account |
| `npm run db:purge` | retention clean-up (cron) |
| `npm run check:launch` | list blockers before going live |

## Docs
- [docs/STRATEGY.md](docs/STRATEGY.md): positioning, funnel, keyword map, assumptions
- [docs/research.md](docs/research.md): competitor and market research
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): stack, data model, security
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): Vercel + Supabase, DNS, Resend, Stripe, Docker, backups
- [docs/ADMIN-GUIDE.md](docs/ADMIN-GUIDE.md): guide for the owner (German)
- [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md)

## Reuse for another business
Everything business-specific lives in the database settings, `src/lib/content.ts` (editorial copy), `src/lib/legal.ts` (privacy providers), the page copy under `src/app/(site)` and the colour tokens in `src/app/globals.css`. A new business gets its own copy of the repository, its own database and its own environment variables. Nothing is shared.
