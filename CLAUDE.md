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
- Vercel project `fitcv-33` → https://fitcv-33.vercel.app (deploy: `npx vercel deploy --prod --yes --token <any>`; the cloud proxy injects the real token).
- Supabase site_url + redirect allow list point to it; Kwop connected (`POST /connect` ok, https://kwop.io/fitcv-33/app → app).
- Security pass done: RLS probed with two users, no secrets in live JS, every API route rejects anon/bad input, paid routes 402 for free.
- Coming soon: Google sign-in (needs the owner's Google OAuth Client ID + secret, then `NEXT_PUBLIC_GOOGLE_ENABLED=1`).
