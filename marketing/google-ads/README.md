# Google Ads for Al Sole Catering

Keyword data: DataForSEO / Google Ads, Germany, German language, December 2026.
Volume = average monthly searches. CPC = what advertisers typically pay per click.

## The files

| File | Contents |
|---|---|
| `1-campaigns.csv` | 6 search campaigns (4 year-round + 2 Christmas), budgets, bid strategy. All **paused**. |
| `2-keywords.csv` | 115 keywords (exact and phrase match) with landing page and max CPC, plus negative keywords per campaign |
| `3-ads.csv` | 22 responsive search ads in German: up to 15 headlines and 4 descriptions each, all within Google's limits |

Import them with **Google Ads Editor** (free, from Google):
Account → *Import* → *From file* → pick the three files one after another → *Review changes* → *Keep* → *Post*.

Everything arrives **paused**, so nothing is spent until you switch it on.

## Campaigns and budget (€28/day ≈ €850/month to start)

| Campaign | €/day | What it targets | Landing pages |
|---|---|---|---|
| **Catering Hamburg** | 12 | catering hamburg (1,900), fingerfood catering hamburg (~260 for each spelling), partyservice hamburg (260), event catering (110), wedding catering (90), Italian catering (70), business/company catering, birthday, buffet/grill | /catering-hamburg, /fingerfood-catering, /hochzeitscatering, /firmencatering, /geburtstag-catering, /buffet-catering |
| **Catering Wedel & Pinneberg** | 6 | catering pinneberg (90), partyservice pinneberg (70), catering altona (70), catering wedel (50), rellingen (50), uetersen (50), schenefeld, halstenbek, blankenese, rissen | the matching /liefergebiet/… town page |
| **Hochzeitslocation** | 7 | hochzeitslocation schleswig-holstein (480, cheap: €1.53), hochzeitslocation hamburg (2,400), wedel (50), am Wasser (50), Umland (50), Nähe Hamburg, Pinneberg | /eventlocation-wedel |
| **Feier-Location** | 3 | location geburtstag hamburg (110), eventlocation wedel | /eventlocation-wedel |

### Christmas campaigns (seasonal, switch on and off by date)

| Campaign | €/day | When to run | What it targets | Landing page |
|---|---|---|---|---|
| **Weihnachtsfeier (Sep-Dez)** | 10 | **1 Sept – 10 Dec** | weihnachtsfeier hamburg (590, peak 1,600 in Sept/Oct), catering weihnachtsfeier (140, peak 590 in Nov), weihnachtsfeier restaurant hamburg (110), weihnachtsfeier location (90/70), weihnachtsfeier wedel/pinneberg, firma/firmenweihnachtsfeier | /weihnachtsfeier-catering, /eventlocation-wedel |
| **Weihnachtsessen (Nov-Dez)** | 8 | **1 Nov – ~22 Dec** | weihnachtsessen bestellen (1,300, **8,100 in Dec**, €1.70), weihnachtsmenü bestellen hamburg (110, 720 in Dec), weihnachtsbuffet hamburg/bestellen, weihnachtsessen liefern | /weihnachts-catering |

- Christmas parties are booked from **September**, so start that campaign on 1 September.
  In November and December, cost per click goes up to €8–22.
- Christmas dinner orders peak in **December**, and clicks are cheap (€1.30–2.20).
  **Before switching this campaign on, confirm** that you take orders for Christmas Eve and the holidays, and from how many people. The site's minimum is 10 guests, but many searchers are families of 4–6.
  "Gans"/goose searches are excluded, because the site doesn't promise goose.
- Locations for both: **Hamburg + Kreis Pinneberg**.

The cheapest opportunities: in Wedel, Pinneberg and the surrounding towns a click costs €1.25–3.50, compared with €7–9 in Hamburg. Wedding-venue clicks cost about €1.50–2.80.

## Left out on purpose

- **Seminar / Tagungsraum Hamburg** (170 searches each): €17–21 per click. Too expensive for a first test. "seminarraum wedel" has almost no searches.
- **"buffet hamburg"** (720): mostly people looking for buffet restaurants, not catering.
- **"eventlocation hamburg"** (880): very broad (rooms to rent), €5.80 per click. Add it later if wedding and party enquiries work well.
- **Elmshorn** (170 searches, "catering elmshorn"): not in your delivery area yet. If you deliver there, I can add it.
- **Room-size searches** ("hochzeitslocation 50/80/100 personen"): add them once the room capacity is on the website.
- **"weihnachtsfeier ideen hamburg"** (390): people looking for activity ideas, at €8.55 per click. Excluded.
- **Competitor names, jobs, sushi/Turkish/vegan-only food, food trucks** etc. are excluded as negative keywords.

## Settings to make by hand after import (Editor or the website)

1. **Locations** (each campaign → Settings → Locations):
   - "Catering Hamburg": **Hamburg** + **Kreis Pinneberg**.
   - "Catering Wedel & Pinneberg": radius **25 km around Strandbaddamm 3, 22880 Wedel**.
   - "Hochzeitslocation" and "Feier-Location": radius **50 km around Wedel**. Couples look from further away.
   - Location options: **"Presence: people in or regularly in your targeted locations"**, not "interest".
2. **Networks**: Google Search only. **Untick "Display Network"** and "Search partners".
3. **Ad schedule**: all day is fine. Later, cut hours that never bring enquiries.
4. **Assets** (account level):
   - **Call**: 04103 9238406, only during your phone hours.
   - **Sitelinks**: "Unsere Menüs" → /menues · "Hochzeitscatering" → /hochzeitscatering · "Firmencatering" → /firmencatering · "Eventlocation am Wasser" → /eventlocation-wedel · "Angebot anfragen" → /anfrage
   - **Callouts**: "Kostenloses Angebot" · "Lieferung in ganz Hamburg" · "Mit Servicepersonal" · "Location & Catering" · "Italienisch-mediterran"
   - **Location**: link your Google Business Profile, so ads show the address and reviews.
5. **Bid strategy**: start with *Maximize clicks* (already set) and use the max CPC limits in the file. After **15–30 enquiries** have been tracked, switch to **Maximize conversions**.

## Before you switch anything on: conversion tracking

Without it, Google can't tell which clicks led to an enquiry, and the budget is spent blind.
The website must report "enquiry sent" to Google Ads. In Germany this also needs a **cookie consent banner** (Consent Mode v2).
Send the Google Ads **conversion ID and label** (Tools → Conversions → New → Website → manual setup).
Claude then builds the tracking and the consent banner into the site.

## First 4 weeks

- **Week 1:** check **Search terms** every 2–3 days and add anything irrelevant as a negative keyword.
- **Week 2:** pause keywords with many clicks and no enquiries, and raise budget on the best ad group.
- **Week 4:** compare cost per enquiry by campaign, then move budget to the winner. The Wedel/Pinneberg towns and wedding venue are expected to be cheapest.
