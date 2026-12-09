# Deployment

**Recommended:** Vercel (region Frankfurt `fra1`) plus Supabase Postgres (region Frankfurt `eu-central-1`). Both have EU data residency and DPAs, and need no server maintenance.
**Alternative without US providers:** any Docker host, e.g. a Hetzner VPS, using `docker-compose.yml`, with a reverse proxy for TLS.

Vercel needs a Git connection *or* the Vercel CLI (`vercel deploy --prod` from a local folder), so GitHub is optional. Plan note: Vercel Hobby is non-commercial; a business site should use Vercel Pro (about $20/month), or the Docker route.

## 1. Database (Supabase)
1. Create a project at supabase.com, region **Frankfurt (eu-central-1)**. Note: free orgs can only have 2 active projects.
2. Settings → Database → Connection string → **Transaction pooler** (port 6543). Use it as `DATABASE_URL`.
3. Run the migrations from your computer:
   ```bash
   DATABASE_URL="postgres://…:6543/postgres" npm run db:migrate
   ```
4. Create the owner account:
   ```bash
   DATABASE_URL="…" npm run admin:create -- --email inhaber@alsolecatering.de --name "Vorname Nachname" --role owner
   ```
Backups: Supabase Free keeps no point-in-time backups. Either upgrade to Pro (daily backups), or run a scheduled `pg_dump` (see "Backup & recovery").

## 2. Vercel
1. Import the project (Git) or run `npx vercel` in the folder.
2. Set environment variables (Production), see `.env.example`:
   - `DATABASE_URL`, `SESSION_SECRET` (`openssl rand -base64 48`), `NEXT_PUBLIC_SITE_URL=https://alsolecatering.de`
   - optional: `RESEND_API_KEY`, `MAIL_FROM`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
3. Deploy. `vercel.json` pins the functions to `fra1`.
4. Optional daily retention job: a Vercel Cron or any cron running `npm run db:purge` with `DATABASE_URL` set. The owner can also click "Alte Anfragen löschen" in Einstellungen.

## 3. Domain alsolecatering.de
At your domain registrar (the domain must be registered first):
- Apex `alsolecatering.de`: **A** record `76.76.21.21` (Vercel), or the IP of your own server.
- `www`: **CNAME** `cname.vercel-dns.com`. In Vercel → Domains, add both and redirect `www` → apex.
- Follow the exact values Vercel shows in its Domains panel, since they can change.

## 4. E-mail (Resend)
1. Create a Resend account, add the domain `alsolecatering.de`, and add the DNS records it shows (SPF/DKIM TXT, MX for the bounce subdomain). Add a DMARC record, e.g. `_dmarc TXT "v=DMARC1; p=none; rua=mailto:…"`.
2. Create an API key with "sending access" only and set `RESEND_API_KEY` and `MAIL_FROM="Al Sole Catering <anfrage@alsolecatering.de>"`.
3. In Admin → Einstellungen, set "Anfragen senden an".
Without Resend, enquiries are still stored and visible in the admin.

## 5. Online deposits (Stripe), optional
1. Create a Stripe account (business verification and bank account required). Enable payment methods in the dashboard (cards, SEPA Direct Debit, Apple/Google Pay, Klarna…).
2. Developers → API keys → **Secret key** → `STRIPE_SECRET_KEY` (use test keys first).
3. Developers → Webhooks → add endpoint `https://alsolecatering.de/api/stripe/webhook` with events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`. Copy the signing secret → `STRIPE_WEBHOOK_SECRET`.
4. Redeploy. In an enquiry, "Zahlungslink erstellen" now appears. Test with card `4242 4242 4242 4242`.
Payment status changes only through signed webhooks, never through the return URL.

## 6. Self-hosting with Docker (alternative)
```bash
cp .env.example .env   # fill in SESSION_SECRET, NEXT_PUBLIC_SITE_URL, POSTGRES_PASSWORD (+ optional keys)
docker compose run --rm migrate
docker compose up -d app db
docker compose run --rm migrate npx tsx scripts/create-admin.ts --email … --name "…"
```
Put Caddy or nginx in front for HTTPS. The app listens on 127.0.0.1:3000.

## Backup & recovery
- **Dump:** `pg_dump "$DATABASE_URL" --no-owner -Fc -f alsole-$(date +%F).dump`. Run daily via cron and keep 30 days somewhere off the host (encrypted).
- **Restore:** `pg_restore --no-owner --clean -d "$DATABASE_URL" alsole-YYYY-MM-DD.dump`, then redeploy (or wait an hour) so cached pages pick up the restored data.
- The code is fully reproducible from the repository; the only state is the database.

## Local development
```bash
npm install
cp .env.example .env.local     # point DATABASE_URL at a local Postgres
npm run db:migrate
npm run admin:create -- --email you@example.test --name "Dev"
npm run dev
```

## Quality checks
```bash
npm run lint
npm run typecheck
npm run build
npm run test:e2e        # needs a built app and a DISPOSABLE database in DATABASE_URL
npm run check:launch    # pre-launch blockers (env + owner facts)
```
