# Snanify, free on iOS and Android

28 October 2026. The owner's decisions from the brainstorm, and the calls left to the builder.
Approved mockups: `docs/design/app-mockups/` (`01-nav-options.html`, option C chosen;
`02-tabs.html`, with two changes: the Patras rows drop the morning seal and show a share state
instead, and the mark's press reads "Share now", not "Send it to the family").

## Intent

Snanify stops selling the snan on the web and becomes **two free phone apps**, iOS and Android.
The snan, the Sankalp Patra and the muhurat reminders all live in the app. The goal is reach:
every finished snan makes a Patra, the Patra goes into a family WhatsApp group, and the people in
that group install the app to do their own. Money comes later, from ads, once there is an audience.

Why free: a price in front of a three-minute practice stops the share loop at the first person.
The share is the growth channel, so nothing may stand between the first open and the first Patra.

## Goals

1. Someone taps a WhatsApp link, installs, and finishes their first snan in a few minutes,
   with no account and no payment.
2. Every finished snan ends on one press that shares the Patra to WhatsApp with a link that
   installs the app.
3. Muhurat reminders bring them back for the second session, without email.
4. The app looks as good as the website: the same design language, made native.

## Non-goals (for this project)

- Ads. No ad SDK ships now. Monetisation is a later project.
- Payments of any kind inside the app.
- New locales beyond English and Hindi.
- Changing snanify.com right now (see "The website").

## Anti-goals: a failure even if it works

- Anything that sells, or an ad, inside the three minutes or on the Patra. When ads arrive they
  live outside the sitting and off the sheet. This holds now in the layout: leave no ad slot in
  the sitting or the Patra.
- A sign-in, setup wall or permission prompt standing between install and the first snan, beyond
  what the snan needs.
- Breaking the two rules in `CLAUDE.md`: never claim a physical rite happened, never promise a
  spiritual outcome. The voice rules (no negative constructions, no em dashes, no coined names,
  no apologetics) apply to every string in the app.
- A fabricated river figure, panchang time or statistic.

## The first open

1. **Location.** Ask for an approximate location. Two ways, on one screen: type a city (search
   over a city list), or one tap to use the phone's location (approximate precision is enough).
   It drives the distance to the water, local times and the reminders.
2. **The water.** Pick one of the six.
3. **The sheet.** Pick a prayer, add names (up to five, as today), add a photo if they want to.
4. **The sankalp.** Example sankalps to take with one tap, as on the website's setup, and an
   "or write your own" option. It is stored on the phone, shown in the sankalp hold and under the
   person's own copy of the Patra, backed up with an account, and never on the shared image.
5. **Sit.** The snan starts.
6. **The mark** ends on the marigold press **"Share now"** with the WhatsApp mark beside it.
7. **On the way out,** offer reminders: one screen, the daily reminder switched on, the OS
   notification permission asked here and only here.

Everything is stored on the phone. Setup can be changed later from the Snan tab.

## The snan

Identical to the website's: three minutes, the five parts and durations in
`src/lib/sitting-plan.ts` (reading 15s, breath 45s, sankalp hold 11s, stillness 60s, mark 20s).
The sitting hides the tab bar and takes the whole screen. The cross in the corner leaves. The
morning badge appears on the Patra from the second morning on.

**One Patra a day, any number of sittings.** The first completed snan of the day (in the person's
own zone) makes that day's Patra and advances the morning count. Later sittings that day run in
full and end on the mark, which offers to share the day's Patra again; they make no new Patra
and leave the count alone. The count strip and the month grouping count days with a Patra.

## Screens and nav

A bottom tab bar in solid ink, with marigold for the tab you're on (option C). Four tabs:

| Tab | What it holds |
| --- | --- |
| **Snan** | "Your {River}, this morning.", the ghat and the distance, the gauge with its pulsing dot, the next muhurat with its reminder state, one press: begin. Setup edits live here too |
| **Muhurat** | Reminder settings, not a calendar. A marigold card on top with the next occasion for the person's river (tap: the upcoming list). Five switches: every morning (at Brahma muhurat, or a time they pick), my river's days, Purnima and Amavasya, Ekadashi, the great festivals |
| **Rivers** | The six waters, live. The person's river on top as a raised block; every gauge dot pulses; every row ends in a square chevron and opens a river screen: its picture, the gauge, the last thirty days of flow, sunrise, the next occasion, its traditions (from `src/content/rivers.ts`), and one press to sit with this water |
| **Patras** | The save-your-mornings card on top (see Accounts), a count strip (mornings, waters, sent), then every Patra newest first, grouped by month: date, water, tithi, a marigold tag on special days, and its share state: "Sent" with a tick, or "Not sent yet" with a small Send. **No morning seal on the rows.** Tap a row to open the sheet and share it again |

The design language is `DESIGNSYSTEM.md`, made native: paper, ink, sindoor, marigold, teal;
Eczar and Martel Sans; square corners; the press with its hard ink walls and its sink on touch;
the gauge; the river at the foot. Colours come from `src/lib/palette.ts`. The theme follows the
phone (day and night palettes), and the language follows the phone (Hindi phones get Hindi,
everyone else English), with a switch in settings.

## The share

The share sheet opens with the Patra as an **image** (the 1080 × 1920 memento layout from
`DESIGNSYSTEM.md`) and one line of text with a link, for example: "I sat with the Ganga this
morning and made my sankalp. Sit with your own river: snanify.com/a". Hindi phones get a Hindi
line. WhatsApp is the target; the OS share sheet does the rest. The image carries `snanify.com`
in its footer. The image never carries the sankalp text.

**The smart link,** one path on snanify.com (`/a` is a placeholder name):
- the app installed: the link opens it (iOS Universal Links, Android App Links);
- iPhone without the app: the App Store; Android: Google Play;
- a computer: the download landing page.

It carries a referral tag, so shares that bring installs can be counted.

## Accounts and data

**Its own database.** The app does not share the website's Clerk users or Neon tables; nobody
bought on the web, so there is nothing to carry over. The app gets its own schema (a new Neon
database or a separate schema, the builder's call) and its own auth setup.

**Every install is known from the first open.** The app makes an anonymous device record on
first launch and sends events against it, account or not, because the owner will sell this
audience to advertisers later. Captured per device: IP address and the country, region and city
derived from it, device model, OS and version, app version, locale and language, time zone, the
install source (the referral tag from the smart link where the platform passes it through; the
Play Install Referrer on Android), first seen and last seen. Per event: the funnel events below
with the water, the date and the time. An account, when made, is linked to its device records.

This is disclosed in full: a new app section in `/privacy`, Apple's privacy labels and Google's
Data safety form. No cross-app tracking now, so no App Tracking Transparency prompt and no
advertising identifier; those arrive with the ads project, with their consent prompts. In the
EU, EEA, UK and Switzerland the data is collected under the same consent the website already
asks for there (`src/lib/consent.ts`), shown in the app once, after the first snan.

**The account** itself is none at first. On the **second session**, and permanently on the Patras tab, offer an optional
account: "Keep your mornings safe", with Apple, Google and email. An account backs up the
profile, the photo and every Patra, and restores them on a new phone. Sign in with Apple is
required on iOS once Google sign-in is offered.

## The website

**Unchanged for now.** The owner wants to push the current snanify.com on LinkedIn for a few
days. Nothing on the website changes in this project until the owner says so. When they do, a
later phase: the free pages (`/live`, `/panchang`, `/muhurat`, `/rivers`) stay for search, the
landing page becomes a download funnel, and the paid flow (`/begin`, Stripe, packs) goes.

The pieces the app needs on the server are additions that touch no existing page: the river data
the app reads (below), the smart link and its association files (`apple-app-site-association`,
`assetlinks.json`). *Builder's call:* until the store listings are live, `/a` goes to the current
landing page. The desktop download page and an app section in `/privacy` (location, photos,
analytics) ship with the store submission, which comes after the LinkedIn push.

## Store accounts (the owner)

Both as the company, **Newconic**. Apple Developer Program as an organisation ($99 a year) needs
Newconic's D-U-N-S number, a website on Newconic's domain and someone with authority to sign
for it. Google Play Console as an organisation ($25 once) skips the twelve-tester, fourteen-day
closed test that new personal accounts face, and asks for the D-U-N-S number too. The bundle
IDs, Sign in with Apple and the Google OAuth clients all live under Newconic.
Building and testing in the simulators does not wait for them.

## Constraints

- Everything stays inside `~/dev/snanify` (no sibling folders or worktrees outside it).
- `.env.local` points at the production database. Local development of the server pieces must
  not write test rows into it carelessly.
- No date. Quality over speed.

## The builder's calls (proposed, not the owner's)

- **Stack:** Expo (React Native, TypeScript), one codebase, built with EAS. The app lives in this
  repo (for example `apps/mobile/`), so it can reuse the pure TypeScript in `src/lib` and
  `src/content`: `sky.ts`, `occasions.ts`, `sitting-plan.ts`, `gauge.ts`, `palette.ts`, the
  copy and the river records. How it shares them (workspace package, path alias) is the
  builder's.
- **Panchang on the phone:** `astronomy-engine` runs offline in the app, so muhurat and
  occasions need no server.
- **River figures from snanify.com:** a small, cached JSON endpoint built from
  `getLiveSnapshot()`, so the app never calls Open-Meteo itself and the percentile logic stays in
  one place. The app keeps the last value it received and shows it with its date when offline.
  The "modelled, never measured" rule holds.
- **Reminders are local notifications** scheduled on the phone from the computed occasions,
  rescheduled when the app opens. The daily reminder's default is Brahma muhurat at the person's
  own location, in their own zone.
- **The Patra is drawn on the phone** (for example with Skia), from the same layout as
  `mementoSvg` in `src/lib/patra-image.ts`, so sharing needs no network and no account.
- **The account** uses the website's Clerk production instance (changed 14 December 2026, by
  the owner: one login for web and app; Google and the email link, Apple on iOS) and its own Neon database, with photos in Vercel Blob. The schema is the builder's.
- **The events,** sent to an endpoint on snanify.com and stored in the app's own database, so the
  owner holds the audience data: first open, location set, setup done, snan started, snan done,
  share pressed, second session, reminder permission granted, account made, and smart-link clicks
  by referral tag on the server. A hosted analytics tool alongside is the builder's call.
- **Version 1.1.0 (13 December 2026):** the day's panchang on the phone and as a second daily
  share, the mornings in a row, the bell, reminders that name the day and arrive the evening
  before, and day or night by choice in Settings. The plan is
  `docs/superpowers/plans/2026-12-13-app-daily-return.md`. The Muhurat tab stays settings;
  the panchang is its own screen.
- **Identifiers:** `com.snanify.app` on both stores, display name "Snanify".
