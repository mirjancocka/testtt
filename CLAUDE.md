# Snapsolve — project memory

Snap your homework, get the steps. One photo of the exercise → the answer and every step explained.
Full owner brief: `KWOP-BUILD.md` (gitignored: it holds the Kwop key). Follow it; this file records the decisions.

## Step 0 — Market research (US, Dec 2026)
Sources: App Store listings, Adapty paywall library, third-party reviews (no official pricing pages found).

| App | Landing / first screen | Sign-up | First result | Paywall | Plans |
|---|---|---|---|---|---|
| AnswersAi – Snap & Solve | "Snap & Solve": camera is the first screen | after first snap | snap → answer in seconds | hard paywall right after first answer preview | ~$14.99/mo (promo $12.99), yearly ~$39.99–119.99 |
| Answer.AI (Answer AI Lab) | "Your AI tutor": photo or type a question | email/Google/Apple | photo → step-by-step | soft: free quota then Pro | Pro $9.99/mo, yearly $71.90–99.99, "unlimited" |
| Gauth (ByteDance) | camera first, "AI study companion" | optional at start | photo → answer, steps partly locked | steps / "explain" behind Gauth Plus | $11.99/mo, $31.99/quarter, $99.99/yr |
| Photomath (benchmark) | camera first | none for basics | free answer, animated steps | "Plus" for textbook solutions & deeper steps | $9.99/mo, $69.99/yr |

Model picked for structure & flow: **Gauth** — the camera IS the product, the answer shows immediately, and
the detailed steps are what is locked. That matches Kwop's try-first funnel exactly. Never copy brand/text/images.

## Step 0b — Blueprint

- **RESULT**: "your solution" (button: "Solve my homework"; creating screen: "Solving your exercise…";
  paywall: "Your solution is ready."; notifications: "Your solution is ready").
- **Funnel type**: TRY FIRST. A student with a stuck exercise wants proof in seconds; a photo is one tap on a phone.
- **Hero (first 10 s)**: title "I did my homework in 10 minutes." (second line grey gradient: "Snap it. Get every step.").
  Under it a big notebook-page drop zone: "Snap your exercise" (opens the camera on phones, file picker on desktop)
  + "Try an example" chips (Algebra · Chemistry · Physics) that run the real engine on a bundled exercise image.
- **Screens in order**
  1. Landing hero → photo picked.
  2. Solving (≥3 s, real Gemini call): scan line over their photo, points on the detected exercise, progress ring 0→99 %.
     Steps tick: "Reading your exercise" → "Spotting the subject" → "Picking the method" → "Working it out" → "Checking the answer".
  3. Teaser (in place on the landing page): their photo + subject chip in clear; the final answer is shown blurred under a lock (never sent to the browser before paying)
     (one insight: "Topic: solving a quadratic · 5 steps"); step 1 in clear; steps 2…n blurred under a lock.
  4. "Show me every step" → sign-up sheet "Save your solution" (Google first, email+password).
  5. Right after sign-up: 2 quick one-tap questions «To make it yours: …» (grade level; what you need: understand / check / cram for a test).
  6. Paywall sheet over the blurred steps: "Your solution is ready." + personal line "For your Algebra 2 test: every step, in plain words."
  7. Checkout sheet (Whop embedded) → unlock film → steps unblur.
  After paying: remaining quiz questions (subjects you take, how you like explanations) tune the explanations.
- **Unlock button**: "Show me every step". Sticky bar after ✕: "Show me every step · $0.40 / day".
- **Plans' units**: solves a month, "Explain again" rewrites, practice exercises, history by subject. Quotas set in Step 0c (below).
- **Magic moment on the landing page**: the live product in the hero + a phone frame showing a solution unfolding (VSL).
- **Visual direction** "calm focus":
  - Paper off-white `#FAF8F3`, ink `#111111` (brand, used for main buttons and text), indigo accent `#4F46E5`,
    highlighter yellow `#FDE047` (answer emphasis), soft rule lines `#E7E3D8`; dark sections `#0B0B0F`.
  - Fonts: Plus Jakarta Sans (UI & headings), JetBrains Mono (labels, math, [ BRACKET LABELS ]).
  - Signature elements: (1) notebook-ruled cards with a red margin line, (2) highlighter swipe animating behind key words
    and the final answer, (3) the scan frame — corner brackets + sweeping line over the photo.

## Step 0c — Plans & quotas (owner chose option B, saved in Kwop)
Prices are read from `GET KWOP_API` at runtime — never hardcoded. Ids: Basic 2989, Pro 2990, Plus 2991.

| Plan | Monthly | Yearly (−20 %) | Tag | Quotas per billing period (server-counted) |
|---|---|---|---|---|
| Basic | $7.99 ($0.27/day) | $77 | "For a quick check" | 30 solves, 30 "Explain again"; no Practice, history 7 days |
| Pro ★ Most popular | $11.99 ($0.40/day) | $115 | "For every homework night" | 150 solves, 150 "Explain again", 100 practice, history by subject forever |
| Plus | $19.99 ($0.67/day) | $192 | "For finals season" | 500 solves, 500 "Explain again", 400 practice, priority support |
Free (no plan): 3 solves/day per device & IP without account (teaser only; steps 2..n locked).

## AI
`lib/ai.ts` → Gemini `gemini-3.8-flash`, hedged: if it has not answered in 4 s, `gemini-3.5-flash` starts too and the first answer wins (3.8 often hangs under load on Vercel); `gemini-3.5-flash-lite` is the last resort. Low thinking for speed.
Key in `.env.local` (`GEMINI_API_KEY`), never committed.

## Kwop API (server only, `KWOP_API` env var)
GET / → plans; POST /checkout; POST /confirm; GET /plan?email=; POST /cancel; POST /event; POST /connect.
Helper `lib/kwop.ts` (`getPlan` cached 60 s). Never hardcode prices or plan ids. `k` param → cookie `kwop_k` (30 d).

## Verification loop
After each feature: run it, Playwright screenshots at 390×844 and 1440×900 (`scripts/shot.mjs`), look at them,
zero console errors, fix, 3 passes, commit. E2E: `tests/e2e.spec.ts`.

## Decisions
- Next 16: `proxy.ts` (not middleware), `cacheComponents: false`; the "/"→"/solve" redirect for logged-in users lives in proxy.ts.
- Paid content never reaches the browser: column grants on `solves` + `toView(row, unlocked)` strips steps 2..n and the answer.
- Quotas counted server-side with `bump_usage` / `bump_anon` (security definer, execute only for service role).
- E2E `tests/e2e.spec.ts` (phone + desktop): landing → example solve → sign-up → quiz → paywall → Whop embed visible.

## Environment notes
- Built in a Claude Code cloud session; work is committed to branch `claude/epic-cerf-4whm9t` of the git repo.
- Dev server in the cloud container needs `NODE_USE_ENV_PROXY=1 npm run dev` (Node fetch through the proxy).

## Production
- Vercel project `fitcv-33` → main domain https://www.snapsolve.info (NEXT_PUBLIC_SITE_URL; snapsolve.info and fitcv-33.vercel.app 301 to it via Vercel/proxy.ts) (deploy: `npx vercel deploy --prod --yes --token <any>`; the cloud proxy injects the real token).
- Supabase site_url + redirect allow list point to it; Kwop connected with url https://www.snapsolve.info (`POST /connect` ok, https://kwop.io/fitcv-33/app → app).
- Security pass done: RLS probed with two users, no secrets in live JS, every API route rejects anon/bad input, paid routes 402 for free.
- Coming soon: Google sign-in (needs the owner's Google OAuth Client ID + secret, then `NEXT_PUBLIC_GOOGLE_ENABLED=1`).

## Kwop rules (premium build, Dec 2026: these replace older rules on the same topics)
Why: each rule made money for Kwop's own SaaS. Follow them literally; HOW they look is Snapsolve's own.
1. Landing sells the RESULT ("your solution"), never the price: no plans, prices or "Pricing" link on public pages.
2. One action everywhere: "Solve my homework" → straight into the hero's drop zone (#try).
3. Value before any price or form: the hero IS the product (try first, ≤3 taps, no account).
3b. Make it theirs: right after sign-up 2 one-tap questions ("To make it yours: …" grade, need); the rest after paying; answers change the explanations and the paywall quotes one ("For your Algebra 2 test: …").
4. Sign-up in one tap at the moment they want to keep/unlock: Google first (hidden until it works, never broken), email+password, no confirmation, no card; the anonymous try is attached at sign-up (/api/claim). Anonymous tries capped server-side (3/day per device and IP).
5. Aha = watching THEIR solve being made: 5 named steps, % to 99, real Gemini call ≥3 s, hold at 99 %, retry once, then "Try again".
6. Paywall at the peak, over their own solution: photo + subject + step 1 clear, answer and steps 2..n blurred (never sent), button "Show me every step".
7. Prices per day big ("$0.40 / day"), month small; per_day comes from KWOP_API.
8. Checkout inside the page: Whop embed in a sheet over the paywall (POST KWOP_API/checkout → embed/ref/fallback_url; 2 s / 15 s fallbacks; ✕ destroys it). 409 payments_off → "Payments open in a moment. Your solution is saved."
9. Three plans that climb (quotas in Step 0c); a finished quota or a locked part shows the NEXT plan only (upgrade sheet), upgrade → KWOP_API/cancel with except_ref.
10. Phones first (390 px), then desktop.
11. Everything real: real accounts, engine, checkout. No placeholder, no dead button, no "coming soon" in the funnel.
12. No dead ends; returning visitors land where they stopped (logged-in "/" → /solve).
13. Honest: no fake reviews/counts/logos/countdowns; the hero count shows only a real DB count (≥500 solves).
Premium: motion VSL (7 scenes, 30 s, HTML/CSS, slow camera move + crossfades, muted autoplay, loops like a video; VSL.md voice-over; public/vsl.mp4 replaces it), how-it-works phone frames, feature loops, comparison table, FAQ, sticky phone CTA, scroll reveals (14 px, 0.5 s, cubic-bezier(.22,.8,.24,1), 60 ms stagger), count-ups (1.3 s), unlock film (3 scenes, skippable), share image per solution (next/og, /p/[id]), dark mode in the app, Lighthouse 95+ on "/".
Kit: floating top bar (radius 24, ≤980 px, blur), main pill 60–68 px with breathing glow (3.6 s) and nudging arrow (2.6 s), press 95.5 %; mono [ BRACKET ] labels; titles −0.04em / 1.02 with grey-gradient second line; light paper sections alternating with dark #0B0B0F ones (our "calm focus" direction replaces the kit's black hero: paper hero with dot grid + indigo glow); footer giant faded wordmark (13 %).
Kwop: flow.js only on public pages (landing, sign-up, log-in), "visit analytics by Kwop" in /privacy; `k` → cookie kwop_k → profiles.kwop_k → sent on every checkout; events signup / onboarding_done / aha / paywall_view / feature_used via `track()`.

## Premium audit (Dec 11, 2026): gaps checklist
- [x] No prices/Pricing link on the landing page or subject pages
- [x] One action "Solve my homework" everywhere, leads to #try
- [x] Try-first hero with real engine + examples; teaser in place
- [x] Solving screen: 5 steps, % to 99, scan over their photo, retry once
- [x] Locked solution: step 1 clear, rest blurred and never sent to the browser
- [x] Sign-up sheet "Save your solution", email+password, no confirmation; anonymous solve claimed
- [ ] Google sign-in: waiting for the owner's OAuth Client ID + secret (button hidden until then)
- [x] 2 quiz questions after sign-up, rest after paying; paywall quotes the answer
- [x] Paywall: per-day prices, Monthly/Yearly −20 %, Most popular = Pro, FAQ, "Pick up where you left off", sticky bar after ✕
- [x] Whop checkout embedded in a sheet, fallbacks, payments_off message
- [x] Unlock film + unblur; /dashboard?paid=1&ref= confirm path
- [x] Quotas server-side, upgrade sheet shows next plan only, except_ref cancel
- [x] Billing: plan, renewal, change plan, cancel in 2 taps
- [x] Explainer film (video/, html-explainer-video engine: film.html/js/css + looks/snapsolve.css; muted, type-led, draft clock + holds.py; 34 s) → public/vsl.mp4 (16:9, desktop) + public/vsl-square.mp4 (1:1, phones) + .jpg posters; LazyVsl plays it, Vsl.tsx is the fallback. Re-render: `node video/engine/render.mjs video/film.html --whole --fps 30 --scale 1 --shape 16:9|1:1 --out …`, then ffmpeg crf 25. Motion VSL + VSL.md; how-it-works frames; feature loops; comparison; FAQ; sticky CTA; footer wordmark
- [x] Share image + Share button per solution
- [x] prefers-reduced-motion respected (CSS + useReducedMotion)
- [~] Lighthouse mobile 95+ on "/": was 91 live, now 93–97 live (LCP 2.0 s); what is left is Kwop flow.js + hydration. Fixed: animation engine lazy-loaded (LazyMotion `m`), count-up without the engine, title font `display: optional`
- [x] SEO: own title/description/canonical per public page, private screens noindex, sitemap generated from routes, IndexNow on each production build
