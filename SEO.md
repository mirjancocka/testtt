# Snapsolve: SEO keyword research (US, Google, DataForSEO, Dec 2026)

Volumes are average monthly US Google searches over the last 12 months. KD = keyword difficulty (0–100):
under 20 is realistic for a new site within months, 20–40 needs good pages plus some links,
and 50+ is for established domains. CPC is what advertisers pay per click, a sign of buyer intent.

## 1. What the data says

1. **The head terms are huge but out of reach for now.** "math solver" gets 6.1M searches (KD 54),
   and "math ai" 135k. Photomath, Gauth, Symbolab and Microsoft own them.
2. **The niche Snapsolve fits is big and affordable:**
   "ai homework helper" 60,500 (KD 53, CPC $3.69, *commercial* intent),
   "photo / picture math solver" 22,200, "math solver with steps" 9,900 (KD 51),
   "homework scanner" 6,600 (KD 45, **+49 % year on year**).
3. **Chemistry and physics are the gap.** Every competitor is "math first".
   These searches are almost uncontested:
   | Keyword | Volume | KD |
   |---|---:|---:|
   | balance chemical equations | 22,200 | n/a |
   | chemical equation balancer | 9,900 | **9** |
   | chemistry ai | 8,100 | 21 |
   | physics ai | 5,400 | 26 |
   | chemistry solver | 1,300 | **15** |
   | physics solver | 1,300 | **3** |
   | stoichiometry calculator | 1,000 | n/a |
   | ai chemistry solver | 720 | **12** |
   | chemistry homework help | 480 | **10** (+83 % yoy) |
   | physics problem solver | 480 | **6** |
   | ai physics solver | 390 | 20 |
   | physics homework help | 320 | **2** (+85 % yoy) |
4. **Specific math solvers are winnable** with one page each:
   system of equations solver 18,100 (KD 16) · quadratic equation solver 14,800 (KD 20) ·
   word problem solver 8,100 (KD 18) · geometry solver 1,900 (KD 7) · precalculus solver 170 (KD 12) ·
   trig solver 590 (KD 27) · derivative calculator 49,500 (KD 25) · integral calculator 74,000 (KD 28).
5. **"Alternative" searches are small but convert well:** apps like gauth 170 (KD 17) ·
   gauth alternative 110 (KD 7) · photomath alternative 40 (KD 5) · best ai for homework 880 (KD 24, **+30 % yoy**).
   Searchers for competitor brands are large (gauth 301k, photomath 49.5k, mathway 246k, brainly 49.5k)
   but navigational: we can't rank for the brand itself, only for "X alternative" / "X vs".
6. **Seasonality is extreme:** searches drop 70–90 % in July and peak Sept–Oct and Jan–Mar.
   Publish pages by **August** so they are indexed before the back-to-school peak.
7. **Warning:** most homework keywords are down 30–80 % year on year as students ask ChatGPT
   and other assistants directly. So SEO alone is not enough. Pages must also be quotable by AI
   assistants (clear Q&A, real worked examples), and the app stores matter more than ever.
8. The "algebra solver" and "calculus solver" figures (135k, with spikes to 450k and +2,400 % yoy)
   look like a data anomaly. Don't plan on them.

## 2. Domain (biggest single SEO lever)

`fitcv-33.vercel.app` can't build authority. Free right now: **snapsolve.app** (best fit for an app)
and **snapsolve.io**. snapsolve.com is for sale at about $8,926. No live US trademark is close to
"Snapsolve". After buying, add it in Vercel → Domains, then update Supabase URLs and Kwop `/connect`.

## 3. Page plan (one keyword cluster per page)

| Priority | Page (URL) | Main keyword | Supporting keywords | Monthly volume |
|---|---|---|---|---:|
| 1 | `/` (landing) | ai homework helper | homework help, homework ai, homework scanner, photo math solver, math solver with steps | ~200k |
| 2 | `/chemistry` | chemistry solver | chemistry ai, ai chemistry solver, chemistry homework help, balance chemical equations | ~33k |
| 3 | `/chemical-equation-balancer` (free tool) | chemical equation balancer | balance chemical equations, stoichiometry calculator | ~33k |
| 4 | `/physics` | physics solver | physics ai, ai physics solver, physics problem solver, physics homework help | ~8k |
| 5 | `/math/systems-of-equations` | system of equations solver | — | 18k |
| 6 | `/math/quadratic-equations` | quadratic equation solver | quadratic equation (90k, info) | 15k+ |
| 7 | `/math/word-problems` | word problem solver | — | 8k |
| 8 | `/math/geometry` | geometry solver | — | 2k |
| 9 | `/vs/gauth`, `/vs/photomath` | gauth alternative, photomath alternative | apps like gauth, apps like photomath, best ai for homework | ~1.3k |
| 10 | `/app` (store download page) | homework helper app | homework help app, best homework app | ~9k |

Each subject page: H1 with the keyword, a live "Try it" box (the same uploader as the hero),
3 real worked examples solved by Snapsolve (step 1 visible, more steps on unlock), and a short FAQ.
That is real product content, not thin SEO text.

## 4. Quick wins on the current landing page

- Title: `Snapsolve: AI Homework Helper, Photo Math Solver with Steps` (keeps both top clusters).
- Meta description: `Snap your homework: Snapsolve's AI homework helper solves math, chemistry and physics from a photo, with every step explained in plain words.`
- Add `sitemap.xml` + `robots.txt` (both missing today) and `SoftwareApplication` + `FAQPage` structured data.
- Mention "chemistry" and "physics" in the hero sub-line: it's the gap competitors leave open.

## 5. App Store keywords (from the same data)

Subtitle `AI Homework Helper & Solver`. Keywords field:
`homework,math,solver,scanner,chemistry,physics,algebra,steps,tutor,calculus,geometry,equation`.
