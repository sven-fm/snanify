# Snanify: the queue

What waits on whom. The spec is `CLAUDE.md`, the build `ARCHITECTURE.md`, the design
language `DESIGNSYSTEM.md`. Done items drop to the log at the foot, one line each.

---

## For you to review

1. **The free site on a real iPhone and a real Android phone. P1.** Before `free-web` goes to
   `main`: on its Vercel preview, in Safari on an iPhone and Chrome on an Android phone, in
   both editions, by day and by night. Walk: a first visit to `/` (the welcome, the fold
   inside the Instagram browser), `/start` to the end (refuse location once, then search a
   city; a photograph; an example sankalp), a full snan with sound on, Share now to WhatsApp,
   Add to Home Screen and open from the icon, and a reload in the middle of a sitting. Record
   here what each phone did. These could only be confirmed on a real phone:
   - *iPhone:* the river bed starts after the Begin tap (the unlock); the sound comes back
     after the phone locks and unlocks mid-sitting, or "Tap for sound" shows and works; the
     ring switch silences the sitting (Safari 17 and later); the hold's light tick under the
     thumb; the sheet arrives in WhatsApp as an image with the line (file sharing); the
     keyboard does not cover the press on `/start`; a HEIC photograph from the camera roll
     makes a portrait; the safe areas around the tab bar, the pinned press and the sitting.
   - *Android:* the vibration on the hold, the breath and the mark; the screen stays on
     through the stillness (the wake lock); the sheet arrives in WhatsApp as an image (file
     sharing).
2. **The calls made for you, to keep or reverse. P1.** From the spec and the plan of 14
   December 2026:
   - No account before the first snan; sign-in optional, on `/settings/account`.
   - Both editions stay (Hindi holds most of the impressions; see "Search, measured").
   - Depth on the occasion pages and `/calendar`, in place of a `/blog`.
   - `/snan` and `/specimen` fold into `/`; `/today` into `/`; `/account` into
     `/settings/account`.
   - The payment tables stay in the database, every row kept.
   - The fold contract moves to the welcome: Begin above 660 at 390 wide.
   - People holding unspent paid mornings: everything is free now. A refund or a note to
     them is yours to decide; the spec is silent.
   - The reminder email narrows to people who sat in the last thirty days. A website sitting
     writes no row, so thirty days after `free-web` reaches `main` the email reaches nobody
     until the shared login lands. Keep it, or switch the cron off.
   - `/terms` keeps its refund paragraph for past purchases until you rewrite it.
3. **Disable the Stripe webhook endpoint, your step. P1.** In the Stripe dashboard, once
   `free-web` is on `main`: Developers, Webhooks, the snanify.com endpoint, Disable. The
   route is gone, so every event would fail and retry. Products, prices and Managed Payments
   stay as they are (`docs/payments-archive.md`).
4. **The ads still sell packs. P1.** `ads/src/copy.mjs` says "Eleven mornings for eleven."
   and "₹501", and the creatives running in Meta carry the price. With the site free, a click
   lands on a page with no price. Re-render the creatives with the free seal and swap them
   (a swap resets delivery learning).
5. **The long reads' weak sources, for your read. P2.** The two published long reads stand on
   every source they cite, but three of those sources are thin:
   - Makar Sankranti 2027, the Mathura paragraph: one Amar Ujala headline from 2026, with no
     ghat named in what was readable (`docs/research/occasions/makar-sankranti-2027.md`,
     item 25).
   - Vaikuntha Ekadashi 2026, the story of King Vaikhanasa and the Purana chapters behind it:
     cited through Wikipedia (Mokshada Ekadashi), which names the Brahmanda and Padma
     Puranas; the chapters are unverified. Srirangam's crowds are cited through Wikipedia too.
   - Vaikuntha Ekadashi 2026, the north-India custom (the morning bath at Har Ki Pauri and the
     Sangam): the research found no web source specific to this ekadashi at either ghat
     (item 19, its weakest area).
6. **Search Console after launch, your steps. P1.** Once `free-web` is on `main`: submit
   `https://www.snanify.com/sitemap.xml` again (it now lists `/calendar` in both editions and
   drops `/snan`); request indexing for `/muhurat/vaikuntha-ekadashi-2026`,
   `/muhurat/makar-sankranti-2027`, `/calendar`, and their `/hi` twins. Watch the CTR on the
   two long reads' new titles against the 0.3 percent below.
7. **Switch the Meta Pixel on, your steps. P1.** In Meta Business Suite, Events Manager:
   create a dataset (the pixel) for snanify.com and copy its ID. In Vercel, set
   `NEXT_PUBLIC_META_PIXEL_ID` for Production and redeploy (the ID is compiled into the
   page). The site sends PageView, and CompleteRegistration on a browser's first mark; the
   Conversions API left with the purchase event, so `META_CAPI_TOKEN` is unused. Verify the
   domain in Business Settings. In the EU, the EEA, the UK and Switzerland the cookie notice
   appears once the ID is set, and Meta loads there only after a yes.
8. **Bing and the index, your steps. P1.** In Bing Webmaster Tools: add
   `https://www.snanify.com/` (or the domain by DNS), submit its sitemap, remove the old
   non-www sitemap; submit the top ten URLs by hand. Win five to ten real referring domains.
9. **Design system v3, what is left to see. P2.**
   - *The Hindi drafts, for your pass.* The plain river sentences ("इस समय के हिसाब से…" may
     read as "right now"; perhaps "साल के इस समय के हिसाब से"); the "अधिकतर लोग" lines about
     how the tradition is kept, left as description of practice; every web-only line in
     `src/content/web/`.
   - *The calls made for you, to keep or reverse.* The sun about a third hidden by the
     horizon (one constant); the morning badge from the second morning, counted across all
     waters; the link card drawn in v3 for old sheets too, while sent mementos stay as sent;
     a few headlines accent a word other than the river; two full rivers on the welcome (its
     own and the footer's); the festival panel appears after hydration; "punya kaal" kept on
     the muhurat pages as the name of a time window.
   - *Still to see in the real world.* The bordered email button in Outlook and Gmail, and
     the Hindi email in Georgia's fallback for Devanagari; the wordmark's `foreignObject`
     on `/rivers` in iOS Safari.
   - *Yours to do.* Swap the Facebook Page avatar and the ad account's image from
     `public/brand-1024.png`; re-record a sitting for the ad videos on the free site.
10. **The apps into the stores, your steps. P1.** Newconic's Apple and Google accounts are
   approved, the App Store Connect key is in `eas.json` and the three app migrations ran on
   production (3 December). Left, in order in `apps/mobile/store/checklist.md`: the Expo
   project (`eas init`), the link variables on Vercel, the device checks, then TestFlight and
   Play's internal track. The app signs in through the website's Clerk instance
   (14 December 2026): the backup route verifies with `CLERK_SECRET_KEY`, and app 1.1.1
   carries the publishable key once Native API is on in Clerk. Until the stores carry the app, `/a` lands on the site, and the
   note after a first mark ("The free Snanify app adds...") points at an app a reader cannot
   get yet; hold it, or accept it for the weeks until launch.
11. **The twelve-hour clock and the plain river words, checked in a browser. P2.** Verified
   on 16 December 2026 (fold, hydration, 390 and 360 layouts, the Patra foot, the long reads'
   times against the engine). Fixed: a time split from its "AM" on the Snan tab's panchang
   card at 360 wide (now held whole by `holdClock` in `src/lib/clock.ts`), and "spate" left
   in the Godavari's reading note. Yours to decide, left as written:
   - The daily reminder line reads "Each morning at 6:45 PM" when an evening hour is picked
     (`src/content/app/muhurat.ts`, `daily.fixed`); the Hindi says "रोज़ शाम 6:45 पर".
   - "Six rivers" (the app's Rivers tab, `/live`'s headline, the "All six rivers" links) sits
     beside "the six waters" in about twenty web lines and "छह जल" in the Hindi
     (`/rivers`, `/panchang`, the Muhurat index, the river pages' back link). One name or both?
   - Makar Sankranti 2027, Hindi: "15 जनवरी की सुबह 3:27 IST" for 2028 (the clock helper's
     word for 3:27 is "रात"), and Vaikuntha Ekadashi, Hindi: "सुबह 5:15 बजे" (the site's form
     elsewhere is "सुबह 5:15").
   - At 360 x 640, set up, the week row's third line ("today.") sits under the pinned
     Begin press until the page scrolls.

## Figures in use

| Figure | Where | Source |
| --- | --- | --- |
| 200,000+ snans on snanify.com (2 लाख+ स्नान) | App Store: screenshot 1, promotional text, description opening, both languages (`apps/mobile/store/`) | The owner, 3 December 2026: completed sittings on the website. Back it with the `sittings` count before submission and refresh it at each listing update |

Any usage figure needs its source in this table before it appears on the site. The welcome
carries none while `PROOF_IS_PLACEHOLDER` is true (`src/content/app/welcome.ts`). A website
sitting now lives in the browser, so the website's sittings from 14 December 2026 are counted
by the `sitting_done` event in Vercel Analytics, beside the `sittings` rows from before.

## Search, measured

Search Console, the six months to 12 December 2026: 43 clicks, 13,700 impressions, average
position 9.8, CTR 0.3 percent, 50 pages indexed (164 not, 95 of them "discovered, currently
not indexed"). 27 of the 43 clicks landed on `/hi` pages, which hold about 10,000 of the
impressions (`/hi/muhurat/kartik-snan-2026` alone 5,330), on Hinglish queries ("kartik snan
kab hai 2026"). Google never sent the traffic; the good weeks were the Meta ads (13 to 19
October) and the LinkedIn push. Position 9.8 with 0.3 percent says the snippet loses, as well
as the rank: hence the long reads' titles.

## Waiting for your go

1. **One login for the website and the app. P1.** One Clerk production instance for both,
   and `sittings` as the one record (the spec's "One login, web and app"). In order:
   1. *Yours, S.* The Clerk production instance on snanify.com; an Apple Services ID and key;
      Google's web, iOS and Android client ids; the `snanify://` redirect; self-delete on.
   2. *Build, M.* `sittings` gains `source` and takes app mornings, one a day, the first one
      winning; `/api/app/v2/sync` (the profile per field, the mornings by day).
   3. *Build, M.* The server draws a sheet for every synced morning, so each has a
      `/p/[id]`; one portrait key.
   4. *Build, M.* The website signs in optionally ("Keep your mornings safe") and syncs its
      local stores.
   5. *Build and yours, S.* `/privacy` in both editions; the store privacy forms (yours).
   6. *The iOS and Android chats, M, both stores.* App 1.2.0: the shared key, a sync on each
      mark and on open, the website's mornings on the shelf.
   7. *Build, S.* Retire `/api/app/v1/backup` once 1.2.0 is adopted.
   Versions 1.0 and 1.1.0 keep working throughout: they cannot sign in and never call the
   backup route.
2. **The weekly long reads. P1.** A scheduled task, weekly, that drafts the long reads for
   the occasions four to six weeks ahead from `docs/research/occasions/`, runs the copy guard,
   `tests/unit/longreads.test.ts` and `npm run seo:similarity`, then commits and pushes. Five
   researched and waiting: Paush Purnima, Mauni Amavasya, Basant Panchami, Magh Purnima and
   Maha Shivaratri 2027. No such task is scheduled yet.
3. **The hydration flake. P2.** React error 418 on 13 of 72 loads in the ten minutes
   after a production deploy, 0 of 118 afterwards, HTML byte-identical, none on a cold
   preview. A transient of the deploy, not the markup. `scripts/hydration-probe.mjs`
   measures it; run it again against the free site's preview, since the boot script and
   the islands are new. Next step if it matters: a preview with `<Analytics />` swapped for
   `@vercel/analytics/react`, probed in its first ten minutes.
4. **A voice of its own for each indexed city. P1.** A "Snan in <City>" section for the
   thirty cities in `INDEXABLE_CITIES`, en and hi, 150 to 250 words each: local mandirs
   and community centres (name and neighbourhood), the water people use, the DST shift
   against IST, the festivals kept there. Only facts that can be sourced. Gate:
   `npm run seo:similarity` at or below 0.5 on every pair (twelve pairs are above it
   today; Brampton and Mississauga at 0.78). Then, once more than sixty of the seventy
   routes are indexed, the next twenty cities, each with its content first.
5. **Small things. P3.**
   - `sameAs` on the Organization now that the Facebook Page exists
     (`src/components/StructuredData.tsx` still says no profile is verified).
   - `/calendar` from the Snan tab: the spec links it from there and the footer; today it
     has the footer and `/muhurat`.
   - The copy guard's `PRODUCT` set (no source talk) lists the older product modules only;
     add the product files of `src/content/app` and `src/content/web` (the Rivers tab's
     source line stays allowed).
   - `tests/e2e/patra-print.spec.ts` on `/p/specimen?worst=1` fails on days whose date and
     tithi wrap the sheet's header onto two lines in English (14 December 2026: "14 December
     2026 · Shukla Panchami", ratio 3.508 against 3.5). The fixture follows today's date, so
     the measure moves with the calendar; pin the fixture's date or raise
     `PRINT_WORST_RATIO` to 3.55.
   - Dead code left by the cut: the `data-until-scrolled` and `data-past-hero` rules in
     `globals.css`, `ThemeToggle.tsx` (Settings sets the theme now), the old masthead props
     `Header` still accepts, and `src/db/index.ts`'s comment about the credit ledger.
   - Web Push for reminders (on an iPhone it works only from the home-screen icon).

## After launch, argued from data

Parva-day folios and the email the day before; a third locale chosen from the zone data in
`users` and the analytics; remembrance sittings, with their own plan. Payment, Razorpay or
anything priced comes back only on your word (`docs/payments-archive.md`).

---

## Done

### 14 December 2026

- **snanify.com free, made like the app**, on `free-web`, to the spec and plan of 14 December
  in `docs/superpowers/`. Not yet on `main`; the preview walk above comes first.
- The research for the first seven occasion long reads (`docs/research/occasions/`).
- The app's stores, sheet layout and copy moved into the site (`src/lib/local`,
  `src/lib/patra-sheet`, `src/content/app`), one definition for both through
  `src/shared/app.ts`.
- The browser keeps the app's three stores; one boot script marks a set-up browser before
  paint, so the welcome never flashes.
- The app's bell, soft tone, six river beds and touch in the browser.
- The tab bar at the foot, the four tabs in the masthead on a desktop, a manifest that opens
  on the Snan tab.
- The Sankalp Patra drawn on a canvas from the app's layout, kept in IndexedDB, shared as an
  image.
- `PW_BASE_URL` points Playwright at a dev server on another port.
- The Rivers and Muhurat tabs: my water first, the next occasion, reminders as a calendar
  file.
- `/start` (place, water, sheet, sankalp) and `/settings`.
- The Patras tab: a dated shelf with each sheet's share state.
- The Snan tab: the welcome for a first visit, today for someone set up.
- The snan at `/sit` with sound and touch, the morning kept in the browser.
- The Magh Mela's order and Haridwar's 2027 Kumbh corrected from the research.
- Long reads on Vaikuntha Ekadashi 2026 and Makar Sankranti 2027, sourced, with Article and
  FAQPage nodes.
- `/calendar`, the snan dates of the next ninety days, in the sitemap and the footer.
- Payment out: Stripe, the packs, the ledger reads and `/begin` gone; the old routes folded;
  Clerk only on the account and a sheet's owner view; the paid flow kept at the tag
  `paid-flow-2026-12-14` (`docs/payments-archive.md`).
- `CLAUDE.md`, `ARCHITECTURE.md`, `DESIGNSYSTEM.md`, this queue and `/llms.txt` rewritten to
  the free product.
- Removed from the queue as paid-only: the webhook e2e test in Stripe test mode; gifting a
  pack; the Hindi price seal and the "₹501" line.


### 28 October to 3 December 2026

- **The free iOS and Android apps**, merged on 3 December from `apps`, to the spec and plan
  in `docs/superpowers/`: the Expo app in `apps/mobile` on the shared boundary
  `src/shared/app.ts`, the `app` schema (migrations 0003 to 0005, run on production), the
  three routes under `/api/app/v1`, the smart link `/a` and the two `.well-known` files.
  The new-user review of 29 October (`docs/apps/2026-10-29-new-user-review.md`) answered
  the same week: a welcome before the city, the live sheet beside the names, reminders asked
  before the first snan, a Snan tab that knows today.
- Newconic's Apple and Google developer accounts approved; iOS submits with the App Store
  Connect API key (3 December).
- Newconic Ventures UG named as the operator in the footer, `/privacy` and `/terms`
  (2 November).
- `DESIGNSYSTEM.md`, `CLAUDE.md`, `ARCHITECTURE.md`, `brand/` and the Design System
  artifact brought into line with the v3 code (3 December).

### 18 and 19 October 2026

- The owner's first round of feedback on v3, merged as `v3-feedback-1`: top-ups show the
  packs alone, `/account` for someone with mornings in hand, one sheet on the owner's
  Patra page with the sankalp under it, the setup autosave, the reference pages, a link card
  for every major page, deletion through `/sign-out`.
- The portable brand kit in `brand/`: tokens and logos generated from the app's sources,
  the brand book, a test holding the README's palette table to `palette.ts`.
- The Facebook Page in PLAIN, its thirty-day calendar, the LinkedIn launch video, and the
  walkthrough live in a phone on `/snan`.

### 17 and 18 October 2026

- **Design system v3, one family, loud and calm**, on `design-v3`, to the spec in
  `docs/superpowers/specs/2026-10-17-design-system-v3-design.md`. One palette for the site,
  the Patra, the emails and the ads (one red, one yellow, the river's teal); the kit lifted
  from the ads (the press, the seal, the band, the label, the gauge, the river as strip,
  full river and night river); the horizon-sun mark and a one-weight wordmark on every
  surface and icon; every route rebuilt at 390 first, with the fold held at 390 x 660 and
  360 x 640; the snan calm and selling nothing, the mark ending on "Send it to the family";
  the Patra with the names one per line, the person's own photograph pinned, the morning
  badge from the second morning and the flow-seeded river at the foot, sent sheets kept as
  sent; the reminder led by the river's state; the voice bold about what is true, guarded
  in `copy-guard`; every ad set re-rendered. The 15 October marks (tilak, kumkum, mauli,
  diya, petals), `impress` and `.warm` are retired. `DESIGNSYSTEM.md` rewritten to it.
- The 15 October design rollout (haldi, the puja marks, the bazaar campaign layer), done in
  six phases that day, is superseded by v3.

### 13 October 2026

- The hero says what this is, above the fold inside the Instagram browser; the specimen
  under it, a New York family at 06:12 all year; the river in words first everywhere
  (`src/content/flow.ts`); a place, never an IANA key, on the sheet and in setup.
- Sign-in in the site's own look with the three steps; `/about` with the two founders;
  "Why eleven?" answered with shagun; the stillness answer corrected.
- The Meta Pixel and Purchase through the Conversions API, and the cookie notice, shown only
  in the EU, the EEA, the UK and Switzerland, with the choice on `/privacy`.

### 25 September 2026

- The index cut to seventy routes a locale (`src/lib/indexable.ts`): thirty cities, the
  dated occasions within 180 days plus Ganga Dussehra 2027, which already earns
  impressions; the rest `noindex, follow`, out of the sitemap, still live. IndexNow by hand
  only, at most 100 changed URLs a run; the deploy workflow gone. Eight nearest cities on
  a city page, not the whole country. A shorter homepage description; no `Host:` in
  robots.txt. `npm run seo:check` and `npm run seo:similarity`.

### 16 September 2026

- Reviewed and approved on the phone: the whole order, a real face through `/setup`, Pay as a stranger, the firewall rule, the city pages and the loop, the panchang after the fix.
- Twenty-two more dated occasion pages, Sharad Purnima 2026 to Janmashtami 2027, each read against Drik; Kaveri Sankramana by its own name; snippets that open with the day.
- The calendar to September 2028: thirty-two dated pages, five read against Drik; the Samvat computed; every page remade daily.
- `/panchang` split: the directory of 301 cities in 48 countries behind a filter, the shraddha guide on `/panchang/shraddha`, the occasion register and the clock table folded into `/muhurat`; the sitting looped on `/snan`.
- The panchang read off Drik: ayanamsa refitted, sun aberration in the tithi, a sankranti after sunset kept the next morning, a two-sunrise ekadashi on the second. Record in `docs/panchang-check.md`.
- The portrait in the five tones of the river plates.
- BotID on Pay and setup; a rate limit on the sheet image and the specimen; failures that cost somebody something mail the owner.
- A ruled hour picker on `/setup`; the Vercel CLI current; the 404 page's console line is the 404 itself.
- Decided: Apple Pay and Google Pay on; one database; the footer tagline stays.
- The repo without its past: forty parked locale files, the officiant-era docs, the two-tier locale types, the old names.
- Pounds live, tax-inclusive prices outside the US; the seed gone from every output; the distance to the water on the sheet.
- The account drawer on the phone; the sheet says where to get one; the recipient's page leads with the offer.
- The memento's plate and guilloche; a live clock on `/muhurat`; the sitting's water slowed, the stillness dark, the breath in red.
- Every "free to read" line gone; `/live` water flowing downward, a new Shipra plate; `/panchang` calendar first.
- The specimen in a phone on `/`, `/snan` and `/begin`, with the buyer's own names once set up.
- Set up before paying; one sign-in screen; one press of Pay across a sign-in; eleven first, the count as the name.
- Security: Next 16.3.5, the charge from the geo header, CSP, dotted paths 404, deletion order, constant-time cron secret.
- `/p/[id]` and `/begin` out of the Clerk route group: 320 KB of script became 10 KB.
- Press states, the four motions, photographs on a plate, the masthead's fold, ruled form marks.
- Copy: one figure a day; the FAQ without the critic's question; the 404 in the site's voice; the brand Latin in Hindi; `/llms.txt`.
- Reminders with one-tap unsubscribe; manifest, icons, theme colour, a calendar file.
- CI on `main`; `build-plan.md` and `README.md` folded away; `CLAUDE.md`, `ARCHITECTURE.md`, `DESIGNSYSTEM.md` rewritten to what is true.

### 7 to 16 September 2026

The build from nothing to the first real morning: two locales; Clerk, Neon and the ledger;
Stripe Checkout with Managed Payments and a webhook that books once; setup; the sitting;
the Sankalp Patra and its memento; the reminder and the register; occasion dates from
rules; the first real purchase, sitting and sheet.
