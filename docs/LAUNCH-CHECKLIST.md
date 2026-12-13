# Launch checklist

`npm run check:launch` checks the technical items automatically.

## Owner facts (blocking)
- [ ] Confirm the business identity. An "Al Sole" Italian restaurant exists at Strandbaddamm 3, 22880 Wedel (alsole.de). Is this the same business? If yes, use the same name, address and phone (NAP) everywhere and link both sites. If no, check the name and trademark conflict before launch.
- [ ] Legal name, owner/representative, address, e-mail, phone → Admin → Einstellungen
- [ ] VAT ID / trade register, if applicable
- [ ] Have Impressum and Datenschutz reviewed (e.g. IHK, lawyer). Adjust `src/lib/legal.ts` if providers differ from Vercel/Supabase/Resend/Stripe.
- [ ] Confirm the assumptions in `docs/STRATEGY.md` (cuisine, no own venue, service levels, lead time, minimum guests, delivery area)

## Accounts & configuration
- [ ] Domain `alsolecatering.de` registered and DNS pointed (DEPLOYMENT.md §3)
- [ ] Supabase project (Frankfurt), migrations run, owner account created
- [ ] Vercel project (Pro for commercial use) with env vars; HTTPS works on apex and www
- [ ] Resend domain verified, `RESEND_API_KEY`/`MAIL_FROM` set, test enquiry received
- [ ] Optional: Stripe live keys + webhook, test payment refunded
- [ ] Backups: Supabase Pro or daily `pg_dump`
- [ ] Set `ALLOW_INDEXING=true` in Vercel and redeploy (search engines are blocked until then)

## Content
- [ ] Review the four sample menus, set prices including VAT, publish
- [ ] Add real photos (dishes, team, set-ups) — ask the developer to replace the illustrated panels
- [ ] Prepare a written allergen overview per dish (promised in every quote)

## After launch
- [ ] Google Search Console: verify the domain, submit `https://alsolecatering.de/sitemap.xml`
- [ ] Google Business Profile: create or claim it, category "Caterer", same NAP, link the website, collect genuine reviews
- [ ] Listings: Wedel city catering directory (wedel.de), Bing Places, Apple Business Connect
- [ ] Submit one test enquiry and one contact message on the live site
