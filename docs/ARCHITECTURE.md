# Architecture

## Stack
- **Next.js 15 (App Router, React 19, TypeScript)**: public pages are statically generated and revalidated on demand; admin and APIs are server-rendered.
- **Tailwind CSS v4** with brand tokens in `src/app/globals.css`. Self-hosted fonts (Fraunces, Figtree) via Fontsource, so no requests go to Google Fonts (GDPR).
- **PostgreSQL** through the `postgres` driver. Works with Supabase, Neon or any self-hosted Postgres. There is no vendor SDK or lock-in.
- **Zod** schemas shared by client and server validation, with German error messages.
- **Own admin authentication:** bcrypt password hashes, random session tokens (SHA-256 hashed in the DB), httpOnly SameSite cookies, roles `owner` and `staff`.
- **Resend** (HTTP API, optional) for e-mail. **Stripe Checkout** (optional) for deposits, with verified webhooks.

## Directory map
```
src/app/(site)/          public pages (layout with header/footer/JSON-LD)
src/app/admin/           login + protected panel ((panel)/layout calls requireUser)
src/app/api/enquiries    POST quote request
src/app/api/contact      POST contact message
src/app/api/payments/... POST start Stripe Checkout for a payment link
src/app/api/stripe/webhook  Stripe events (signature-verified)
src/lib/                 db, auth, settings, packages, enquiries, payments, rate-limit, email, seo
src/components/          UI (quote form, header, sections, admin components)
db/migrations/           plain SQL, applied in order by scripts/migrate.ts
scripts/                 migrate, create-admin, purge (retention), check-launch
tests/                   Playwright end-to-end tests
```

## Data model (db/migrations/001_init.sql)
- `enquiries`: quote requests and contact messages, with status pipeline `new → contacted → quoted → booked → completed` (or `lost`/`spam`), internal notes and quoted amount.
- `enquiry_events`: audit trail (created, status changes, payment events, with acting user).
- `packages`: menus shown on the site (draft/published, price per person including VAT, dietary tags).
- `payments`: deposit links (unguessable token, amount, Stripe session, status).
- `settings`: one JSON row with business facts (legal name, address, phone, delivery area…). These facts render in the footer, contact page, Impressum, privacy policy and LocalBusiness schema; empty fields are hidden.
- `admin_users`, `admin_sessions`, `rate_limits`.
- RLS is enabled on every table with no policies, so a Supabase anon/public key can read nothing. The app connects server-side with the database connection string.

## Caching
`getSettings()` and `getPublishedPackages()` use `unstable_cache` with tags. Admin saves call `revalidateTag` plus `revalidatePath('/', 'layout')`, so public pages stay static and fast but update immediately after edits. Data changed directly in SQL appears after at most one hour, or after a redeploy.

## Security measures
- Server-side validation on every endpoint and action. Same-origin check on public POST APIs; server actions are origin-checked by Next.js.
- Postgres-backed rate limits (enquiry 5/10 min/IP, login 20/15 min/IP and 8/15 min/account). IPs are stored only as salted hashes and deleted after 24 h.
- Spam: honeypot field plus minimum fill time. Bots receive a fake success and nothing is stored.
- Sessions: 7 days, revocable, all sessions of a user are revoked on password change or deactivation.
- Owner-only: settings, users, deleting enquiries. The last active owner cannot be deactivated.
- CSV export neutralises spreadsheet-formula injection.
- Security headers (HSTS, nosniff, frame DENY, referrer policy); `noindex` on admin and payment pages.
- No secrets reach the client. Only `NEXT_PUBLIC_SITE_URL` is public.
