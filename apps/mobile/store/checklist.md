# Into the stores: the owner's checklist

Everything the code cannot do for itself. In order: each block needs the one before it.
The listing words are in `listing.md`, the privacy answers in `privacy.md`.

## 1. Accounts, as Newconic

- [x] **Apple Developer Program, as an organisation.** (Approved by 3 December 2026.) Enrol Newconic at
      developer.apple.com with its D-U-N-S number **343316278**. Apple checks the legal
      name against D-U-N-S, so enrol under the name it holds. Note the **Team ID**
      (Membership details, ten characters).
- [x] **Google Play Console, as an organisation.** (Approved by 3 December 2026.) Create the developer account for
      Newconic with the same D-U-N-S number **343316278**, and finish Google's identity and
      organisation verification.
- [x] **App Store Connect API key.** Admin key `AA9W66RNP6`, issuer
      `78d0bf88-df50-46e9-9522-a38f849051ce`, file at `/Users/sven/dev/AuthKey_AA9W66RNP6.p8`
      (outside the repo; Apple lets you download it once, so keep a copy in the password
      manager). `eas.json` submits iOS builds with it.
- [ ] **Expo.** Create an Expo account (an organisation named Newconic) for
      EAS Build and Submit. Then, in `apps/mobile`: `npx eas login`, `npx eas init` (it
      writes the project id into `app.json`; commit it).

## 2. The app's own Clerk application

The app signs in through a **second Clerk application**, never the website's.

- [ ] In Clerk, create the application. Sign-up fields: **email address only** (no phone,
      no username, no password; email verification by code). Social connections: **Apple**
      and **Google**, both on.
- [ ] Apple: register a Services ID and a Sign in with Apple key under the Apple team, and
      enter them in Clerk's Apple connection (Clerk's dashboard lists the fields). Add the
      bundle id `com.snanify.app` as the native app.
- [ ] Google: create OAuth client ids for iOS and Android (`com.snanify.app`, with the
      Android certificate fingerprints from step 4) and enter them in Clerk's Google
      connection.
- [ ] Under Native applications in Clerk, allow the app's redirect (`snanify://`).
- [ ] Under User and authentication, Account settings (or Restrictions), turn on **users
      can delete their own account**. The app's Delete account calls Clerk's own delete,
      and Clerk refuses it while this is off.
- [ ] Copy the keys:
  - `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`: into EAS (`npx eas env:create`, for the
    development, preview and production environments). It is compiled into the app.
  - `CLERK_APP_SECRET_KEY`: into Vercel, Production. Until it is set, the backup route
    answers 503 and the app keeps the account card hidden.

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
- [ ] **App Privacy**, in App Store Connect (Apple keeps it out of the API): answer it from
      `privacy.md`, then Publish.
- [ ] **App Review contact**: first and last name, phone and email, on the 1.0 page under
      App Review Information. Then submit for review (or ask Claude to, with
      `asc/submit.mjs`).
- [x] `npx eas build --profile production --platform ios`, then `npx eas submit -p ios`
      into **TestFlight**. (Build 7, 3 December 2026.) Test there first, internal testers.
- [ ] Play Console: create the app, fill the store listing from `listing.md` and Data safety
      from `privacy.md`, the content rating questionnaire, the target audience (adults).
      Phone screenshots and a 1024 x 500 feature graphic.
- [ ] `npx eas build --profile production --platform android`. Upload the first AAB by hand
      to the **internal testing** track (Google requires the first upload in the console);
      after that, `npx eas submit -p android` sends to internal as a draft (`eas.json`).
- [ ] Add the Play App Signing fingerprint to `ANDROID_CERT_SHA256` (step 4) and redeploy.
- [ ] Once each store has a public listing, set on Vercel, Production, and redeploy:
  - `APP_STORE_URL`: `https://apps.apple.com/app/id<the App Store id>`
  - `PLAY_STORE_URL`: `https://play.google.com/store/apps/details?id=com.snanify.app`
  The smart link then sends a phone without the app to its store, and Android passes the
  share's ref on to the Install Referrer.
