# Snapsolve on the App Store and Google Play

The store apps are a native shell (Capacitor) around the live site https://fitcv-33.vercel.app,
plus native powers: camera sheet, haptics, splash screen, offline screen. Every website deploy
updates the apps instantly; a new store build is only needed when native code or icons change.

- App id (both stores): `com.snapsolve.homework` (permanent once uploaded: change it in
  `capacitor.config.ts` + `android/app/build.gradle` before the first upload if you want another).
- Subscribing: the app's "Continue" button opens the website, already logged in (one-time link,
  `/api/app/handoff`), on the plans page with the chosen plan selected. Payment happens on the
  website through Whop/Kwop. When the student comes back to the app, it re-checks the plan and
  plays the unlock film.

## Files

| What | Where |
|---|---|
| Google Play bundle (upload this) | `android/app/build/outputs/bundle/release/app-release.aab` |
| Test APK (install on any Android phone) | `android/app/build/outputs/apk/release/app-release.apk` |
| Upload key (KEEP SAFE, never commit) | `android/keys/snapsolve-upload.jks` + `android/keys/keystore.properties` |
| Screenshots | `mobile/store/ios-*.png` (1320×2868), `mobile/store/android-*.png` (1080×2340) |
| Play feature graphic | `mobile/store/play-feature-graphic.png` (1024×500) |
| Icons / splash sources | `assets/` (regenerate: `node scripts/make-app-assets.mjs` then `npx capacitor-assets generate`) |

## Store listing (both stores)

- **Name**: Snapsolve: Homework Helper
- **Subtitle (iOS, 30 chars)**: Snap it. Get every step.
- **Short description (Play, 80 chars)**: Snap your homework and get the answer with every step explained in plain words.
- **Category**: Education
- **Keywords (iOS)**: homework,math,solver,algebra,chemistry,physics,steps,tutor,study,calculus,photo,scan
- **Description**:

  Stuck on an exercise at 11 PM? Snap it.

  Snapsolve reads the exercise from your photo, finds the method, and shows you the answer
  with every step explained in plain words, so you actually get it for the test.

  • Snap any exercise: algebra, geometry, calculus, chemistry, physics
  • Every step, in plain words, with the math written properly
  • "Explain again": a step still doesn't click? Get it explained simpler
  • Practice: a similar exercise to try on your own
  • History by subject, so your notes are always there before a test

  Try it free: your first solutions show the first step and the method.
  Unlock every step with a subscription (Basic, Pro or Plus), managed on our website.

- **Support URL**: https://fitcv-33.vercel.app
- **Privacy policy URL**: https://fitcv-33.vercel.app/privacy
- **Terms**: https://fitcv-33.vercel.app/terms
- **Age rating**: 12+ (iOS) / Teen (Play questionnaire: no violence, no user-to-user chat,
  AI-generated content = yes). It is not a "Made for Kids" app (users must be 13+).

## Privacy answers (App Privacy / Data safety)

| Data | Collected | Linked to the user | Why |
|---|---|---|---|
| Email address | yes | yes | account |
| Photos (the exercise photos the user picks) | yes | yes | app functionality (solving) |
| Product interaction (solves, usage counts) | yes | yes | app functionality, quotas |
| Purchase history | yes (on the website, via Whop/Kwop) | yes | subscription status |
No tracking across apps, no ads, no data sold. Data is encrypted in transit; users can delete
their account (Account → Delete my account), which deletes their data.

## Google Play: step by step

1. Create the developer account ($25): https://play.google.com/console/signup (verify identity).
2. Create app → name "Snapsolve: Homework Helper", App, Free, accept the declarations.
3. Fill "App content": privacy policy URL, ads = no, app access = give a test login
   (email + password of a test account), content rating questionnaire, target audience 13+,
   data safety (table above), government/financial features = no.
4. Store listing: texts above, icon `android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png`
   (or `assets/icon-only.png` resized to 512×512), feature graphic, the 4 `android-*` screenshots.
5. Testing → Closed testing → create a track → upload `app-release.aab`. Google Play App Signing:
   accept (Google keeps the app key; ours is only the upload key).
6. New personal accounts: 12 testers for 14 days in closed testing, then apply for production.
7. Payments policy: subscriptions are sold on the website. In the US, Play allows linking to
   an external offer (enrol in the "external offers" programme in Play Console if Google asks).
   Outside the US, if a reviewer objects, switch the app to "subscribe on the website" only.

## Apple App Store: step by step

iOS apps can only be built on macOS with Xcode. Two ways:

**A. On a Mac (simplest if you have one)**
1. Install Xcode from the Mac App Store. Copy this project, run `npm ci`, then
   `npx cap sync ios` and `npx cap open ios`.
2. In Xcode: select the "App" target → Signing & Capabilities → your Apple team.
3. Product → Archive → Distribute App → App Store Connect → Upload.

**B. Without a Mac: Codemagic (cloud Macs, free tier)**
1. Sign up at https://codemagic.io with your email, add this repository.
2. Teams → Integrations → App Store Connect: add an App Store Connect API key
   (App Store Connect → Users and Access → Integrations → Keys).
3. Start the `ios-release` workflow from `codemagic.yaml`: it builds, signs and uploads to TestFlight.

Then in App Store Connect: create the app (bundle id `com.snapsolve.homework`), fill the listing
(texts above, the 4 `ios-*` screenshots, privacy answers), pick the build, submit for review.
Review notes to paste:
> Snapsolve solves homework from a photo. Test account: <email> / <password>.
> Subscriptions are sold on our website (US storefront external purchase link). The app is free
> to download; the free tier shows the first step of every solution.

Apple guideline 4.2 (minimum functionality): the app uses the native camera sheet, haptics and
an offline screen, which is what reviewers look for in web-based apps. If Apple asks for more,
the next native features to add are push notifications ("Your solution is ready") and a share extension.

## New store build (when native code or icons change)

```bash
npx -y node@24 node_modules/@capacitor/cli/bin/capacitor sync
cd android && ./gradlew bundleRelease
```
Bump `versionCode` (+1) and `versionName` in `android/app/build.gradle` (and the version in Xcode)
before each upload.
