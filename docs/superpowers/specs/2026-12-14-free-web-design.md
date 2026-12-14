# snanify.com, free and made like the app

14 December 2026. The owner's go for the website phase (Task 20 of
`docs/superpowers/plans/2026-10-28-free-apps.md`), widened: the whole site becomes the free
product, built to look, sound and feel like the iOS and Android app. Status: **draft, waits
for the owner's yes.**

## What the owner asked for

1. snanify.com free, with nothing to pay.
2. The site rebuilt to look and feel like the app, phones first, with the sounds and, where
   the browser allows, the touch.
3. A login that carries what a person does on the web into their app, and back. First: what
   that needs.
4. Why the traffic fell, and a regular, deep, dated publication so Google has reason to send
   people.
5. English and Hindi, or English alone if Hindi hurts.
6. The payment code kept safe on GitHub and on disk, with notes.

## What was found

- **Search.** Search Console, six months to 12 December: 43 clicks, 13,700 impressions,
  average position 9.8, CTR 0.3%. 50 pages indexed, 164 not (95 "discovered, currently not
  indexed"). Google never sent the traffic; the good weeks were the Meta ads (13 to 19
  October) and the LinkedIn push. Vercel Analytics would confirm the sources (the owner's
  sign-in).
- **Hindi earns its place.** Of the 43 clicks, 27 landed on `/hi` pages, and they hold about
  10,000 of the 13,700 impressions (`/hi/muhurat/kartik-snan-2026` alone: 5,330). Queries
  are Hinglish ("kartik snan kab hai 2026", "nahan kab kab hai 2026"). Keep both editions.
- **The app has no accounts today.** Its Clerk application was never created
  (`apps/mobile/store/checklist.md`, section 2), so versions 1.0 and 1.1.0 ship with accounts
  off. One shared login is therefore cheap now: there is nothing to migrate on the app side.
- **Payment** is archived: `docs/payments-archive.md`.

## Approaches

**A. The website becomes the app, in the browser (picked).** The same four tabs, the same
onboarding, the same sitting with its bell and river, a Patra drawn in the browser. It runs
with no account, on the phone's own storage, exactly as the app does. Sign-in is optional
and adds the sync. The reference pages stay as server-rendered pages for search.
Trade: a large client-side build, and a browser can do less than a phone (see "What a
browser cannot do").

**B. Keep the signed-in website and remove the price.** Smallest change: drop the credit
check, keep Clerk in front of the sitting. Trade: it is the old site, a sign-in wall before
the first snan, and nothing like the app. Fails the brief.

**C. Ship the Expo app's web build at snanify.com.** One codebase, truly the app. Trade: Skia
and the native modules need web ports, the reference pages lose server rendering and with it
search, and the fold and speed contracts go. Fails on search.

## The design

### Routes

| Route | What it is |
| --- | --- |
| `/` | The Snan tab. First visit: the welcome (headline, the free seal, Begin) with the landing's selling sections below for search. After setup: today (headline by hour, the gauge, the day's panchang, the week chain, the next occasion, the pinned Begin, or Share once done). |
| `/muhurat` | The Muhurat tab: the next occasion, the list, the reminder choices. `/muhurat/[occasion]` stays. |
| `/rivers` | The Rivers tab: my water large, five compact. `/rivers/[river]` gains "Sit at this water". |
| `/patras` | The Patras tab: the month and every sheet, each opening `/patras/[day]`. |
| `/start` | Onboarding: welcome, place, water, sheet (names, prayer, photo beside the live specimen), sankalp. |
| `/sit` | The sitting, full screen: reading, breath, sankalp hold, stillness, mark. |
| `/settings` | Day or night, language, sound, edit the sheet, reminders, the account. |
| `/panchang`, `/live`, `/kumbh`, `/faq`, `/about`, `/privacy`, `/terms` | Stay, restyled into the shell. |
| `/p/[id]` | Stays: every sheet already sent keeps its link, and a signed-in person's sheets get one. |
| `/begin`, `/setup`, `/today`, `/account`, `/snan`, `/specimen` | 308 to their new homes in `src/proxy.ts`. |

### The shell

Nav C, the app's tab bar: a fixed ink bar at the foot under 768px, four tabs, the marigold
block sliding to the active one in 240ms. On a desktop the same four sit in the masthead and
the page keeps a phone-width column for the product screens. The site gets a web manifest so
"Add to Home Screen" opens it with no browser bars, on the tab bar.

### State

Local first, mirroring the app's stores: `snanify.profile`, `snanify.settings`,
`snanify.patras` in `localStorage`, images in IndexedDB. The first snan needs no account, no
email, nothing. The data shapes are the app's own (`apps/mobile/src/store`), moved to
`src/lib` so both import one definition through `src/shared/app.ts`.

### Sound and touch

- The bell, the soft bell and the six river beds from `apps/mobile/assets/sounds`, played
  with Web Audio on the app's cue sheet (`cuesFor`) and the app's volume by flow band. The
  context opens on the Begin tap. Only the chosen river's bed is fetched. Sound has a switch
  in Settings.
- Touch: `navigator.vibrate` on Android, on the app's pattern (each press, each second of
  the hold, the breath, the mark). On an iPhone the browser gives one light tick on a tap
  and nothing on a timer; the app is where the full touch lives, and the site says so once,
  after the first mark, beside the store badge.

### The Patra

Drawn in the browser from the existing sheet renderer, saved in IndexedDB, shared through
the Web Share API with the image attached and the line and link the app sends. The fallback
where a browser cannot share a file: WhatsApp's link with the text, and a Save image press.

### Reminders

The calendar file and, for someone signed in, the email at the chosen hour, as today. Web
Push is a later item (on an iPhone it works only from the home-screen icon).

### Payment out

Every file in `docs/payments-archive.md` leaves `main`; the compiler and the tests find the
stragglers. The `purchases` and `credit_ledger` tables stay in the database and in
`schema.ts`, marked archived, so no migration drops a row. The Meta Pixel keeps PageView and
gains CompleteRegistration on the first mark; the purchase events go. `CLAUDE.md`,
`ARCHITECTURE.md`, `DESIGNSYSTEM.md` and `plan.md` are rewritten to the free product.

### One login, web and app

One Clerk production instance for both, and `sittings` as the one record.

| Step | Who | Size | Needs a store release |
| --- | --- | --- | --- |
| 1. Clerk production instance on snanify.com; Apple Services ID and key; Google web, iOS and Android client ids; the `snanify://` redirect; self-delete on | Owner | S | no |
| 2. `sittings` gains `source` and takes app mornings; one morning per day, the first one wins; `/api/app/v2/sync` (profile per field, mornings by day) | Build | M | no |
| 3. The server draws a sheet for every synced morning, so each has a `/p/[id]`; one portrait key | Build | M | no |
| 4. The website signs in optionally ("Keep your mornings safe") and syncs its local stores | Build | M | no |
| 5. `/privacy` in both editions, the store privacy forms | Build, owner | S | forms only |
| 6. App 1.2.0: the shared key, sync on each mark and on open, web mornings in the shelf | iOS and Android chats | M | **yes, both stores** |
| 7. Retire `/api/app/v1/backup` once 1.2.0 is adopted | Build | S | no |

Versions 1.0 and 1.1.0 keep working throughout: they cannot sign in and never call the
backup route.

### The dated publication

The occasion pages already hold the impressions, so the depth goes onto them, at the URLs
Google knows, instead of onto a separate blog that would compete with them.

- Each `/muhurat/[occasion]` page gains a long read, 900 to 1,400 words per edition, written
  for that occasion alone: where the day comes from (the text, the story), how it is kept at
  each of the waters that keep it, what families do at home, the day's exact windows from
  our own engine for the reader's city, the river's usual flow that week from our own
  series, and the questions people type ("kab hai", "snan ka samay"). Hindi is written as
  Hindi, with the Hinglish query forms in the headings.
- Every factual line carries a source kept in the content file (the Purana and chapter, a
  temple trust, a gazetteer, Drik Panchang for the date check). Timings and figures come
  only from `src/lib/sky.ts` and `src/lib/riverdata.ts`.
- `/calendar`: the next ninety days as one hub, linked from the Snan tab and the footer, so
  every article is two clicks from the home page.
- A weekly scheduled task drafts the articles for occasions four to six weeks ahead
  (indexing takes weeks), runs the copy guard and the similarity check, commits and pushes.
  The first batch covers Vaikuntha Ekadashi, Paush Purnima, Makar Sankranti, Mauni Amavasya,
  Basant Panchami, Magh Purnima and Maha Shivaratri 2027.
- Titles and descriptions are rewritten for the click: position 9.8 with 0.3% CTR says the
  snippet loses, not only the rank.

### What a browser cannot do

Local notifications at 5:40 with the site closed; touch on an iPhone beyond one tick; sound
that respects the ring switch on an iPhone. Each of these is a reason the site ends its
first mark on the store badge.

## Calls made for the owner, to keep or reverse

- No account before the first snan; sign-in optional.
- Both editions stay.
- Depth on the occasion pages, and `/calendar`, instead of `/blog`.
- `/snan` and `/specimen` fold into `/`.
- The payment tables stay in the database.
- The fold contract moves to the new welcome: Begin above 660 at 390 wide.

## Order of work

1. The free, app-like site (shell, stores, onboarding, sitting with sound and touch, Patras,
   settings), payment out, the docs rewritten. Opus builders, one per area, reviewed here.
2. The dated publication: the first seven long reads, `/calendar`, the weekly task.
3. The shared login, server and website (steps 2 to 5), behind the owner's step 1.
4. App 1.2.0, briefed into the iOS and Android chats.

## Verification

`npm run lint`, `npx tsc --noEmit`, `npm test`, the app's own `tsc` and `jest` (the shared
boundary moves), Playwright at 390 by 844 in both editions, a real sitting end to end in the
preview with the sound on, and the fold test rewritten for the welcome.
