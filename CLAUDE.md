# Snanify

A purely digital snan. At an hour the panchang names, you sit with the live published state
of a sacred river in India and make your sankalp yourself, wherever in the world you are.
Free, on the website and in the app.

**Live:** https://www.snanify.com · **Repo:** https://github.com/sven-fm/snanify

This file is the spec: what the product is, the decisions behind it and the rules every
line of copy and code is written under. `ARCHITECTURE.md` holds how it is built,
`DESIGNSYSTEM.md` the design language, `plan.md` only the work queue.

## Who it is for

Indians and the Hindu diaspora far from their river, thirty and over, in the US, the UK,
Canada, the Gulf, Singapore and Australia. English and Hindi. Over ninety percent of readers
arrive on a phone, at six in the morning, in bed.

---

## The two rules

Everything in this repo is written under exactly two constraints. They come from the owner
and are not up for softening.

1. **Never claim a physical rite happened.** No priest performs anything. No ceremony takes
   place at a ghat on anyone's behalf. Nothing is recorded, witnessed or offered by a person.
2. **Never make a promise that is not true.** No guaranteed spiritual outcomes. Nothing about
   what this does to anyone's karma, sins or soul.

Beyond those two, **sell the thing**. The copy is never apologetic, hedging or padded with
disclaimers nobody asked for, and never argues against the product in its own voice. The
mechanic, a hard rule on every page:

> **No negative constructions.** If a sentence is built on "no", "nobody", "nothing" or
> "there is no", rewrite it until it is built on a noun and a verb. Active voice. The one
> exception is a negative that removes a buyer's fear in two words ("no subscription",
> "no password"): that sells.

"Nobody stands in the water for you" becomes "the practice is yours". Keep sentences short:
this is read at six in the morning, on a phone, by many readers whose English is a third
language.

## What is true, and therefore load-bearing

- **The river is real and public.** Modelled discharge from the Copernicus GloFAS flood model,
  read through Open-Meteo, one value a day, CC BY 4.0: a model at a grid cell, not a gauge at
  the ghat. Named on `/rivers`, `/live`, `/faq` and in the structured data; shown plainly,
  with no source line, on every product surface (the welcome's reading, the Snan tab, the
  sitting, the sheet, the Patra page, the emails). `tests/unit/copy-guard.test.ts` enforces
  that split on the product modules it lists (`PRODUCT`). The figure is never called
  "measured". See `src/lib/riverdata.ts`.
- **The sky is real.** Tithi, nakshatra, the moon and the muhurat windows are computed offline
  with `astronomy-engine` at each ghat's coordinates and checked against Drik Panchang. See
  `src/lib/sky.ts`, `src/lib/occasions.ts`.
- **The sankalp is real.** The person states an intention. That is a real practice.
- **The six waters are real places** with real traditions. See `src/content/rivers.ts`.

Never fabricate a river figure or a panchang timing.

**Every clock time is on the twelve-hour clock**, the same on every phone and browser
whatever the device's own 12/24 setting, so the site, the app and the shared Patra agree:
"5:21 AM", "12:05 PM", "5:07 AM to 6:02 AM"; in Hindi the time of day first, "सुबह 5:21",
"दोपहर 12:05", "शाम 5:21", "रात 9:40". One helper says them all, `src/lib/clock.ts`,
built from numbers rather than Intl's day-period words, which differ between Node, Hermes
and the browsers. Machine formats (ISO strings, the `.ics` `DTSTART`, day keys) stay as
they are, and so do the paid site's frozen sheets (`src/lib/patra-view.ts`).

**Usage figures and rankings sell, so use them loudly**, from our own numbers: visitors,
completed sittings, Patras shared, installs, as the analytics or the database count them.
Round to a clean figure ("2.5 crore" for 2.47 crore) and call each figure by what was
counted: visitors are visitors, a snan is a completed sitting. A website sitting lives in the
browser, so on the web a completed sitting is the `sitting_done` event in Vercel Analytics,
and a Patra shared is `share_done`. A "#1" names its field ("#1 snan app") and rests on a
comparison anyone could check. Note the source of every figure in `plan.md` beside the copy
that uses it, so it can be refreshed. The welcome carries no figure while
`PROOF_IS_PLACEHOLDER` in `src/content/app/welcome.ts` is true.

## Decisions, locked

The owner's, and not reopened inside a task. A task that discovers it needs one reversed
stops and says so.

| Question | Decision |
| --- | --- |
| What it costs | Nothing. The website and the app are free, every page and every snan. Payment is archived at the tag `paid-flow-2026-12-14` (`docs/payments-archive.md`) and comes back only on the owner's word. |
| Account | None before the first snan: no email, no sign-in. Sign-in is optional, on `/settings/account`, and today it reaches only what an account from the paid site holds. |
| Where state lives | In the browser, in the app's own store shapes: `snanify.profile`, `snanify.patras` and `snanify.settings` in `localStorage`, in the envelope zustand writes on the phone, and the sheets and the portrait as Blobs in IndexedDB. A web sitting writes nothing to the server. |
| The order | First visit: the welcome on `/`, Begin, `/start` (place, water, sheet, sankalp), `/sit`. Set up: `/` is today, with one press into `/sit`. A river page's "Sit with the {River}" goes to `/sit?water=`, and through `/start` first for someone not yet set up. |
| Locales | English and Hindi. The brand stays Latin, "Snanify", in every edition. Hindi stays: it holds most of the search impressions and 27 of the 43 clicks (`plan.md`, "Search, measured"). |
| On the Patra | Portrait (optional), up to five household names, one chosen prayer, the day's river figure and rank, the tithi, the distance to the water, the time in the person's zone and in IST, the morning badge from the second morning, the river at the foot. Drawn in the browser from the app's layout; the sankalp sits under it on `/patras/[day]`, in that browser only, and never on the shared image. |
| Sitting | Three minutes: reading 15s, breath 45s, sankalp hold 11s, stillness 60s, mark 20s. Next leaves the reading, the breath and the stillness early; nothing lengthens. |
| Cadence | One Patra per local calendar day, judged in the browser's zone when the mark begins. Any number of sittings. |
| Sign-in | Clerk: Google and email link, on one combined screen. No phone OTP, no password. One login for the website and the app is the next phase and is not built. |
| Setup | Four steps at `/start`, as the app's onboarding: the place, the water, the sheet (names, prayer, photograph beside the live specimen), the sankalp, with example sankalps to take as they are. |
| The publication | Depth goes on the occasion pages, at the URLs Google already shows: a sourced long read under the dates of `/muhurat/[occasion]`, and `/calendar`, the next ninety days as one list. No separate blog. |
| Data | GloFAS modelled discharge through Open-Meteo, one value a day. Named on `/rivers`, `/live`, `/faq` and in the structured data; shown plainly on every product surface, the gauge first and the exact figure beside it. Never called "measured". |

Why, in one line each: the owner made the site free on 14 December 2026 and asked for it to
look, sound and feel like the app. A sign-in wall before the first snan is the old site; the
app asks for nothing, so the site asks for nothing. The browser keeps the app's own shapes,
so one sync can carry a morning between the two later. The occasion pages already hold the
impressions, so the depth goes where Google already looks. One Patra per morning is a
shareable moment every day, and the share is the growth channel. Three minutes is long
enough to be a practice and short enough to keep at 5:40 in bed on morning three.

## The product

**The snan**, three minutes, identical every day; only the river changes. Durations live in
`src/lib/sitting-plan.ts` and nowhere else.

| Part | Length | What happens |
| --- | --- | --- |
| The reading | 15s | The river's flow today and its rank against the same week of the year since 1997 |
| The breath | 45s | The river rises for four seconds and falls for six, at its own amplitude |
| The sankalp | 11s | Your own words, held under your thumb while the ink fills |
| The stillness | 60s | The screen goes near black over the night river, with the seconds left in dim ink and a Next |
| The mark | 20s | One line writes itself into your register, and the sheet is ready to send |

The sitting rings the app's bell and soft tone on the app's cue sheet, over the chosen
river's own sound bed at the level of its flow, with a switch in Settings. On Android it
carries the app's touch through the Vibration API; an iPhone gives one light tick on a tap.

The artefact is the **Sankalp Patra**: the names, one per line, the water, the day's figure
and rank beside the gauge, the tithi, the distance, the time in the person's zone and in IST,
a prayer, the person's own photograph pinned on the ghat picture when they gave one, the
morning badge ("7th morning") from the second morning on, and the river at the foot,
engraved from that day's published flow.

**As a visitor sees it.** First visit to `/`: the welcome, the headline in capitals ("Your
river. From home."), three short lines, the "Free forever" seal with "Free for good. No
subscription. No payment.", one Begin. Below it, for search: the river with the sun, the
reading as a gauge, a specimen sheet inside a phone, the six waters, the snan free every
morning. Begin opens `/start`: the place (a city search, or "Use my location"), the water,
the sheet with its live specimen, the sankalp; about two minutes, kept in the browser as it
goes. Then `/sit`: the practice takes the whole screen with the river at the foot of every
part, the stillness is near black, the mark writes itself and ends on the marigold "Share
now", which hands the sheet as an image to the phone's share sheet, WhatsApp the target. A
cross in the corner leaves at any point. After the first mark, once, a line and a badge for
the free app. Tomorrow: `/` is today, by the hour (the river and its state, the day's
panchang, the week's squares, the next occasion, one pinned press); the Patras tab holds
every sheet by month with its share state; the Muhurat tab hands the reminders to the
person's own calendar as a file; Add to Home Screen opens on the Snan tab, with no browser
bars.

**The four tabs**, the app's own: Snan (`/`), Muhurat (`/muhurat`), Rivers (`/rivers`),
Patras (`/patras`). A fixed ink bar at the foot under 768px, in the masthead from there. The
cog opens `/settings`: day, night or the phone's own, the language, the sound, "Edit your
sheet", the account, the privacy page.

**Everything is free**: the snan, the Patra, `/live`, `/panchang`, `/muhurat`, `/calendar`,
`/rivers`. The reference pages are the search and daily-return surface.

**Routes.** Reference, indexed: `/`, `/rivers`, `/rivers/[river]`, `/live`, `/muhurat`,
`/muhurat/[occasion]`, `/calendar`, `/panchang`, `/panchang/[city]`, `/panchang/shraddha`,
`/kumbh`, `/faq`, `/about` (`/privacy` and `/terms` are noindex for good). Product, local to
the browser and `noindex, follow`: `/start`, `/sit`, `/settings`, `/patras`,
`/patras/[day]`. Behind Clerk's middleware: `/settings/account`, `/sign-in`, `/sign-up`,
`/sign-out`, and `/p/[id]` (every sheet sent from the paid site keeps its link, with the
owner's view for its owner). Also `/reminders/off`, and the app's smart link `/a`.
`/p/specimen` is a development fixture, a 404 in production. Folded routes, 308ed in
`src/proxy.ts` with the locale kept and the query dropped: `/begin`, `/begin/done`,
`/begin/go`, `/today`, `/snan`, `/specimen`, `/how-it-works`, `/patra` and `/patra/sample`
to `/`; `/setup` to `/start`; `/account` to `/settings/account`; `/verify` to `/faq`;
`/ethics` to `/faq#how`.

## The long reads

An occasion with a file in `src/content/longreads/` renders a long read under its dates on
`/muhurat/[occasion]`, 900 to 1,400 words an edition, and takes its search title and
description from it. The research behind each is in `docs/research/occasions/<slug>.md`.
`tests/unit/longreads.test.ts` holds the rules:

- **Every factual sentence stands on a source.** Each paragraph names its source ids, and
  each id resolves in the file's own `sources` map, kept as the research gave it.
- **An outcome word only inside a sentence that names the text saying it.** "The Padma
  Purana says" carries the claim; the site's own voice never makes it.
- **Timings and figures only from our engine and our series.** The windows come from
  `src/lib/city-day.ts` and `src/lib/sky.ts`, the usual flow that week from
  `seasonalNormal` in `src/lib/riverdata.ts`, filled into the "from our data" slots at render.

**The cadence.** Weekly, drafted for the occasions four to six weeks ahead, because indexing
takes weeks: research first, both editions, the copy guard and `npm run seo:similarity`
before the commit. Hindi is written as Hindi, with the Hinglish query forms ("kab hai") in
the headings.

## The apps

`apps/mobile` is the free Snanify app for iOS and Android: Expo and Expo Router, bundle id
and package `com.snanify.app`. The snan, the Sankalp Patra, the day's panchang and the
muhurat reminders run on the phone, with no account and no payment; the mark ends on "Share
now", which sends the Patra to WhatsApp with a link to `https://www.snanify.com/a`, and the
Panchang screen sends the day's panchang the same way. The spec is
`docs/superpowers/specs/2026-10-28-free-apps-design.md`; version 1.1.0 (the panchang, the
mornings in a row, the bell, day and night by choice) is
`docs/superpowers/plans/2026-12-13-app-daily-return.md`. The two rules and every voice rule
above hold for every string in the app.

**The shared boundary.** The app imports the website's code through one file,
`src/shared/app.ts`: the sitting plan and its machine, the palette, the limits, the prayers,
the rivers, the cities, the sky and the occasions, and since 14 December 2026 the stores'
shapes and pure logic (`src/lib/local`), the Patra's model and layout
(`src/lib/patra-sheet`) and the app's copy tables (`src/content/app`). The app's own files
for these are one-line re-exports, so the website and the app draw the same sheet and speak
the same lines from one definition. Everything listed there is pure TypeScript;
`tests/unit/app-boundary.test.ts` fails when a server, Next or database import becomes
reachable from it. The app's server side is additive: the `app` Postgres schema and the
three routes under `/api/app/v1`, beside the smart link and its two `.well-known` files.

**The website is the app in the browser.** Since 14 December 2026 (`free-web`, to
`docs/superpowers/specs/2026-12-14-free-web-design.md` and its plan): the same four tabs, the
same onboarding, the same sitting with its bell and river, a Patra drawn in the browser, on
the phone's own storage. A browser does less than a phone: no notification at 5:40 with the
site closed, one tick of touch on an iPhone, and sound that the ring switch silences only
from Safari 17. That is why the first mark ends once on the app's badge.

**The shared login is the next phase, and is not built.** One Clerk production instance for
the website and the app, `sittings` as the one record, the browser's stores synced to it,
and app 1.2.0 signing in to the same key. Its seven steps, and who does each, are in
`plan.md` under "Waiting for your go". Until then the app's 1.0 and 1.1.0 ship with accounts
off, and a website account reaches only the paid site's sheets.

**The iPhone app is the master.** One codebase; Android ships the same commit and adapts
only where the phone forces it, in a `Platform.OS` branch or a `.android.tsx` twin with its
reason written in. The rule, the order of work and the list of differences are in
`apps/mobile/PLATFORMS.md`. Store submission is the owner's checklist in
`apps/mobile/store/checklist.md`; the listing words and the privacy answers sit beside it.

```bash
cd apps/mobile
npx tsc --noEmit && npx jest    # the app's types and tests
npx expo start                  # Metro; a development build or the web
npm run app-icons               # from the repo root: the icons and splash from the mark
```

## Working in this repo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint     # 0 errors
npx tsc --noEmit # clean
npm test         # vitest, offline
npx playwright test   # needs the dev server
```

CI runs lint, types and unit tests on every push to `main` and on pull requests.
`.env.local` comes from `vercel env pull`; it holds the production database today, so a
signed-in action on a local server (the account page, a sheet's privacy switch) writes real
rows. A local snan writes only to the browser.

**One dev server per checkout.** `next dev` and `next build` share `.next`, so a build run
beside a running dev server breaks it. Point Playwright at a server already running on
another port with `PW_BASE_URL=http://localhost:3230 npx playwright test`. A change to
`src/shared/app.ts`, or to anything it reaches, also runs the app's `tsc` and `jest`.

### Two locales

`src/lib/locales.ts` is the registry and the only file that knows the locale set; routing,
the proxy, hreflang, the sitemap, fonts, the switch and JSON-LD all derive from it. Every page
exists in both. Copy is `Record<Lang, ...>` with `satisfies`, so a missing translation is a
compile error, never a silent English fallback. A third locale is a row in `LOCALES` and
whatever the compiler then reports. Every locale is real, idiomatic, respectful-register
copy, never a literal translation of English marketing idiom.

**Where copy lives.** A line the app already has comes from its table in `src/content/app/`.
A web-only line goes in `src/content/web/<area>.ts`, both languages. The long reads are in
`src/content/longreads/`. The copy guard finds every file in those three directories on its
own, so a new file is checked without being listed.

### Routing and metadata

One tree under `src/app/[lang]/`. `src/proxy.ts` keeps the public URLs (English unprefixed,
Hindi under `/hi`) and skips only the files that exist in `public/`, so an unknown dotted path
gets the site's own 404. Build every href with `localePath(lang, path)`. Every page calls
`pageMetadata({ lang, path, title, description })` from `@/lib/seo` for the canonical, the
hreflang cluster and the OG locales, and `langParams()` for its static params.

Clerk's middleware runs only for `APP_PATH` in `src/proxy.ts` (`settings/account`, `p`,
`sign-in`, `sign-up`, `sign-out`). The `(app)` route group adds the Clerk provider and holds
only the account page and the sign-in pages. `/p/[id]` sits outside the group on purpose:
`auth()` on the server still works there, and the share page carries none of Clerk's script.
`/settings` itself is local to the browser and never reads a session.

### Mobile first, not mobile also

Reason at **390 x 844 first** and let desktop be the adaptation. Nothing scrolls horizontally
at 390px. Tap targets 44px. Primary actions thumb-reachable. Every control has a press state
(the press, or an `active:` state on a small control), because a phone has no hover. The
fold is a contract: the welcome's Begin sits above 660 at 390 wide and 640 at 360, in both
locales (`tests/e2e/fold.spec.ts`). Tables become stacked ruled rows. Pages clear the tab bar
(60px and the home indicator's inset); `/sit` and `/start` hide it.

### Never

- **Em dashes.** Not in copy, not in comments. A comma, a colon, a full stop or parentheses.
- **Apologetics.** Never explain what the product is not, never answer a critic who is not in
  the room. Facts about the data are craftsmanship, not disclaimers.
- **Coined names.** The practice is "the snan", the artefact the "Sankalp Patra".
  `tests/unit/copy-guard.test.ts` fails the build on the old ones.
- **Officiants, priests, rites performed for anyone, subscriptions, gifting, tiers of
  service.** The product is the three minutes and the sheet. Anything else is an item in
  `plan.md` argued from data, never a quiet addition.
- Gradients, glows, blurs, soft shadows, rounded boxes. The press's hard ink walls are a
  solid box, not a soft shadow. Round things (the bindu, the sun, the seal) are SVG; the one
  rounded frame is the phone around the specimen. Tracked capitals are retired; the one
  display headline per screen is set in tight capitals. Labels above headings stay retired.
  See `DESIGNSYSTEM.md`.
- The band on the Patra, and anything that sells inside the sitting. One press per screen.
- A figure or a ranking with no number of ours behind it.
- **A sign-in before the first snan**, or a server write from a sitting, until the shared
  login is built on the owner's go.

### Known traps, each of which cost real debugging

- **Round computed SVG coordinates** (`.toFixed(2)`); raw floats hydrate differently.
- **The boot script is a real `<head>` child**; React refuses to hydrate a sync script
  directly under `<html>`. One script (`bootScript`, `src/lib/web/boot.ts`) stamps `data-js`,
  the theme, and `data-setup="1"` and `data-water` for a browser holding a finished sheet,
  before paint. `<When state="new" | "set">` marks each half of a page and `globals.css`
  hides the one that does not apply, so the welcome never flashes for someone set up. Its
  profile test must stay the same as `setupComplete`; `tests/unit/boot-script.test.ts` holds
  them together.
- **Islands read the stores with a `null` server snapshot** (`useStored` in
  `src/lib/web/store.ts`, `useProfile` and the rest in `stores.ts`), so the hydrating render matches the server HTML and
  the stored value arrives on the next render. Read the clock only then too. Anything else is
  React error 418.
- **iOS opens audio only inside a tap, and ignores `audio.volume`.** `unlockSound` creates or
  resumes the one `AudioContext` synchronously in the Begin tap; the river bed is an
  `<audio loop>` element routed through a `GainNode`. A locked phone suspends the context;
  a resume that fails leaves the sitting running in silence with "Tap for sound".
- **A share opened after an await is dropped on iOS**: `ShareSheet` holds the file before
  the tap.
- **`Permissions-Policy` must allow `geolocation=(self)`** in `next.config.ts`, or "Use my
  location" on `/start` fails without a prompt.
- **`next build` and `next dev` share `.next`**: one server per checkout, `PW_BASE_URL` for
  another port.
- **The proxy matcher skips `sounds/`**, beside `waters/` and `email/`; a file in `public/`
  that the matcher catches gets the locale rewrite and the site's 404.
- **`font-synthesis: none` on `.display`**; Eczar ships no italic, and a faked one is the tell.
- **Indic scripts need their own leading**; the type layer keys off `data-script`, not `lang`.
- **next/font options must be literal**; a spread fails the build.
- **`opengraph-image` is excluded from the proxy matcher**; the link cards live at
  `/opengraph-image/<lang>/...`, outside `/en/` (robots.txt disallows it), the old
  `/en/opengraph-image` is a rewrite, and scrapers do not follow redirects.
- **The band overhangs its column**; its section clips it (`overflow-x: clip`), or the page
  scrolls sideways at 390.
- **Marigold stays the same at night**; ink on it is `--on-marigold`, never `--ink`.
- **The image renderers have no stylesheet**; colours come from `src/lib/palette.ts`, and
  `tests/unit/palette.test.ts` fails when it drifts from `globals.css`. The browser's canvas
  painter (`src/lib/web/sheet-paint.ts`) reads the same file.
- **A hydration flake on production** (React error 418 on a share of loads, body identical
  between server and client) is open in `plan.md` with its measurements. Read that before
  touching the bundler or the head script.
- **`npm i <anything>` prunes `--no-save` installs.**

## The other files

| Path | What it holds |
| --- | --- |
| `ARCHITECTURE.md` | Stack, routing, the local-first data path, deployment |
| `brand/` | The portable brand kit: one README, `tokens.json` and the logo files from `npm run brand`, approved examples |
| [Snanify design system](https://claude.ai/artifact/KFBca7vdRjEVgZkzCq2ZqQ) | The same system as a Claude Design System artifact, for decks and designs; rebuilt from `brand/` and `DESIGNSYSTEM.md` when they change |
| `DESIGNSYSTEM.md` | Design system v3: the palette, type, the kit (press, seal, band, gauge, river), the logo, every surface, the shell and tab bar, the motions, voice, mobile first, the campaign layer, the app made native |
| `docs/superpowers/specs/2026-12-14-free-web-design.md` | The free, app-like website: the owner's asks, the design, the shared login's seven steps |
| `docs/superpowers/plans/2026-12-14-free-web.md` | Its build plan, task by task |
| `docs/payments-archive.md` | Where the paid flow is kept, what it was made of, and how to bring it back |
| `docs/research/occasions/` | The sourced research behind each long read |
| `docs/superpowers/specs/2026-10-17-design-system-v3-design.md` | The v3 spec, with the owner's choices and the designer's calls |
| `docs/design/v3-mockups/` | The approved v3 mockups and the surface checks |
| `plan.md` | The work queue: what waits for the owner's eyes, what waits for a go, what is done |
| `docs/seo/search-console.md` | The Search Console runbook and the hreflang contract |
| `docs/panchang-check.md` | The occasion dates checked against Drik Panchang |
| `apps/mobile/` | The free iOS and Android app; `store/` holds the listing, the privacy answers and the owner's submission checklist |
