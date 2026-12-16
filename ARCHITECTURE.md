# Architecture

How Snanify is put together, as it stands. `CLAUDE.md` holds the spec and the rules;
`DESIGNSYSTEM.md` the design language; `plan.md` the work queue.

Since 14 December 2026 the website is free and built like the app: the snan, the Patra and
everything a person makes live in their browser, and the server keeps the river, the sky,
the reference pages, the sheets sent before that day, the reminder email and the app's
routes.

---

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16, App Router, Turbopack | Server-rendered reference pages for search, client islands for the product, server actions for the few writes left |
| Language | TypeScript, strict | Copy is typed per locale, so a missing translation fails the build |
| Styling | Tailwind CSS v4 | Tokens declared once as CSS custom properties in `globals.css` |
| Fonts | `next/font/google`, Eczar and Martel Sans | Self-hosted at build; Devanagari cuts attached only on Hindi pages, and on the canvas host that draws a sheet |
| Local state | `localStorage` and IndexedDB, no library | The app's three stores in the app's envelope, read through `useSyncExternalStore`; the sheets and the portrait as Blobs (`src/lib/web/`) |
| Sound | Web Audio | The app's bell, soft tone and six river beds, from `public/sounds/` |
| Sheet | Canvas 2D | The app's Patra layout painted in the browser at 1080 x 1920, offline |
| Identity | Clerk (Vercel Marketplace) | Optional. Google and email link, one combined sign-in-or-up screen; the Clerk user id is the key of an account from the paid site |
| Database | Neon Postgres over WebSocket, Drizzle | The WebSocket driver, because transactions need a session (account deletion, the app's backup) |
| Files | Vercel Blob, public store, random suffixes | Portraits and sheets from the paid site, and the app's backup photographs; the URL is the capability |
| Email | Resend, the owner's own account | The daily reminder, one Georgia column in the v3 kit with the logo and the river as hosted PNGs from `public/email` (the proxy lets them through), and the owner's alerts |
| Clock | GitHub Actions, hourly | Vercel Hobby allows one cron a day; the reminder needs one an hour |
| Astronomy | `astronomy-engine` | Offline, deterministic moon and sun. No API, no key |
| Images | `@resvg/resvg-js`, `harfbuzzjs`, `sharp` | The server's Sankalp Patra (for `/p/[id]`) and every link card are SVG with every glyph shaped to outlines by HarfBuzz, rasterised by resvg. The renderers have no stylesheet: colours come from `src/lib/palette.ts`, which a test holds to `globals.css` |
| Analytics | `@vercel/analytics` | Cookieless; eight funnel events (`src/lib/track.ts`), no personal data in a property |
| Ads measurement | Meta Pixel | `src/lib/meta.ts`: from the first visit outside the EU, EEA, UK and Switzerland; inside them only after a yes to the cookie notice (`src/lib/consent.ts`, `ConsentBanner`, the choice on `/privacy`), which appears only there and only once a pixel ID is set. PageView per route, and CompleteRegistration on a browser's first mark (`first_mark`). Inert without `NEXT_PUBLIC_META_PIXEL_ID` |
| Abuse | `src/lib/limiter.ts` | The sheet image route and the app's two write routes are rate-limited per instance. `withBotId` stays in `next.config.ts`; nothing checks it since `/begin` and `/setup` went |
| Alerts | `src/lib/alert.ts` over Resend | A failure that costs somebody something mails the owner from its catch block |
| Tests | Vitest, Playwright | About 535 unit tests offline (PGlite for the database; golden hashes pin the v2 Patra and the link cards; fakes for storage, IndexedDB, the audio context and the canvas); eight e2e specs against a dev server |
| Hosting | Vercel | Push to `main` deploys production; other branches get previews |
| Phone app | Expo and Expo Router, React Native, Skia, EAS Build | `apps/mobile`, free on iOS and Android. It reads the site's pure modules through `src/shared/app.ts` and writes to the `app` schema through three routes. See "The apps" below |

## Repository shape

```
src/
  app/
    [lang]/                    one route tree, two locales, every page in both
      page.tsx                 /            the Snan tab: the welcome, or today; ISR every 30 minutes
      start/                   onboarding, local                       noindex
      sit/                     the sitting, local; ISR every 30 minutes noindex
      settings/                day or night, language, sound, the sheet  noindex
      patras/ patras/[day]/    the shelf and one day's sheet, local      noindex
      rivers/ live/ muhurat/ calendar/ panchang/ kumbh/ about/ faq/ privacy/ terms/
                               server-rendered reference pages; the occasion pages carry the long reads
      p/[id]/                  a sheet sent from the paid site: its page, its image, its OG card
      p/specimen/              a dev-only owner page on a fixture, for the print check; 404 in production
      a/                       the smart link into the app (src/lib/smart-link.ts)
      reminders/off/           the page behind the reminder email's one-tap way out
      (app)/                   the pages that need Clerk in the browser:
        settings/account/ sign-in/ sign-up/ sign-out/
      layout.tsx               root layout, per-locale metadata, the tab bar
    opengraph-image/[lang]/[[...page]]/  every major page's link card (src/lib/page-cards.ts)
    api/
      cron/reminders/          the hourly tick, bearer secret
      reminders/off/           one-tap unsubscribe, signed
      app/v1/                  rivers, events, backup: the app's three routes
    sitemap.ts  robots.ts  manifest.ts  globals.css
  proxy.ts                     the URL scheme, the folded routes, Clerk's middleware for APP_PATH
  components/
    Landing.tsx                the Snan tab: the welcome inside <When state="new">, Today inside "set"
    shell/                     TabBar and MastheadTabs, Cog, Toggle, Segments
    home/                      Today, TodayCard, Moon, Week, NextCard
    start/                     StartFlow and its four steps, StepLine (the onboarding kit)
    sit/SitClient.tsx          the stores, the sound and the touch around Sitting
    snan/Sitting.tsx           the three minutes
    sheet/                     SheetImage, ShareSheet, Specimen, WhatsAppGlyph
    patras/                    Shelf, Month, Row, PatraDay
    tabs/                      MyWater, NextForMe, Reminders (on /rivers and /muhurat)
    settings/ account/         the settings page; the account page's view and "use my saved sheet"
    longread/                  LongRead, its data slots, its Article and FAQPage nodes
    web/When.tsx               the half of a page for a first visit or a set-up browser
    kit/                       the v3 kit: Seal, Band, Label, Gauge, River, Phone
    patra/                     owner and guest views of a sent sheet, the share and print buttons
    live/ pages/ site/ marks/ ui/
  content/
    app/                       the app's copy tables, one definition for both
    web/                       the web's own lines, one file per area
    longreads/                 one file per long read, its sources inside it
    ...                        typed per-locale copy for the reference pages, one module per domain
  lib/
    local/                     the app's stores' shapes and pure logic (profile, patras, settings,
                               day, envelope, reading, cues, reminders, panchang, share-line, ...)
    patra-sheet/               the Patra's model and layout, pure, shared with the app
    web/                       the browser: storage, store, stores, boot, files, sheet, sheet-paint,
                               share, sound, touch, sit, start-path, portrait, home, patras, calendar
    locales.ts  seo.ts  nav.ts  sitting-plan.ts  sitting-machine.ts  countdown.ts
    riverdata.ts  sky.ts  occasions.ts  city-day.ts  indexable.ts  app-rivers.ts
    patra-image.ts  patra-image-v2.ts  patra-view.ts  patra-store.ts  patra-print.ts  engraving.ts
    auth.ts  sitting.ts  old-sheets.ts  email.ts  reminders.ts  unsubscribe.ts  track.ts  meta.ts
    smart-link.ts  app-events.ts  app-backup.ts  palette.ts  gauge.ts  river-geometry.ts ...
  shared/app.ts                the one door from apps/mobile into this code
  db/                          schema.ts, app-schema.ts, index.ts, migrations/
public/sounds/                 bell, soft and the six river beds, with SOURCES.md
tests/  unit/  e2e/
scripts/                       grant, drive, hydration-probe, indexnow, seo-check, similarity,
                               icons, app-icons, email-art, brand-export, brand-tokens, brand-book
apps/mobile/                   the Expo app, its own package.json (see "The apps")
```

## The URL scheme

English is unprefixed, Hindi lives under `/hi`, and the route tree is authored once.

```
/rivers      -> rewrite  /en/rivers    the URL bar still reads /rivers
/hi/rivers   -> pass through, matches [lang]=hi
/en/rivers   -> 308 redirect to /rivers
```

`src/proxy.ts` does this, deriving the prefix set from `src/lib/locales.ts`. It skips only
Next internals, `/api`, the files that exist in `public/` (`waters/`, `sounds/`, `email/`, the
icons, `llms.txt`, the IndexNow key) and the generated images, so an unknown dotted path
(`/foo.png`) reaches the catch-all and gets the site's own 404. It 308s locale prefixes that
were once public and the folded routes (below), and writes the ads cookie that tells the
Meta Pixel whether it may load. Clerk's middleware runs only for `APP_PATH`
(`settings/account`, `p`, `sign-in`, `sign-up`, `sign-out`, in either edition), so no other
page pays for a session read. In production the proxy answers `/p/specimen` with the site's
404 before Clerk runs.

**Folded routes**, one hop each, the locale kept and the query dropped (`foldedTarget`,
tested in `tests/unit/proxy-fold.test.ts`): `/begin`, `/begin/done`, `/begin/go`, `/today`,
`/snan`, `/specimen`, `/how-it-works`, `/patra` and `/patra/sample` go to the Snan tab;
`/setup` to `/start`; `/account` to `/settings/account`; `/verify` to `/faq`; `/ethics` to
`/faq#how`. With a prefix, `/` folds to `/hi`, never `/hi/`.

The link cards live at `/opengraph-image/<lang>/<page>` (the homepage at
`/opengraph-image/<lang>`), one route for every major page, prerendered at build. The
matcher skips any path containing `opengraph-image`, so scrapers get a 200 with no
redirect; `/<lang>/opengraph-image`, the homepage card's old address, is a rewrite in
`next.config.ts`. Each URL carries `?v=` a hash of its text and the drawing, so a changed
headline is a new URL that chat apps fetch again.

`/p/[id]` sits outside the `(app)` route group: it needs `auth()` on the server for the
owner's view, which the middleware provides, but not Clerk's client bundle, which the
group's `ClerkProvider` adds.

## The local-first data path

Everything a person makes on the website stays in their browser. The first snan needs no
account, no email, nothing.

**The three stores** are the app's own (`apps/mobile/src/store`), with their shapes and pure
logic moved to `src/lib/local` so both import one definition through `src/shared/app.ts`:

| Key | What | Version |
| --- | --- | --- |
| `snanify.profile` | `Profile`: the place, the water, the names, the prayer, the sankalp, the portrait's kept name | 2 |
| `snanify.patras` | `PatraEntry[]`: one per local day, its morning number, water, tithi, occasion, image names and share state | 2 |
| `snanify.settings` | `SettingsData`: the language, the theme, the reminders, the sound | 1 |
| `snanify.web` | Web-only flags: the app note shown, the storage notice seen | |

Each value is `{ "state": T, "version": n }`, the exact envelope zustand `persist` writes on
the phone, so the payload of a later sync is the store itself. `src/lib/web/storage.ts` guards
`localStorage`: a throw (private mode, a full quota) moves every read and write to a memory
`Map` for the visit, so the snan still runs to its mark and Settings says once that this
browser keeps nothing. `src/lib/web/store.ts` reads a value through `useSyncExternalStore`
with a `null` server snapshot, caches the parsed value per raw string, and listens for other
tabs' `storage` events. `src/lib/web/stores.ts` holds the app's actions over it:
`updateProfile` (through `cleanPatch`), `markDay` (through `recordMark`: one entry per local
day, judged in the browser's zone when the mark begins), `setImage`, `markShared`,
`setSettings`, `setReminders`.

**The files** (`src/lib/web/files.ts`): IndexedDB database `snanify`, version 1, one object
store `files`, keyed by the app's kept names (`patras/<day>.png`, `patras/<day>.thumb.png`,
`portrait-<ms>.jpg`), each a `Blob`. A browser that opens no database keeps them in a `Map`
for the visit. Object URLs are cached per name and revoked on replace.

**The boot script and `When`.** One sync script in `<head>` (`bootScript`,
`src/lib/web/boot.ts`, ES5, every read in its own try/catch) runs before first paint. It
stamps `data-js`; the `dark` class from the settings' theme, else the old `snanify-theme`
key, else the phone's scheme; and `data-setup="1"` with `data-water="<slug>"` when the stored
profile passes the same test as `setupComplete`. From the home screen, a person who chose
Hindi opening `/` is sent to `/hi`. The server renders both halves of a page that depends on
it, each inside `<When state="new">` or `<When state="set">`, and `globals.css` hides the
one that does not apply, so neither flashes and the HTML is the same for everybody. The
"set" half is a frame of fixed height that an island fills after hydration.
`tests/unit/boot-script.test.ts` runs the script in a VM against `setupComplete`;
`tests/e2e/hydration.spec.ts` checks the welcome is hidden at `domcontentloaded` for a
set-up browser, with no 418.

**The river on the web.** The pages that show today's reading (`/`, `/sit`, `/start`,
`/rivers`, `/live`) are ISR every 1800 seconds and pass `appRivers(await
getLiveSnapshot())`, the app's feed shape, to the client, which picks the person's water with
`readingFor`. The pages throw at build if their `revalidate` drifts from the river cache's.

## The morning path

1. **`/start`** (`StartFlow`): one screen a step, one press a screen, the step line on top.
   Each step is a history entry, so Back walks the steps and a reload opens the step in hand.
   The place is a city search or "Use my location" (`navigator.geolocation`, the fix kept in
   the browser; `Permissions-Policy` allows `geolocation=(self)`). The water, the sheet
   (names, prayer, photograph through `keepPortrait`, cropped to the app's 4 : 5 window, grey,
   960 wide, into IndexedDB) with the live specimen beside it, the sankalp. First open writes
   each answer as it is made; an edit from Settings holds a draft in `sessionStorage` and
   writes on Save; an import (from `/settings/account`) asks only for the place.
2. **`/sit`** (`SitClient` around `Sitting`): `sitRoute` sends a browser that is not set up
   to `/start` with the asked water and `then=sit`; a set-up one sits at its water, or at a
   valid `?water=` for this sitting only. The clock is a frame loop through the pure state
   machine (`sitting-machine.ts`), on the durations in `SITTING`. It pauses while the tab is
   hidden and resumes where it stood. `Sitting` holds the screen's wake lock while it runs.
3. **The mark** calls `markDay`, then `ensureSheet` in the background (one draw per day in
   flight), `track("sitting_done")`, and on a browser's first morning `track("first_mark")`.
   The marigold press is `ShareSheet`.

**Sound** (`src/lib/web/sound.ts`, a port of the app's `sound.ts` and `riverSound.ts`). One
`AudioContext`, created or resumed synchronously inside the Begin tap (`unlockSound`), since
Safari opens one only from a gesture; `navigator.audioSession.type = "ambient"` where it
exists, so Safari 17 and later respect the ring switch. The bell and the soft tone are
fetched when `/sit` opens and decoded once; `playCues` schedules the app's `cuesFor` at
`TONE_VOLUME`. The chosen water's bed alone streams from an `<audio loop>` element routed
through a `GainNode` at `riverLevel(band)` (iOS ignores `audio.volume`; a decoded bed would
take about 70 MB). A hidden tab pauses it; a context that will not resume leaves the sitting
running in silence with one quiet "Tap for sound". Every call swallows its own failure; the
sound's switch in Settings makes each play a no-op.

**Touch** (`src/lib/web/touch.ts`): the app's weights (`soft`, `light`, `medium`, `heavy`) as
`navigator.vibrate` pulses of 10, 15, 25 and 40 ms, and the mark's `[30, 60, 40]`, on each
second of the hold, the breath and the mark. An iPhone has no Vibration API: a touch inside a
tap clicks a hidden `<input type="checkbox" switch>` label for Safari's one light tick; a
touch from a timer gets nothing.

**The sheet** (`src/lib/web/sheet.ts`, `sheet-paint.ts`, ports of the app's `draw`, `render`
and `paint`). `patraModel` and `layoutPatra` from `src/lib/patra-sheet` give the ops; the
painter draws them on an `OffscreenCanvas` (or a detached `<canvas>`) at 1080 x 1920, with
a 216 x 384 thumbnail. Text is measured and set in the page's own Eczar and Martel Sans,
read from a hidden span carrying the Devanagari cuts' class; the layout runs once to learn
every style, each is awaited with `document.fonts.load`, and it runs again on the real
widths. The plate is `/waters/<slug>.webp`; the photograph is printed in the plate's two
inks by a pixel loop over `getImageData`. No server route, no upload; it works offline. The
shared image never carries the sankalp.

**Share** (`src/lib/web/share.ts`, `ShareSheet`): the sheet's `File` is loaded when the press
mounts, so the tap calls `navigator.share({ files, text, title })` inside the gesture (iOS
drops a share opened after an await). The text is the app's `shareLine` with `appLink(lang,
"web")`. Where the browser takes no file, the press becomes WhatsApp's link with the line,
and a quiet "Save image" keeps the sheet. A completed share marks the day sent.

**Reminders** on the web are a calendar file (`src/lib/web/calendar.ts`, RFC 5545): the
app's `planReminders` for the person's place, zone and water, one ten-minute event with an
alarm per reminder, at most `MAX_REMINDERS`, downloaded from the Muhurat tab. Web Push is a
later item.

## The shell

`src/app/[lang]/layout.tsx` wraps every page in `RootShell` and renders `TabBar`: the app's
Nav C, a fixed ink bar at the foot under 768px with the four tabs and a marigold block that
slides to the active one in 240ms, the home indicator's inset below it, hidden on `/sit` and
`/start` (`hidesTabBar`). From 768px the same four sit in the masthead (`MastheadTabs`) and
the bar is gone. `tabFor` in `src/lib/nav.ts` says which tab a path belongs to: the panchang
and the settings light Snan, `/kumbh` Muhurat, `/live` Rivers. The masthead carries the logo
and the cog to `/settings`. `src/app/manifest.ts` opens the home-screen icon on
`/?source=home`, standalone, on paper.

## The long reads

`src/content/longreads/<slug>.ts` holds both editions of one article and its `sources` map;
`src/content/longreads/index.ts` lists them by occasion slug. A page with one
(`/muhurat/[occasion]`) renders `LongRead` under its dates: the dek, the contents, the
sections with stable anchors, the two "from our data" slots, the numbered sources at the
foot. The slots are filled at render (`src/components/longread/data.ts`): the mornings at the
occasion's ghats and at seven cities abroad from `src/lib/city-day.ts`, and the usual flow
that week at each water from `seasonalNormal`, a usual week of the modelled record, never a
reading. `structured.ts` adds Article and FAQPage nodes (only the question headings). The
search title and description come from the long read. `tests/unit/longreads.test.ts` holds
the length, the sources and the attribution rule. `/calendar` lists the next ninety days of
bathing days from the occasion resolver, each linking to its page, marked where the page
carries a long read.

## What the server still does

- **The river and the sky**: the live snapshot, the reference pages, the link cards, the app's
  `GET /api/app/v1/rivers`.
- **`/p/[id]`** for every sheet sent from the paid site, guest and owner: the HTML sheet with
  the sankalp for the owner, the PNG from `src/lib/patra-image.ts` (or `patra-image-v2.ts`
  for a v2 sheet), the owner's public or private switch, print to one A4 or Letter page.
- **`/settings/account`** (the one page that reads a session): signed out, the sign-in;
  signed in, the account's sheets (`sheetsOf` in `src/lib/old-sheets.ts`), "Use my saved
  sheet here" (`savedProfile`, `profileFromSaved`: the saved sheet in the browser's shape,
  the place left empty, then `/start?mode=import`), the email reminder's switch, and delete.
- **The reminder email**, hourly from GitHub Actions against `/api/cron/reminders` with a
  bearer secret compared in constant time, to whoever has the reminder on, a finished
  profile on the server and a sitting in the last thirty days. It claims each person's day
  before it sends, so two overlapping ticks cannot double-send, and every mail carries a
  signed one-tap unsubscribe. A website sitting writes no row, so this list holds accounts
  from the paid site only.
- **The app's three routes** under `/api/app/v1` (below).

## Data model

`src/db/schema.ts`; migrations in `src/db/migrations`. `users.id` is Clerk's id. `profiles`
is what somebody set up once on the paid site. `sittings` snapshots everything the Patra
prints at the moment it is minted (river, sky, names, prayer, portrait, seed), so a sheet
renders in five years exactly as it did that morning; it carries `morning_no` and
`image_version`, so a sheet minted under v2 keeps rendering through the v2 renderer. A
replaced portrait is never deleted: old sittings still point at it. The sankalp text is on
the sitting row and is never selected by anything that serves a stranger. `mintSitting` in
`src/lib/sitting.ts` mints a sitting with no ledger row, kept for the shared login.
`purchases` and `credit_ledger` are archived: no code reads or writes them, and every row
stays (no migration drops them).

## The apps

`apps/mobile` is an Expo app with its own `package.json`, outside the Next build. Metro and
Jest resolve `@/` to the website's `src/`, and the app may import only what
`src/shared/app.ts` re-exports: pure TypeScript, held there by
`tests/unit/app-boundary.test.ts`. That now includes `src/lib/local`, `src/lib/patra-sheet`
and `src/content/app`; the app's own files for them are re-exports, so the app's jest suite
proves the website's copy. Every clock time a person reads, on the site, in the app and on
the Patra, comes from `src/lib/clock.ts` (`sayClock`, `sayClockAt`, `sayWallClock`,
`sayHour`): the hour and minute from Intl as numbers (`hourCycle: "h23"`), the twelve-hour
words built by hand, so Node, the browsers and Hermes print the same letters and a page
hydrates to its server HTML. The app's colours come from `src/lib/palette.ts` the same way
(`apps/mobile/src/theme/tokens.ts`); its fonts are Eczar and Martel Sans from
`@expo-google-fonts` (`apps/mobile/src/theme/fonts.ts`). Everything a person makes (the
profile, the Patras, their images, the reminders) lives on the phone in AsyncStorage and the
app's documents, in the same shapes the website keeps.

**The `app` schema** (`src/db/app-schema.ts`; migrations 0003 to 0005) keeps the app's rows
apart from the website's, with no reference between the two. `devices` is one row per
install, keyed by a UUID the phone mints, with the IP, region, city and model left null under
a refused consent. `events` is what a device did, unique on the phone's own event id so a
retried batch lands once. `link_clicks` counts taps on the smart link. `accounts` holds the
app's Clerk user id, and `backups` one row per account: the profile, every Patra entry
merged by day, and the photograph's Blob URL.

**Three endpoints**, all under `/api/app/v1`:

| Route | What |
| --- | --- |
| `GET rivers` | The six waters with today's reading, as the app draws them (`src/lib/app-rivers.ts`); public, cached at the edge for thirty minutes |
| `POST events` | The device record and up to fifty events (`src/lib/app-events.ts`); answers whether consent is required where the request came from |
| `GET` / `PUT backup` | The account's backup (`src/lib/app-backup.ts`), behind a bearer token from the website's own Clerk instance (one login for both), verified with `CLERK_SECRET_KEY`; 503 without it. Retired once app 1.2.0 syncs through the shared login |

**The smart link.** `/a` and `/hi/a` count the tap and send a phone to its store
(`APP_STORE_URL`, `PLAY_STORE_URL`), or to the landing until those are set
(`src/lib/smart-link.ts`). The website's share line carries `?r=web`, and the badge after a
first mark `?r=web-mark`. With the app installed the link never reaches the server: iOS opens
it through `/.well-known/apple-app-site-association` (on when `APPLE_TEAM_ID` is set) and the
app's `applinks:www.snanify.com`; Android through `/.well-known/assetlinks.json` (on when
`ANDROID_CERT_SHA256` is set) and an auto-verified intent filter on the exact paths `/a` and
`/hi/a`. Inside the app, `app/+native-intent.ts` lands the link on the Snan tab.

**Builds and the stores.** EAS builds from `apps/mobile/eas.json`; `ios/` and `android/`
are generated by prebuild and never committed. The icons and the splash come from the mark
by `npm run app-icons`. The listing, the privacy answers and the owner's submission
checklist are in `apps/mobile/store/`.

## Data flow

**The sky is computed, not fetched.** `astronomy-engine` gives the moon's longitude; minus
the Lahiri ayanamsa; divided into twenty-seven parts. Sunrise and the windows are computed
at each ghat's coordinates. Checked against Drik Panchang on eight days.

**The river is fetched, and therefore fallible.** GloFAS modelled discharge through
Open-Meteo, one value per grid cell per day, cached for thirty minutes in memory and through
Next's fetch cache. The chain: a fresh model day; a stale one, labelled; the 1997 to 2025
seasonal normal, labelled. A river number is never synthesised. In the browser,
`readingFor` uses the feed while it is younger than `FEED_FRESH_MS` and not stale; an older
figure, or a cached feed's, is shown dated; with neither, the usual flow for the week is a
"normal" reading with no percentile, never presented as today's figure.

## Rendering

Reference pages are prerendered per locale (`generateStaticParams`). The Snan tab, `/sit`,
`/start`, `/rivers`, `/live` and the city panchang are ISR every thirty minutes, for the
day's figure; the layout, `/muhurat`, `/muhurat/[occasion]` and `/calendar` regenerate daily,
so the dates roll without a deploy. `/settings/account` and `/p/[id]` render per request.

Client islands exist for the tab bar, the Snan tab's today, onboarding, the sitting, the
sheet and its share, the Patras shelf, the settings, the river and muhurat tabs' personal
blocks, the river's off-screen pause (`InView`) and the scroll observer (`ScrollReveal`). Every island that reads a store renders the same empty frame on
the server and in the hydrating render.

## Security

Content-Security-Policy (Clerk, Cloudflare's bot check, Vercel Analytics, the blob store and
the Meta Pixel allowlisted; `form-action 'self'`), `nosniff`, `Referrer-Policy`,
`Permissions-Policy` (camera, microphone and payment off; geolocation for this origin only),
HSTS with preload, all from `next.config.ts`. `'unsafe-inline'` on scripts is the price of
the boot script and Next's own bootstrap. Server actions validate every field. Account
deletion lists and removes every portrait under the person's own prefix, then the rows, then
the Clerk login, and leaves through `/sign-out`. If a step fails, what is left is never
personal data behind a login nobody can use. The website's own snan sends nothing personal
to the server: the profile, the sankalp, the photograph and the sheets stay in the browser.

## Payment, archived

The paid flow (Stripe Checkout with Managed Payments, the three packs, the credit ledger,
`/begin`) left the code on 14 December 2026 and is kept whole at the tag
`paid-flow-2026-12-14`, the branch `archive/paid-flow` and a local bundle. What it was made
of, what stays outside git (the Stripe account, the Vercel variables, the two tables) and how
to bring it back are in `docs/payments-archive.md`.

## Deployment and environments

Vercel, connected to GitHub: push to `main` deploys production, other branches get
previews. CI on GitHub Actions runs lint, types and unit tests on pushes to `main` and on
pull requests. Providers are Vercel Marketplace resources except Resend. `.env.local`
comes from `vercel env pull` and, as of 16 September 2026, still carries the production
database with the Clerk development instance, so a signed-in action on a local server writes
real rows. That is the owner's decision of 16 September 2026: one database. A local snan
writes only to the browser. One dev server per checkout: `next dev` and `next build` share
`.next`; `PW_BASE_URL` points Playwright at a server on another port.
