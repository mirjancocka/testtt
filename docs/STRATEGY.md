# Strategy & product decisions — Al Sole Catering

Based on `docs/research.md` (competitors, prices and keyword volumes collected 2026-12-09).

## Business type and model
- **Local catering business, enquiry-led (B2C + B2B).** Not a webshop and not SaaS. Weddings and events are high-value and vary a lot (location, service, guest count), so the funnel is **enquiry → personal quote → confirmation → deposit**, not checkout.
- **Revenue:** per-event quotes (food + delivery + optional set-up, staff and equipment). Recurring office lunch is a growth path for weekday kitchen capacity.
- **Payments:** quote first, then a **deposit via Stripe payment link** that the admin creates per enquiry (cards, SEPA, Apple/Google Pay and more through Stripe Checkout), or bank transfer. No card data touches our servers.

## Positioning
"Mediterranean catering from Wedel, delivered, set up and served" — a real kitchen with a face, compared with:
- anonymous B2B marketplaces (heycater) and franchise configurators (MYMY);
- premium caterers that only take 100+ guests (NEO);
- classic local party services (butcher's buffets, Greek tavernas). The Italian/Mediterranean niche is thinly covered locally; the closest competitor is Catering Amato in Schenefeld.

Differentiators built into the site:
1. Personal, three-step enquiry with live delivery-area check and a reference number. Faster than a phone call, warmer than a configurator.
2. Transparent process ("Anfragen → Abstimmen → Genießen"), non-binding enquiry, written quote with every item.
3. Local focus: Wedel, Elbvororte, Hamburg-West, Kreis Pinneberg. Elbe/ship artwork referencing Willkomm-Höft.
4. Dietary needs captured upfront; allergen info promised with every quote (LMIDV).
5. Prices shown **including VAT** whenever the owner publishes them (consumers). Competitors often show net prices.

## Information architecture and keyword mapping
| Page | Primary intent / keywords |
|---|---|
| `/` | catering wedel, partyservice wedel, italienisches catering |
| `/hochzeitscatering` | hochzeitscatering hamburg (2.4k/mo), catering hochzeit |
| `/firmencatering` | firmencatering hamburg, office lunch, fingerfood catering |
| `/private-feiern` | partyservice wedel/pinneberg, catering geburtstag |
| `/menues` | fingerfood catering, buffet catering, italienisches catering |
| `/liefergebiet` | catering pinneberg, catering schenefeld, catering hamburg-west (one page, real content, no doorway pages) |
| `/faq` | catering kosten pro person, hochzeit catering kosten |
| `/anfrage` | conversion |

Deliberately not built: one thin page per town (doorway pages), fake reviews or counters, a blog without content behind it.

## Content plan (next 3–6 months, owner input needed)
1. Real photos of dishes, the team and set-ups. This is the single biggest conversion lever.
2. Publish 3–6 menus with "from" prices (sample drafts already exist in Admin → Menüs).
3. Guide article: "Was kostet Hochzeitscatering in Hamburg?" (210/mo, plus AI-overview demand), with real price ranges.
4. Location guide: wedding locations around Wedel and the Elbe that you have actually catered.
5. Reviews: link the Google Business Profile once it exists or is confirmed. Show reviews only from real sources.

## Assumptions (please confirm or correct)
- Cuisine is Mediterranean/Italian (derived from the name "Al Sole").
- The business does **catering only, not its own venue**. "Hochzeitslocation" is handled as catering at the customer's venue. If you rent out your own venue, a venue page can be added.
- Service levels offered: delivery only, delivery + set-up, and with service staff.
- Default delivery area and lead time (5 days) and minimum guests (10) are starting values, editable in Admin → Einstellungen.
- Commitments in the copy: an allergen overview with every quote, vegetarian/vegan options on request, invoices with VAT for companies.
