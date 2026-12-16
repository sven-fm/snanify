# Into the stores: the owner's checklist

Everything the code cannot do for itself. In order: each block needs the one before it.
The listing words are in `app-store.md` (App Store) and `play.md` (Google Play, with the
Data safety walk), the privacy answers in `privacy.md`.

## 1. Accounts, as Newconic

- [x] **Apple Developer Program, as an organisation.** (Approved by 3 December 2026.) Enrol Newconic at
      developer.apple.com with its D-U-N-S number **343316278**. Apple checks the legal
      name against D-U-N-S, so enrol under the name it holds. Note the **Team ID**
      (Membership details, ten characters).
- [x] **Google Play Console, as an organisation.** (Approved by 3 December 2026.) Create the developer account for
      Newconic with the same D-U-N-S number **343316278**, and finish Google's identity and
      organisation verification.
- [x] **App Store Connect API key.** Admin key `AA9W66RNP6`, issuer
      `78d0bf88-df50-46e9-9522-a38f849051ce`, file at `/Users/sven/dev/admin/AuthKey_AA9W66RNP6.p8`
      (outside the repo; Apple lets you download it once, so keep a copy in the password
      manager). `eas.json` submits iOS builds with it.
- [ ] **Expo.** Create an Expo account (an organisation named Newconic) for
      EAS Build and Submit. Then, in `apps/mobile`: `npx eas login`, `npx eas init` (it
      writes the project id into `app.json`; commit it).

## 2. Clerk: the website's own instance

The app signs in through the website's Clerk production instance (`clerk.snanify.com`),
one login for web and app (owner, 14 December 2026). The website's two methods, Google and
the email link, are the app's; Apple shows on iOS only.

- [x] (Done 14 December 2026, on production: Native API on, `snanify://` allowed, Android
      `com.snanify.app` with both fingerprints, iOS `7666DV9ZDC.com.snanify.app`.)
      In Clerk (Vercel, Storage, `clerk-bronze-sail`, Open in Clerk), Native applications:
      turn on **Native API**, and add the Android app (`com.snanify.app`, with the SHA-256
      fingerprints of the Play App Signing key and the EAS upload key, from step 4) and the
      iOS app (team id and `com.snanify.app`). Allow the redirect `snanify://`.
- [x] Self-delete is on in the instance (`delete_self`), so the app's Delete account works.
- [ ] Before an iOS build carries the key: Apple's Services ID and key into Clerk's Apple
      connection, with Apple hidden on the website's sign-in if it should stay Google and the
      email link there. The Android build needs none of it.
- [x] (Done 14 December 2026: production, preview and development.) Copy the publishable key (Vercel's `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `pk_live_`) into
      EAS as `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` (`npx eas env:create`, production). It is
      compiled into the app, so it ships with the next build (1.1.1).
- [x] The backup route verifies with the website's `CLERK_SECRET_KEY`, already on Vercel.

## 3. The database

- [x] (Done 3 December 2026.) Run the three app migrations on production: `0003_calm_kitty_pryde.sql` (the `app`
      schema and its tables), `0004_colossal_the_leader.sql` (the event ids, the
      nullable model) and `0005_polite_juggernaut.sql` (the indexes on events by device
      and devices by account, and the unused email column dropped), in `src/db/migrations`. From the repo root, with
      `vercel env pull .env.local` done: `npx drizzle-kit migrate`. Without them the events
      and backup routes fail and the smart link cannot count clicks.

## 4. Builds, and the link that opens the app

- [ ] `cd apps/mobile && npx eas build --profile development --platform all`. EAS creates
      the signing credentials on first run (let it manage them).
- [ ] Install the development build on a real iPhone (register it with
      `npx eas device:create` first) and a real Android phone.
- [ ] On Vercel, Production, set and redeploy:
  - `APPLE_TEAM_ID`: the Team ID from step 1. It turns on
    `/.well-known/apple-app-site-association`.
  - `ANDROID_CERT_SHA256`: the SHA-256 fingerprints, comma separated: the **upload key**
    (`npx eas credentials`, Android) and, once the app is in Play Console, the **Play App
    Signing key** (Play Console, Test and release, App integrity). It turns on
    `/.well-known/assetlinks.json`.
- [ ] Check both files answer 200 with JSON: `https://www.snanify.com/.well-known/apple-app-site-association`
      and `https://www.snanify.com/.well-known/assetlinks.json`.
- [ ] On both phones, with the app installed, tap `https://www.snanify.com/a?r=test` in a
      WhatsApp chat: it opens the app on the Snan tab. Then `https://www.snanify.com/hi/a`.
      With the app removed, the same link goes to the website's landing until the store
      URLs exist (step 7). iOS caches the association at install: reinstall after changing
      `APPLE_TEAM_ID`. On Android, `adb shell pm get-app-links com.snanify.app` should say
      `verified` for www.snanify.com.

## 5. The checks only a phone can make

The simulator checks wait on two things on this Mac: `sudo xcodebuild -license accept`
(Xcode's licence is not yet accepted, so the iOS simulator and `python3` refuse to run),
and Android Studio with an emulator image installed. The rest need real phones.

- [ ] **The WhatsApp caption on iOS.** Share now, to WhatsApp: the line and the link arrive
      with the image. If WhatsApp on iOS drops the text, record it in `plan.md`.
- [ ] **Notifications.** Turn reminders on, then wait for one: it arrives at the hour, with
      the marigold icon on Android. Reboot an Android phone and check the next one still
      comes.
- [ ] **GPS.** "Use my location" on both: the prompt reads the usage string in the phone's
      language, the approximate fix sets the place, and refusing falls back to the search
      field.
- [ ] **The Patra PNG on the phone.** The sheet draws, saves and shares at 1080 x 1920, in
      both editions, with a Devanagari name on an English phone and a Latin name on a Hindi
      phone, and with five names of sixty characters.
- [ ] **Skia during the mark.** The river and the writing line keep their pace on a mid
      Android phone (no dropped frames you can see), and the mark ends inside its 20
      seconds.
- [ ] **The onboarding keyboard.** On a small phone, every field in setup stays above the
      keyboard, and the press stays reachable.
- [ ] **Dark mode on Android.** The app follows the phone into night (`expo-system-ui` is
      in the build), with no day-coloured flash between screens.
- [ ] **Sign out and delete, with the real Clerk app.** Sign in, sign out: every Patra stays.
      Sign in again, then Settings, Your account, Delete my account: the account is gone
      from Clerk's dashboard, the backup row from `app.backups`, the photograph from Blob,
      and the phone keeps its Patras.
- [ ] **The splash and the icon.** Day and night, both platforms, and the themed icon on
      Android 13 and later.

## 6. Before submitting: two things the stores require

- [x] **Account deletion, in the app.** Apple (guideline 5.1.1(v)) and Google both require
      it. The path: Settings, Your account, Delete my account, then the press on the
      confirm screen. It removes the backup, the photograph, the account row and the Clerk
      user. Name this path in App Review notes and in Google's Data safety answer.
- [ ] **Sign in with Apple token revocation.** Apple asks that deleting an account revokes
      its Sign in with Apple token. Check in Clerk's Apple connection that deleting the user
      revokes it; if Clerk does not, it needs a task.
- [x] **The web deletion page Google asks for.** `https://www.snanify.com/privacy#app-delete`
      (3 December 2026): deletion without the app, by email from the account's address, done
      within a month. That URL goes into Data safety.
- [x] **The privacy policy's app section.** `/privacy#app`, `#app-account` and `#app-delete`,
      in both locales (3 December 2026), written from `privacy.md`.

## 7. Submit

- [x] App Store Connect, filled through the API on 3 December 2026 (`asc/push.mjs`): the
      listing in en-US, en-GB, en-CA, en-AU and hi, the twenty screenshots, the categories,
      the age rating (4+), free, every territory but mainland China, the copyright, the
      content rights, the review notes, build 7 attached.
- [x] **App Privacy**, in App Store Connect (Apple keeps it out of the API): answered from
      `privacy.md` and published, 3 December 2026.
- [x] **App Review contact** set, and 1.0 (build 7) **submitted for review** on 3 December
      2026 with `asc/submit.mjs`: Waiting for Review.
- [x] `npx eas build --profile production --platform ios`, then `npx eas submit -p ios`
      into **TestFlight**. (Build 7, 3 December 2026.) Test there first, internal testers.
- [ ] Google Play, version 1.1.0: the eight steps in section 8, in order.
- [ ] Once each store has a public listing, set on Vercel, Production, and redeploy:
  - `APP_STORE_URL`: `https://apps.apple.com/app/id<the App Store id>`
  - `PLAY_STORE_URL`: `https://play.google.com/store/apps/details?id=com.snanify.app`
  The smart link then sends a phone without the app to its store, and Android passes the
  share's ref on to the Install Referrer.

## 8. Google Play, version 1.1.0

Every word to paste is in `play.md`, every graphic in `play/`. In this order: Play refuses a
release until the store listing and every App content form are complete.

- [x] (Steps 1 to 6 done 14 December 2026: 1.1.0 (5) is available to internal testers, list
      "Snanify internal", opt-in link `https://play.google.com/apps/internaltest/4699829493550663946`.
      Trader status: applies, no terms link. Ratings: Everyone, PEGI 3, USK all ages, 3+.
      Play App Signing key SHA-256 `51:79:E6:D9:F8:AA:FD:1A:DE:02:3D:BE:B7:4C:3B:79:1E:64:E8:2C:38:04:98:B8:75:11:AE:9F:EF:66:2E:B7`.
      The build carries no `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`, so accounts are off in it.)
- [x] **Create the app**, signed in to Play Console as the Newconic developer account: Home,
      Create app. Name `Snanify: Ganga Snan & Panchang`, default language English (United
      States), App, Free, the two declarations ticked (`play.md`, section 1).
- [x] **Paste the listing** from `play.md`, section 2: Grow users, Store presence, Main store
      listing. The en-US name, short and full description; then Add translations, Hindi
      (hi-IN), and the hi-IN three. Then Store settings (section 3): Lifestyle, the tags, the
      contact email, the website.
- [x] **Upload the graphics** from `apps/mobile/store/play/`: `icon-512.png` as the app icon,
      `feature-en.png` and `feature-hi.png` as each language's feature graphic, and the eight
      phone screenshots of each language from `play/screens/en/` and `play/screens/hi/`, in
      their numbered order. (They redraw with `node apps/mobile/store/screens/play.mjs` and
      `feature.mjs`.)
- [x] **Data safety** (Policy and programs, App content), from `play.md`'s Data safety
      section: the overview answers, the delete account URL
      `https://www.snanify.com/privacy#app-delete`, the nine data types as collected and not
      shared, every other type answered no. Before answering the Advertising ID form, look at
      the AAB's permissions (step 6) for `AD_ID`.
- [x] **Content rating**: the IARC questionnaire with the answers in `play.md` (All Other
      App Types, no to everything); expect Everyone and PEGI 3.
- [x] **Target audience**: 18 and over only, no appeal to children. Then the rest of App
      content from `play.md`, section 4: privacy policy, app access (everything open without
      an account), ads (none), news (no), COVID-19 (no), government (no), financial features
      (none), health (none), advertising ID.
- [x] **The first AAB, by hand, to Internal testing.** Google takes an app's first upload only
      in the console. The 1.1.0 file is `apps/mobile/dist/snanify-1.1.0-e05450c.aab` (versionCode
      5). Later ones: `cd apps/mobile && npx eas build --local --profile production --platform
      android`, since the cloud build passes the free plan's 45 minutes (EAS keeps the upload
      key and raises the version code itself). Then Test and release, Testing, Internal testing, Create new release.
      Accept Play App Signing when asked (Google holds the signing key, EAS the upload key),
      upload the `.aab`, paste the release notes from `play.md`, section 5, add the testers'
      list (the owner's Google accounts), and roll it out to internal. Install it on a real
      Android phone from the testers' link and run section 5's phone checks there.
- [x] (Done 14 December 2026: `eas-submit@snanify.iam.gserviceaccount.com` in the Snanify
      Cloud project, key creation allowed for that project only, release to testing tracks for
      Snanify in Play, the key at `~/.config/snanify/play-service-account.json` on the owner's
      Mac, read by `eas.json` through `$HOME`; a Play API edit opened and deleted cleanly.)
      **A service account for `eas submit`**, so every later build goes up without the
      console. In Google Cloud (a project for Newconic), create a service account, turn on
      the Google Play Android Developer API, and download its JSON key. In Play Console,
      Users and permissions, invite the service account's email with the Release permissions
      for Snanify. Give the key to EAS, outside the repo: `npx eas credentials -p android`,
      Google Service Account, upload the JSON. From then on `npx eas submit -p android` sends
      each build to Internal testing as a draft (`eas.json`).
- [ ] (14 December 2026: `ANDROID_CERT_SHA256` set on Production with both keys and redeployed;
      `assetlinks.json` answers 200 with both. Left: `pm get-app-links` on the phone, and the
      Android app in Clerk's Native applications, section 2.)
      **The Play App Signing fingerprint on Vercel.** Play Console, Test and release, App
      integrity, App signing: copy the **app signing key certificate** SHA-256. On Vercel,
      Production, set `ANDROID_CERT_SHA256` to it and the upload key's SHA-256
      (`npx eas credentials -p android`), comma separated, and redeploy. Check
      `https://www.snanify.com/.well-known/assetlinks.json` answers 200 with both, then on the
      phone with the store's build: `adb shell pm get-app-links com.snanify.app` says
      `verified`. Add the app signing key's SHA-1 (same page) to the Android OAuth client of the Clerk
      Google connection (section 2), or Google sign-in fails on the store's build.
