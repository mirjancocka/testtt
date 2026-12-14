# AI search plan for alsolecatering.de

Goal: Al Sole Catering is named when someone asks ChatGPT, Google (AI Overviews), Perplexity or Copilot
for "Catering in Wedel", "Hochzeitslocation Wedel" or "Catering Hamburg Preise".

## Where we stand (checked 14.12.2026)

ChatGPT with web search, asked in German from Germany:

**"Catering in Wedel bei Hamburg – welche Caterer könnt ihr empfehlen?"**
- Named: Fleischerei Höpermann, Movie Mampf Catering, nachhaltigkochen, Schiefelbein's / Essgenuss, ELBE1, plus Biehl (Uetersen), Barthmann (Rellingen), Q-Event, AHA Event Catering.
- **Al Sole is not named.**
- Its sources: **wedel.de** (Catering & Partyservice list), **trustlocal.de** (Caterer in Wedel), **eventbranchenverzeichnis.de** (Eventcatering in Wedel), **dasoertliche.de**.
- The business cards with address, phone and stars come from **map / Google Business data**.

**"Hochzeitslocation in Wedel mit Catering"**
- Named: ELBE1, Das Neue Schulauer Fährhaus, Gut Haidehof, 28GRAD Strandbad, Fährhaus Kirschenland, Goldschätzchen, Haselauer Landhaus.
- **Al Sole is not named.**
- Its sources: **hochzeit-in-schleswig-holstein.de**, **hochzeits-location.info**, **geheimtipphamburg.de**, the venues' own websites.

What this means: the AI recommends whoever is **listed on those few sites** and **has a map profile with reviews**.
These are the first things to fix. All of them are in `marketing/backlinks/backlinks.csv` (priority 1).

## Already done on the website (live)

| What | Why it helps |
|---|---|
| **/catering-kosten**: prices per person, examples, calculator, FAQ | AI answers about cost quote concrete numbers |
| **"Auf einen Blick" box** on every service and occasion page: price, minimum guests, area, lead time, address, phone | A short, quotable summary at the top of each page |
| **/llms.txt**: plain-text overview for AI crawlers (contact, area, menus with prices, key pages) | Easy for AI tools to read; updates itself from the admin data |
| **Business markup**: price range and all menus with prices in Google-readable form; links to Instagram, Facebook and alsole.de | Search engines and AI can confirm the facts and connect the profiles |
| **IndexNow**: the site tells Bing about all pages (first with the next daily run, around 6:00 Berlin time) and about menu/settings changes right away | ChatGPT search and Copilot use Bing's index |
| FAQ markup, preview images, sitemap, AI crawlers allowed | Done earlier |

## Action plan

### This week (about 3 hours)

1. **Google Business Profile**
   - Add the category **"Caterer"** and the service "Catering".
   - Website link: alsolecatering.de for catering.
   - Add 10+ photos (buffet, room, fingerfood).
   - Send me the profile link, so I can add it to the site's business details.
2. **Bing Places for Business** (bingplaces.com): import the Google profile; it's free and takes 10 minutes. Copilot and ChatGPT read Bing's map data.
3. **Bing Webmaster Tools** (bing.com/webmasters): sign in, choose "Import from Google Search Console", then submit `https://www.alsolecatering.de/sitemap.xml`.
4. **Stadt Wedel list:** send the email (template STADT in `marketing/backlinks/email-templates.md`). ChatGPT uses this page as its main source.
5. **trustlocal.de** and **eventbranchenverzeichnis.de**: create profiles. Both are cited by ChatGPT for "Catering Wedel".
6. **Apple Business Connect** (businessconnect.apple.com): claim the business for Apple Maps and Siri.

### Weeks 2–4

7. **Wedding sources ChatGPT uses:** hochzeit-in-schleswig-holstein.de and hochzeits-location.info (list the room with its real capacity), plus geheimtipphamburg.de.
8. **Directories:** Gelbe Seiten / Das Örtliche, Yelp, golocal, 11880, Cylex. Use exactly the same name, address, phone and description everywhere (see backlinks.csv).
9. **Reviews:** after every event, send the Google review link.
   - Ask guests to mention what they had ("Buffet für 60 Gäste", "Hochzeit") – AI repeats these words.
   - Real customers only; no incentives.
10. **"Über uns" facts:** send me the facts listed under "Facts I need" below, and I'll add them to "Über uns" and the event location page.

### Monthly

11. **One helpful article a month** on the site, answering what people ask AI:
    - "Wie viel Essen pro Person beim Buffet?"
    - "Hochzeitscatering planen – Checkliste"
    - "Catering für 50 Personen – was kostet das?"
    - "Fingerfood für Stehempfang – wie viele Stück pro Gast?"
    - I can write them; you check the facts.
12. **Instagram/Facebook:** post events with location words ("Hochzeit in Wedel", "Catering Hamburg") and link to alsolecatering.de.
13. **Check AI answers again** each month with the same two questions, and note who is named and which sources are cited.

## Facts I need from you

Answers to these make the AI answers about you specific. Only real numbers:

- Since when does Al Sole exist (restaurant / catering)?
- Who cooks? Name and background of the chef(s), if you want them public.
- Room: maximum guests seated / standing, terrace, view, parking.
- How many events or caterings per year (roughly)?
- Delivery: free radius, or delivery cost to Hamburg.
- Service staff: price per hour (or "on request").
- Google Business Profile link.
