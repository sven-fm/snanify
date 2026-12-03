# Snanify: the queue

What waits on whom. The spec is `CLAUDE.md`, the build `ARCHITECTURE.md`, the design
language `DESIGNSYSTEM.md`. Done items drop to the log at the foot, one line each.

---

## For you to review

1. **Switch the Meta Pixel on, your steps. P1.** In Meta Business Suite, Events Manager:
   create a dataset (the pixel) for snanify.com and copy its ID; under Settings, generate a
   Conversions API access token. In Vercel, set `NEXT_PUBLIC_META_PIXEL_ID` and
   `META_CAPI_TOKEN` for Production and redeploy (the ID is compiled into the page). To watch
   a test purchase arrive, set `META_TEST_EVENT_CODE` from the Test events tab, then remove
   it. Verify the domain in Business Settings. In the EU, the EEA, the UK and Switzerland the
   cookie notice appears once the ID is set, and Meta loads there only after a yes.
2. **Bing and the index, your steps. P1.** In Bing Webmaster Tools: add
   `https://www.snanify.com/` (or the domain by DNS), submit its sitemap, remove the old
   non-www sitemap; submit the top ten URLs by hand. Win five to ten real referring
   domains. Re-check coverage on 9 and 23 October 2026.
3. **Design system v3, your eyes on it. P1.** Live on production since 18 October, with
   the first round of your feedback merged the same day; read `DESIGNSYSTEM.md` for what it
   is. On your phone, on production, by day and by night, in both editions: the landing (the fold inside the
   Instagram browser), `/snan`, `/begin`, setup, a real sitting on a test account, the
   Patra image and `/p/[id]`, `/account`, the reference pages, a reminder email, the link
   card, the icons. Production writes real rows, so sit only with a test account.
   - *The Hindi drafts, for your pass.* Every v3 Hindi line is a draft. In particular: the
     plain river sentences ("इस समय के हिसाब से…" may read as "right now"; perhaps "साल के इस
     समय के हिसाब से"); the price seal "11 / सुबहें / ₹501 में"; the masthead's "शुरू" (cut
     to fit at 360); the ready line, which differs from the spec's example; "ग्यारह सुबहें ₹501
     में।" for rupee readers; the "अधिकतर लोग" lines about how the tradition is kept, left as
     description of practice.
   - *The calls made for you, to keep or reverse.* The sun about a third hidden by the
     horizon (one constant); the landing's river is the approved horizon drawing
     (`RiverFlow`, unused, deleted on 18 October); the morning badge from the second morning, counted
     across all waters; "N mornings left" on the owner's Patra page; the link card drawn in
     v3 for old sheets too, while sent mementos stay as sent; the masthead Begin still on
     `/begin/done`; the stillness block on `/snan`; a few headlines accent a word other than
     the river; two full rivers on the landing (the hero and the footer's); the festival
     panel appears after hydration; "punya kaal" kept on the muhurat pages as the name of a
     time window.
   - *Still to see in the real world.* The bordered email button in Outlook and Gmail, and
     the Hindi email in Georgia's fallback for Devanagari; the wordmark's `foreignObject`
     on `/rivers` in iOS Safari; the signed-in `/begin` and setup on a real account.
   - *Yours to do after the cutover.* Swap the Facebook Page avatar and the ad account's
     image from `public/brand-1024.png`; approve the v3 creatives for Meta (a swap resets
     delivery learning); the ad videos still show the 13 October recording of the old app,
     so re-record a sitting once v3 is live.

4. **Share now on a real phone. P1.** On an iPhone and an Android phone with WhatsApp, share
   from the mark (no device build exists yet) and check that the line arrives with the
   image. If WhatsApp on iOS drops the text, record it here.
5. **The apps into the stores, your steps. P1.** Newconic's Apple and Google accounts are
   approved, the App Store Connect key is in `eas.json` and the three app migrations ran on
   production (3 December). Left, in order in `apps/mobile/store/checklist.md`: the Expo
   project (`eas init`), the app's own Clerk application, the link variables on Vercel,
   the device checks, then TestFlight and Play's internal track. One blocker before
   submission: the app section of `/privacy`, Task 20 of
   `docs/superpowers/plans/2026-10-28-free-apps.md`, which waits for your go.

## Figures in use

| Figure | Where | Source |
| --- | --- | --- |
| 200,000+ snans on snanify.com (2 लाख+ स्नान) | App Store: screenshot 1, promotional text, description opening, both languages (`apps/mobile/store/`) | The owner, 3 December 2026: completed sittings on the website. Back it with the `sittings` count before submission and refresh it at each listing update |

## Waiting for your go

1. **The hydration flake. P2.** React error 418 on 13 of 72 loads in the ten minutes
   after a production deploy, 0 of 118 afterwards, HTML byte-identical, none on a cold
   preview. A transient of the deploy, not the markup. `scripts/hydration-probe.mjs`
   measures it. Next step if it matters: a preview with `<Analytics />` swapped for
   `@vercel/analytics/react`, probed in its first ten minutes.
2. **A voice of its own for each indexed city. P1.** A "Snan in <City>" section for the
   thirty cities in `INDEXABLE_CITIES`, en and hi, 150 to 250 words each: local mandirs
   and community centres (name and neighbourhood), the water people use, the DST shift
   against IST, the festivals kept there. Only facts that can be sourced. Gate:
   `npm run seo:similarity` at or below 0.5 on every pair (twelve pairs are above it
   today; Brampton and Mississauga at 0.78). Then, once more than sixty of the seventy
   routes are indexed, the next twenty cities, each with its content first.
3. **Small things. P3.** A webhook e2e test in Stripe test mode; `sameAs` on the
   Organization now that the Facebook Page exists (`src/components/StructuredData.tsx`
   still says no profile is verified).

## After launch, argued from data

Razorpay and UPI when an Indian entity exists; gifting a pack to a parent; parva-day
folios and the email the day before; a third locale chosen from the zone data in
`users`; remembrance sittings, with their own plan.

---

## Done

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
