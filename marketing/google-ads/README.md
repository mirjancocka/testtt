# Google Ads for Al Sole Catering

Keyword data: DataForSEO / Google Ads, Germany, German language, December 2026.
Volume = average monthly searches. CPC = what advertisers typically pay per click.

## The files

| File | Contents |
|---|---|
| `1-campaigns.csv` | 4 search campaigns, budgets, bid strategy. All **paused**. |
| `2-keywords.csv` | 87 keywords (exact and phrase match) with landing page and max CPC, plus negative keywords per campaign |
| `3-ads.csv` | 17 responsive search ads in German: up to 15 headlines and 4 descriptions each, all within Google's limits |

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

The cheapest opportunities: in Wedel, Pinneberg and the surrounding towns a click costs €1.25–3.50, compared with €7–9 in Hamburg. Wedding-venue clicks cost about €1.50–2.80.

## Left out on purpose

- **Seminar / Tagungsraum Hamburg** (170 searches each): €17–21 per click. Too expensive for a first test. "seminarraum wedel" has almost no searches.
- **Weihnachtsfeier**: this season is over. Restart in **September 2027** (budget ~€10/day, location: Hamburg). Searches peak from September to November, and clicks cost €11–22.
- **"buffet hamburg"** (720): mostly people looking for buffet restaurants, not catering.
- **"eventlocation hamburg"** (880): very broad (rooms to rent), €5.80 per click. Add it later if wedding and party enquiries work well.
- **Elmshorn** (170 searches, "catering elmshorn"): not in your delivery area yet. If you deliver there, I can add it.
- **Room-size searches** ("hochzeitslocation 50/80/100 personen"): add them once the room capacity is on the website.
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
