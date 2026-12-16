# Design system

**One family, loud and calm.** The site is the ad, translated into a quieter register. A
person who taps a yellow ad lands on the same red, the same yellow, the same river and the
same press, and knows in the first second they are in the right place. The colours and the
pieces repeat from the ad through the landing, the snan, the Sankalp Patra in the family's
WhatsApp, and the next morning's email.

This is v3, built from the spec in
`docs/superpowers/specs/2026-10-17-design-system-v3-design.md` (17 October 2026) and live on
`main` since 18 October 2026. The
approved mockups are in `docs/design/v3-mockups/`; the `.html` files animate and their
buttons press. Where a mockup and this document disagree, this document wins. The tokens
and utilities live in `src/app/globals.css`; the hex values for renderers with no stylesheet
live in `src/lib/palette.ts`.

Since 14 December 2026 the website is free and wears the app's frame: the four tabs, the
app's onboarding, the sitting with its bell and river, the Patra drawn in the browser
(`docs/superpowers/specs/2026-12-14-free-web-design.md`). The surfaces below are that site.
The paid screens' pieces (the price seal, the pack picker, the label with a price) are
retired here and kept with the paid flow at the tag `paid-flow-2026-12-14`
(`docs/payments-archive.md`).

`brand/` is this document's summary for anyone outside the code (ads, posts, decks, an
outside designer): one README, the generated tokens and logos, and the brand book. This
document stays canonical; change a rule here first, then in `brand/README.md`.

---

## What the design is for

Three things, in this order:

1. **Begin.** The welcome's one press, and the free seal beside it, are the clearest things
   on a first visit.
2. **Sit the snan.** Three calm minutes, the same every morning; only the river changes.
3. **Send it home.** The Sankalp Patra is made to land well in a family WhatsApp group.

A screen earns each element by serving one of those. Decoration that means nothing comes
out: the petals were cut for exactly that.

**One family, three volumes.** The ads shout. The welcome on `/` speaks up: bold, warm, one
push. The Snan tab, onboarding, the snan, the Patra, the tabs and the emails speak softly:
short, calm, still active. Every piece below says where it may appear, and the
limits are part of the design.

**It fails if** the site turns into the ad (full yellow fields, stripes, shouting), if the
snan or the Patra feels like a sale (a band on the sheet, anything that sells inside the
sitting), if the website stops feeling like the app, or if a line claims something the data
cannot back.

## The bans

**No gradients, glows, blurs or soft shadows.** Colour is flat. The press's walls are hard
ink, stacked one pixel at a time into a solid box; that is a printed block, not a soft
shadow.

**Boxes are square.** The base layer enforces it:

```css
*, *::before, *::after { border-radius: 0 !important; }
```

Round things are SVG: the bindu, the sun, the seal. The **phone** around the specimen on the
welcome is the one rounded frame, cut with `clip-path: inset(0 round …)`. It is one
component, `src/components/kit/Phone.tsx`, drawn like a current iPhone: corners 15% of the
width, a thin bezel inside a hairline ink-2 band, a small island in a status bar, and the
content (nine by sixteen) below the status bar, so the island covers nothing.

## Colour

One palette, one job per colour. The site, `src/lib/patra-image.ts`, `src/lib/site-card.ts`,
`src/lib/email.ts` and the app (`apps/mobile/src/theme/tokens.ts`) use these values and no
others. The ad templates in `ads/src/` build on the same values; the calendar art adds its own
print tints (cream, pale gold, a deep maroon) and the PLAIN chat mock its messenger's colours.
`tests/unit/palette.test.ts` fails when `globals.css` and `palette.ts` drift.

| Token | Day | Night | Job |
| --- | --- | --- | --- |
| `--paper` | `#f2ead9` | `#12110e` | The ground of every page |
| `--paper-2` | `#eae0c9` | `#1a1814` | Tint ground for reference data (tables) |
| `--paper-3` | `#ded1b4` | `#24211a` | Deeper tint, the masthead's fold |
| `--ink` | `#141210` | `#ece3cf` | Type, the press's border, the horizon |
| `--ink-2` | `#57513f` | `#99917f` | Secondary type |
| `--sindoor` | `#c8251d` | `#e04a40` | **The one red.** The press, the river's name, the sun, the seal, the bindu |
| `--marigold` | `#f2c230` | `#f2c230` | **The one yellow.** Where you share, the tab in hand, the next occasion, light on the water, the band's words |
| `--haldi` | `#e3962b` | `#f0a83c` | Warm fills that are neither light nor money. Rare |
| `--teal` | `#1d5a6a` | `#5c9aa5` | **The river.** The waves, the gauge's deep end |
| `--maroon` | `#7a1a14` | `#a8352b` | Festival days only, and the calendar-art ads |
| `--rule` | `#c3b697` | `#35302a` | Hairlines where columns line up, the 2px rule under a form field, the faint bindu |
| `--rule-strong` | `#141210` | `#ece3cf` | The ink frame of a control: the radio and checkbox, the menu and language toggles and their panels, the masthead and double rules, `.boxed` |
| `--wall` | `#141210` | `#000000` | The side walls of the press |

Two named aliases keep type right on the faces that do not change at night:
`--on-marigold: #141210` (ink on marigold, both editions) and `--on-sindoor: #ffffff`.
`--rule-strong`, `--on-marigold` and `--on-sindoor` live in `globals.css` only; `palette.ts`
has no key for them (`brand/tokens.json` carries the two `on` colours under `onColour`).
`--grain` is the paper grain's opacity, 0.05 by day and 0.07 by night.

Tailwind: `bg-paper` `bg-paper2` `bg-paper3` `text-ink` `text-ink2` `text-sindoor`
`bg-sindoor` `bg-marigold` `text-teal` `border-rule` `border-rulestrong`.

**The gauge** has five fills of its own, teal stepping out of paper (`GAUGE_FILLS`):

| | very low | low | usual | high | very high |
| --- | --- | --- | --- | --- | --- |
| Day, `--gauge-1` to `--gauge-5` | `#f2ead9` | `#e8dcc0` | `#c9d7d2` | `#7fa3a6` | `#1d5a6a` |
| Night | `#1a1814` | `#2a2a22` | `#24393c` | `#3d6b72` | `#5c9aa5` |

**The night river** (the stillness): waves `#16404a`, an ember sun `#4a1410`, a dull gold
path `#5a4a1c` (`NIGHT_RIVER`). The stillness's ground is `#0b0a08` (`STILLNESS`), with its
dim inks in `STILLNESS_INK`. The owner's printed copy of the Patra comes out on `#faf6ea`
(`PRINT_PAPER`). A photograph's plate at night is the day's `#eae0c9` with the picture in
`#16130f` (`PLATE_INK`), so it stays a positive.

- **Marigold never sets running text on paper** (about 1.5:1). Ink sits on marigold.
- The night edition is the `.dark` class on `<html>`, set by the boot script
  (`src/lib/web/boot.ts`) from the choice in Settings (day, night or the phone's own). Same palette after dark. The press keeps its geometry; its walls go to
  `#000` and its border to the light ink, so the edge still reads.
- `--spot`, `--haldi-2` and `.warm` are retired.

## Type

Two families that carry **Devanagari and Latin natively**, so both editions speak in one
voice. No others on a page.

- **Eczar** (Vaibhav Singh, Indian Type Foundry) for display. The site loads 400, 600, 700
  and 800.
- **Martel Sans** for text, buttons and tabular data. The site loads 400, 600 and 700.
- **Noto Serif Devanagari** 400 and 600, only for Hindi on the drawn images (the Patra, the
  link cards), so conjuncts stack. The email is set in Georgia.

`TYPE` in `src/lib/palette.ts` writes the roles out for what has no stylesheet;
`tests/unit/brand.test.ts` holds the wordmark, the label and the press to `globals.css`.

| Role | Setting |
| --- | --- |
| The display headline (h1), one per screen | Eczar 800, **uppercase**, `line-height 0.95`, `letter-spacing -0.01em`, the river's name in sindoor; 2.125rem, 2.25rem from 380px, 2.85rem at `sm`, 3.4rem at `lg`. Hindi has no case: Eczar 800 at `line-height 1.22`, 2rem, 2.5rem, 3rem, the river in sindoor |
| Section headings (h2, h3) | Sentence case, Eczar 700 (`H2`, `H3` in `src/components/site/Reference.tsx`): h2 1.75rem, 2.25rem at `sm`, leading 1.15; h3 1.25rem, leading 1.3 |
| `.display` | Eczar 600, `line-height 1.06`, `-0.005em`; 1.3 and no tracking in Devanagari; 700 at night, because light ink on dark paper spreads less |
| Body | Martel Sans 400, 15px on the landing, 16px for long reading |
| Buttons | Martel Sans 700, 1rem, `line-height 1.3`, sentence case |
| Small labels | Martel Sans 700, 0.8125rem (0.875rem in Devanagari), `line-height 1.4`, sentence case, never letter-spaced (`.label`) |
| The band | Martel Sans 800, 0.9375rem, `line-height 1.3`, never under 14px |
| The gauge's words | The state in Eczar 800 at 1.625rem; the plain sentence 0.875rem; Very low, Usual, Very high 0.6875rem; the figure row 0.75rem, tabular |
| The Patra's header | "Sankalp Patra" in Eczar 700, sindoor, sentence case |

**Tracked capitals stay retired.** The one display headline a screen has is set in **tight**
capitals; nothing else is capitalised and nothing is ever tracked. `Capitals` in
`src/components/site/Reference.tsx` is the headline component; the welcome, the Snan tab,
`/start` (`Headline` in `StepLine.tsx`) and the sitting set the same cut inline.

### Script rules, all load-bearing

- The type layer keys off `data-script`, never `lang`: Indic scripts need their own leading,
  and Hindi and Marathi share one script. `html:not([data-script="latin"]) .display` takes
  `line-height: 1.3`. The capitals headline sets its Hindi leading inline, because that
  rule sits outside the utility layer.
- `font-synthesis: none` on `.display` and `.wordmark`: Eczar ships no italic and nothing
  above 800, and a faked cut is the tell.
- No italic in Devanagari: `em`, `i` and `.italic` go upright at 600.
- Numerals are Devanagari in the Hindi edition. Tabular figures wherever numbers line up.

## The kit

Pieces lifted from the ads, each with one meaning and a limit on how often it appears. The
press lives with the buttons in `src/components/ui`; the rest is `src/components/kit`.

### The press

Every primary button and every tappable block is the top of a solid box: a 2px ink border,
then six `box-shadow` steps from `1px 1px` to `6px 6px` in `--wall`, so the corners connect.
On `:active` it moves `translate(6px, 6px)` and the walls collapse in 70ms: the button sinks
flush into the page, and rises back in 120ms. A phone has no hover, so this is the feedback a
thumb gets. `-webkit-tap-highlight-color` is transparent.

| Class | Face | Where |
| --- | --- | --- |
| `.press` | Sindoor, white Martel 700, an arrow at the right | The primary action. At least 56px tall |
| `.press.press-share` | Marigold, ink type, the WhatsApp glyph | "Share now", on the mark, the Snan tab once today is done, and `/patras/[day]`; "Send it to the family" on a sent sheet's `/p/[id]`. The only marigold button in the product |
| `.press-choice` | Paper on 3px walls; the chosen one stays sunk with a sindoor face | `/start`'s choices (`Choice` in `StepLine.tsx`): the water, a prayer, an example sankalp |
| The sankalp hold | Paper; sindoor fills it left to right over 11s while held | The sitting's sankalp |

**One press per screen.** A secondary action is a plain ink-underlined link (`quiet`), never
a second block. `/start`'s choices are the one exception. Small controls that are not presses
(menu rows, the theme toggle, the language switch, footer links) still carry an `active:`
state, usually ink to paper or ink to sindoor.

### The seal

A round sindoor stamp, marigold Eczar 800 lettering, a dashed marigold ring inset 6px
(2px stroke, dashes 4 and 3), drawn as SVG, 78px unless told otherwise, turned +10°. Never
smaller than 66px. On the Patra image and sheet the badge also carries a hard ink offset, 5%
of its width. Two uses only (`Seal` in `src/components/kit/Seal.tsx`):

- **The free seal** (`kind="word"`), "Free forever" / "हमेशा मुफ़्त" from `WELCOME`, as the
  app's welcome carries it: on the welcome beside "Free for good. No subscription. No
  payment.", 74px, and once more over the welcome's last section, 78px.
- **The morning badge** (`kind="morning"`), "7th morning" / "सातवीं सुबह" (`morningWords`), on the Patra, the
  Patra page and the mark. Shown from the second morning on; the count is the person's
  mornings kept across all waters.

### The band

A strip of the day ink with marigold Martel 800 words, turned -2°, running off both edges of
the column. Its section clips it (`overflow-x: clip`), so the page never scrolls sideways.
It says the one thing to do. **At most one per page**, and today only on the snan's ready
screen, before Begin. **Never on the Patra or inside the sitting.** The band text
never drops below 14px. At night it keeps the day ink, with a light ink edge.

### The label

The matchbox label: marigold ground, a 3px ink frame, a 1.5px sindoor rule inset, the words
centred. It carried the eleven-morning pack and its price; with the packs gone it appears on
no page. `Label` stays in `src/components/kit` (and in `tests/unit/kit.test.ts`) for the ads
and for the paid flow's return (`docs/payments-archive.md`). The `Label` in
`src/components/start/StepLine.tsx` is a different thing: the small label above a field.

### The gauge

How the river is running, without numbers. A strip in the five gauge fills, widths
1 : 2 : 4 : 2 : 1 (the bands' cut points at the 10th, 30th, 70th and 90th percentile). A
dashed ink line at the middle marks "usual"; a sindoor dot ringed in ink marks today, at the
morning's percentile. Under it, "Very low", "Usual", "Very high". Above it, the state word and one
plain sentence. With `pulse`, a sindoor ring swells from the dot wherever the dot is today's
current figure (see Motion). A quiet feed draws no dot and claims nothing about today. Used everywhere a
river figure appears: the welcome's reading, the Snan tab, the snan's reading, the Patra, its
page, the Rivers tab's own water, `/live`, `/rivers/[river]`, the reminder email. The model is `gaugeModel` in `src/lib/gauge.ts`; the
words are `flowContent` in `src/content/flow.ts`.

### The river

The brand's living element, in three sizes. The geometry is `src/lib/river-geometry.ts`
(`waveRows`, `sunPath`, `horizonSun`), drawn in a 390-wide box and stretched to the column.

- **The strip** (`RiverStrip`): teal waves only, 74px, behind the masthead's logo on every
  page, fading downward into paper by a stepped opacity per line (not a gradient).
- **The full river** (`RiverHorizon`): a thin ink horizon; the sindoor **sun sits on it, cut
  by it**, about a third hidden; teal waves bunch toward the horizon and open toward the
  viewer (rows spaced by `t^1.7`), each line drifting at its own pace; the **sun's path in
  marigold** runs from under the sun toward the bottom centre, widening and broken into
  dashes that shimmer. Below the press on the welcome, at the foot of the Snan tab and of
  every `/start` step, below the reading on `/live`, above the footer on every page, and at
  the foot of every part of the snan.
- **The night river** (`<RiverHorizon night />`): the same drawing in the night river's
  colours, for the stillness.

Motion is CSS on one clock (`flow`, `breathe`), so the river needs no client script beyond
`InView` (`src/components/live/InView.tsx`, with `live`), which pauses it off screen. It
stops under `prefers-reduced-motion`. SVG polylines, transform-only animation, held to 60fps
on a mid-range Android.

The Patra's closing river is not `<RiverHorizon />`: it is `engrave()` from that day's seed
and percentile, restyled to v3, because the sheet promises an engraving seeded by that day's
flow.

### The bindu and the retired marks

The **bindu** (`Bindu` in `src/components/marks`) is the one mark kept: the logo's sun, the
dot of the wordmark's `ı`, the current step (the step line on `/start`), the live
status dot (`StatusBadge`, sindoor only when `live` is true, the `--rule` faint dot otherwise).
The selected radio is the ruled square that fills with sindoor (Forms, below). `Tilak`,
`Kumkum`, `Mauli`, `Diya` and its `flicker`, and `Petals` are retired: the capitals headline
does the tilak's job; space and the river do the dividers' job. `tests/unit/palette.test.ts` keeps the names out of
`src`.

**Space is the default divider.** Rules remain only where columns must line up (the muhurat
timings, the panchang, a city's calendar: `border-b border-rule` on `--paper-2`), under a
form field (2px), and as the `--rule-strong` frame of a small control (the menu, the language
switch, the theme toggle, the city search). Nowhere else.

## The logo and the wordmark

Chosen by the owner on 17 October (`docs/design/v3-mockups/logo-final.html`).

**The mark, the horizon sun.** A single ink ring (2.4 units on a 48 grid) on paper; inside,
a sindoor sun cut by an ink horizon through the circle's middle; below it, three teal water
bands widening toward the viewer. No marigold path in the mark. The **small cut** (16 and
32px) has a thicker ring (3.6 units), a larger sun and two thick bands. Every colour is a
token, so the night edition recolours it by itself. Geometry in `src/lib/logo-svg.ts`,
shared with the icon files.

**The wordmark.** "Snanify" in one weight, Eczar 800 at `-0.015em`, mixed case so it stays a
name. The dot of the dotless `ı` (U+0131) is a sindoor SVG circle. Three things are
load-bearing:

| | |
| --- | --- |
| `line-height: 1` on `.wordmark` | The bindu sits 0.789em up from the box bottom: its foot 0.543em above the baseline, measured off Eczar 800, plus the baseline's 0.2455em. The second term holds only while the line box is one em |
| An SVG `<circle>` | The base layer zeroes radius; a rounded span prints as a square |
| U+0131 under it | So the lettering is `aria-hidden` and `select-none`, with the real name in an `sr-only` span |

The brand stays Latin, "Snanify", in both editions; `.wordmark` names Eczar itself.

**Clear space and size** (approved by the owner, 18 October 2026). Keep clear space of half
the mark's height on every side of the mark, the wordmark and the lockup. The smallest lockup
is the masthead's: a 30px mark beside a 24px word. Below 32px the mark uses its small cut.

**Keep it as drawn.** Never stretch or squeeze it, recolour it, turn it, give it a soft
shadow or a glow, set the name in tracked capitals, or set it in another face. The brand
book (`brand/snanify-brand-book.pdf`, page 7) shows each one.

`src/components/Logo.tsx`: `<Mark />` (and `<Mark small />`), `<Wordmark />`, `<Logo />` (the
masthead lockup, a 30px mark beside a 24px word).

**Where they go.** The header, on the strip; the footer; the Patra (image and HTML), the
specimen and `/p/[id]`; the link cards; every `opengraph-image`; the email header as a
hosted PNG (`public/email/logo-480.png`); every ad template that draws the logo. The icon
files come from `npm run icons` (`scripts/icons.mjs`):

| File | Art |
| --- | --- |
| `public/icon.svg` | The small cut, day and night colours |
| `public/favicon.ico` | The small cut at 16, 32 and 48. It must exist as a file: Google asks for that path |
| `public/apple-touch-icon.png` | 180px, the full mark on an opaque paper square (iOS composites transparency to black) |
| `public/icon-192.png`, `public/icon-512.png` | The manifest's icons, opaque, inside the maskable safe circle |
| `public/brand-1024.png` | For the Facebook Page avatar and the ad account's profile image; the owner swaps those |

`src/lib/seo.ts` declares them.

## The surfaces

Every surface is drawn at 390 wide first. Each lists what it carries; anything else from the
kit stays off it.

### The shell and the tab bar

The website wears the app's frame (`src/components/shell/`, `src/app/[lang]/layout.tsx`).

- **The tab bar** (`TabBar`, the app's Nav C): under 768px a fixed bar at the foot in the day
  ink in both editions, with an ink-2 hairline on top. Four tabs, Snan, Muhurat, Rivers,
  Patras, each at least 52px tall: the app's icon on a 24 grid, then the label in Martel 700
  at 11px from `TABS`. Idle tabs in the night's ink-2; the tab in hand sits on a marigold
  block in `--on-marigold`, and the block slides to the next tab in 240ms on the settle curve
  (still under reduced motion). The home indicator's inset lies under it, and every page pads
  60px plus that inset so nothing hides behind it. Hidden on `/sit` and `/start`.
- **The masthead** (`Header`): the logo on the river strip, and at the right the language
  switch and the cog (`Cog`, 44px) into `/settings`. From 768px the four tabs sit between them
  (`MastheadTabs`), the tab in hand on marigold, the others ink-2 turning ink on paper under
  the pointer. The bar at the foot is gone there. Product screens keep a `max-w-md` column on
  a desktop; reference pages keep their own widths.
- **The small controls** for Settings and the Muhurat tab: `Toggle`, the app's square switch
  (a 2px ink frame on paper with an ink knob at the left, or sindoor with a white knob at
  the right, 44px target), and `Segments`, a segmented choice 44px tall.
- **The manifest** opens the home-screen icon on the Snan tab, standalone, on paper.

### The Snan tab (`/`)

`src/components/Landing.tsx`. Two states of one URL, both in the HTML: `<When state="new">`
for a first visit and for search, `<When state="set">` for a browser holding a finished
sheet. The boot script picks one before paint.

**The welcome**, above the fold, in this order:

1. The masthead: the logo over the strip.
2. The capitals headline, "Your river. From home." / "आपकी नदी। घर से।" (`WELCOME`).
3. Three lines, each after a sindoor bindu: three minutes each morning; your river, your
   breath, your sankalp; your Sankalp Patra to the family.
4. The free seal, and beside it in Martel 700: "Free for good. No subscription. No payment."
5. The press: "Begin", full column width, into `/start` (`data-hero-press`).

Below the fold, for a reader from search: the full river with the sun; the hero water's
reading as a gauge with the small figure row; the specimen sheet in the phone; the six
waters as a list; and the snan free every morning, under the seal again, with a quiet link to
`/start`. The welcome carries no usage figure while the app's proof is a placeholder. From
`lg` it stays one centred column, scaled up, the river a full-width panorama.

**Today** (`src/components/home/Today.tsx`, the app's Snan tab), in a `max-w-md` column:
the capitals headline by the hour with the river in sindoor; the ghat and the distance in
small ink-2; the state word in Eczar 700 and the gauge; `TodayCard` (the tithi in Eczar, the
moon drawn flat from its lit fraction, a 1.5px ink frame); `Week`, seven 22px squares (a
morning sat is sindoor, today wears a 2px ink outline); once today is done, the day's sheet
as a thumbnail row with "Sent" in teal or its share state in ink-2; `NextCard`, the next
occasion for the person's river on marigold with a 2px ink frame; "Edit your sheet" as a
quiet link. **The press is pinned**: sticky over the tab bar on a phone, on a 1.5px rule,
"Begin your snan" until today's sheet exists, then the marigold "Share now". The full river
closes the tab.

### `/start`

`src/components/start/`, the app's onboarding (`StepLine.tsx` is its kit). One screen a step,
one press a screen: the place, the water, the sheet, the sankalp. Each screen is the same
frame: the step line on top (the bindu on the step in hand, rings ahead, small ink dots
behind), one column, the headline in tight capitals, a short hint in ink-2, the fields, the
one sindoor press held at the foot of the screen over a rule while the fields run on under
it, and the full river below the press. Fields sit on a 2px rule that turns sindoor with the
cursor, at 17px so iOS keeps its zoom. Choices (the six waters, a prayer, an example
sankalp) are small blocks on 3px walls; the chosen one stays sunk with a sindoor face. The
sheet step sets the live `Specimen` beside the names, so the person sees their own sheet
fill. "Use my location" is a quiet link under the city search. No tab bar, no band, no seal.

Forms: a radio or a checkbox is a ruled square that fills with sindoor, never the
platform's blue circle. Focus is a 2px sindoor outline at a 2px offset everywhere
(`:focus-visible`).

### The snan (`/sit`)

`src/components/snan/Sitting.tsx` inside `src/components/sit/SitClient.tsx`, on the
durations in `src/lib/sitting-plan.ts` and nowhere else. Calm, and the same family. The
practice takes the whole screen; the tab bar stands down; the full river sits at the foot of
every part except the stillness, which gets the night river.

| Part | Screen |
| --- | --- |
| Ready | Capitals "Your {River}, this morning.", the ghat and the distance in ink-2, the band "Take three minutes. Keep your sound on.", the river, the press "Begin →". The Begin tap opens the sound. With the sound off, or already open from the Snan tab's press, the snan begins at once |
| The reading, 15s | The river's name in sindoor capitals, the ghat, the state word, the plain sentence, the gauge with its dot pulsing (`pulse`), so the eye knows where to look, and one small ink-2 row with the exact figure and rank ("797 m³/s, higher than on 86% of days this time of year") |
| The breath, 45s | The river takes half the screen; its waves' vertical scale rises over 4s and falls over 6s, at the river's own amplitude (a very low river barely stirs, a very high one swells). "Breathe in" / "Breathe out" in capitals, Out in teal, with the seconds of that half under it, 4..1 and 6..1, each number fading away across its second (`count`) |
| The sankalp, 11s | The household's names small in ink-2, the person's own words in Eczar 700, the hold filling with sindoor |
| The stillness, 60s | Near black `#0b0a08`, "Be still with the river.", the seconds in dim ink, each cross-fading into the next (`count`), the night river, Next |
| The mark, 20s | "Snan done." in capitals, one line writing itself, the morning badge stamping in from the second morning, the marigold press "Share now" with the WhatsApp glyph |

**Sound.** The app's bell at the start, the sankalp and the mark, its softer tone around the
stillness (`cuesFor`), over the chosen river's own bed at the level of its flow
(`riverLevel`). The phone's ring switch wins where Safari allows it. If the phone kept the
sound after a lock, one quiet line, "Tap for sound", sits under the part and the clock runs
on.

**Touch.** On Android the app's weights: a pulse on each second of the hold, rising from
soft to medium, a heavier one when the hold fills, a pulse on each breath, three beats at
the mark. On an iPhone, Safari's one light tick on a tap.

The story bar and the leave cross stay. From Begin on, the sitting sells nothing: no band, no
price, no count. After a browser's first mark only, once the mark is written, one quiet line
and a quiet link under the share press say what the free app adds and lead to `/a`.

### The Sankalp Patra

Three renderings of one design, from the owner's final cut in
`docs/design/v3-mockups/patra-names-v3.html`:

- **In the browser** (`src/lib/web/sheet.ts`, `sheet-paint.ts`): the app's own layout
  (`layoutPatra` in `src/lib/patra-sheet`) painted on a canvas at 1080 × 1920, with a 216 ×
  384 thumbnail for the shelf, in the page's own Eczar and Martel Sans. This is the sheet a
  website snan makes and shares, the same sheet the app draws.
- `src/lib/patra-image.ts`, the server's image: plain SVG with every letter turned to outlines
  by HarfBuzz, rasterised by resvg and sharp. `mementoSvg` is the 1080 × 1920 memento the
  sheets sent from the paid site keep serving at `/p/[id]/image`. `patraSvg` and
  `renderPatraSheet` make the 1080 × 1350 sheet for the ad renderer. `patraCardSvg` is the
  1200 × 630 link card.
- `src/components/SankalpPatra.tsx`, HTML: the one sheet on the owner's `/p/[id]` with the
  sankalp in Eczar 700 under it, and the specimen in the welcome's phone. Print CSS swaps to
  `#faf6ea` and holds the sheet and the sankalp on one page of A4 or US Letter.
- **The portrait is cut from the middle**: the 4 : 5 window centred across, never by
  saliency; a photograph taller than 4 : 5 keeps more of its top (the window starts 30% into
  the excess), where a head sits. The browser cuts it the same way
  (`src/lib/local/portrait-window.ts`).

From top to foot:

1. "Sankalp Patra" in sindoor, the date and tithi in ink-2 at the right.
2. The ghat engraving, full width.
3. **The person's own photograph**, if given, pinned on the right of the ghat picture,
   vertically centred, tilted about 3°, on a paper mount with a hard 3px ink offset.
4. **The morning badge**, small, at the print's top-right corner and set outward so it clears
   faces (at the picture's corner without a portrait). **From the second morning on**; the
   first sheet has none.
5. The names, one per line, in capitals: 21 units for one or two names, 17 for three, 14 for
   four or five. A long name wraps under itself; two names never share a line.
6. "at the {River}, {ghat}, {city}", the river in sindoor.
7. The prayer in Devanagari.
8. The state word, the plain sentence and the gauge, with the exact figure and rank small at
   the right.
9. **The river at the foot**: the flow-seeded engraving, the sun cut by the horizon and its
   marigold path.
10. The footer: the time in the person's zone and in IST, the distance, `snanify.com`.

**Never on the Patra:** the band, a frame, anything that sells. The shared image never
carries the sankalp. The link card carries **no portrait and no badge**, so a group chat's
unfurl never shows a face.

The image renderers have no stylesheet, so they read the day hex values from
`src/lib/palette.ts`. **Already-sent Patras stay as they were sent:** each row stores a
renderer version (`IMAGE_VERSION` in `src/lib/patra-version.ts`, 3 for v3), and
`src/lib/patra-image-v2.ts` regenerates a v2 sheet whose PNG is missing.

**`/p/[id]`** (`src/components/patra/`): the sheet; under it the marigold share press
(`ShareButton`); the download as a plain link; for the owner, the next-morning block with
quiet links to the Snan tab and the account. For a guest (`PatraGuest`), one sindoor press
to start their own snan.

### The Patras tab (`/patras`)

`src/components/patras/`, the app's shelf, read from this browser. "Your Patras" in capitals;
a strip of counts (mornings, waters, sent home, and the mornings in a row from two); this
month's squares (`Month`, 26px, a morning sat ringed in sindoor, today in a 2px ink frame);
then every morning by month, newest first. Each `Row`: the sheet's thumbnail, the day and
the water in Eczar 700, the tithi, a small marigold tag on an occasion, and under it "Sent"
in teal or "Ready to send" with a small marigold Send (2px ink frame, 30px) that opens
`/patras/[day]`. No morning seal on the rows. An empty shelf says when the first Patra
arrives and offers the one press, the snan. `/patras/[day]` shows the full sheet, the
person's own sankalp under it in Eczar 700 (this browser only), and the share press.

### Settings (`/settings`)

`src/components/settings/Settings.tsx`, from the cog, a port of the app's settings. Ruled
rows under small labels: the appearance (follow the phone, day, night) and the language as
`Segments`, the sound as a `Toggle`, "Edit your sheet" into `/start?mode=edit`, the
account row into `/settings/account`, the privacy page. A browser that keeps nothing hears
it once, in one ink-2 line. `/settings/account` is the same column: the sign-in, or the
account's old sheets as rows, "Use my saved sheet here", the email switch, delete.

### The Rivers and Muhurat tabs

`/rivers` and `/muhurat` stay reference pages, with one personal block each in a reserved
`<When state="set">` slot. On `/rivers`, `MyWater`: the person's own water as the raised
block (the name in sindoor capitals, the state word, the gauge, the ghat and the figure),
and its compact row in the list below hides (`data-water` on `<html>`), so the six read as
one plus five. On `/muhurat`, `NextForMe`, the marigold card of the next occasion, and at the
foot `Reminders`: the app's five reminder switches as `Toggle` rows, and one press, "Add to
my calendar", that downloads the plan as a calendar file. A river page's press reads "Sit
with the {River}".

### Reference pages

`/live`, `/rivers`, `/rivers/[river]`, `/panchang`, `/panchang/[city]`,
`/panchang/shraddha`, `/muhurat`, `/muhurat/[occasion]`, `/calendar`, `/kumbh`, `/faq`,
`/about`, `/privacy`, `/terms`, the 404. Built from `src/components/site/Reference.tsx`:

- `RefHead`: the capitals headline with the river or the occasion in sindoor, and one plain
  sentence under it. The strip sits in the masthead, the full river above the footer.
- `/live` and `/rivers/[river]`: each river as its name, state word, plain sentence and
  gauge, with the exact figure and rank in a small row under the gauge and the source line.
- Tables keep hairline rules on `--paper-2` (`TABLE_GROUND`) where columns line up.
- `RefClose`: one press per page, at the end, inviting the snan. No band, no seal, no label.
- Long reading (`/faq`, `/about`, legal) at `max-w-[38rem]`, `leading-[1.75]`.
- `Festival`: on `/kumbh`, and on an occasion page inside its window (`FestivalNow` decides
  by the IST day), the maroon panel with a haldi double rule may name the occasion once. It
  is the calendar art's one home outside the ads.
- `/calendar`: the next ninety days by month as stacked ruled rows, each row the date, the
  occasion's name, the tithi at sunrise (or its rule) and the waters that keep it, opening
  its page; a small mark where the page carries a long read.

### The long read

`src/components/longread/LongRead.tsx`, under the dates of an occasion page, in the
`max-w-[38rem]` column. The dek in Martel 400 at 1.1875rem, leading 1.6, with "Updated {date}"
in small ink-2. The contents under a 2px ink rule: the label, then one ruled row
per section, 44px tall, ink-underlined. Each section an `H2` in Eczar 700 with a stable
anchor. The body in Martel 400 at 1.0625rem, leading 1.75 (1.95 in Devanagari, keyed off
`data-script`). Source numbers as small ink-2 superscripts, tied to the last word by a
no-break space. The closing line in 700 under a 2px ink rule. The sources at the foot as a
numbered ruled list in small type.

**The data cards** ("from our data") are the long read's only figures, on `--paper-2`
(`TABLE_GROUND`) with hairline rows, under an `H3` caption: the mornings (each place's
weekday and date, Brahma muhurat and sunrise on its own clock) and the usual flow that week
at each water, as a figure, never a reading. Times in tabular figures. No gauge, no dot: nothing in a
long read claims to be today.

### Email

`src/lib/email.ts`, set in Georgia (mail clients will not load Eczar), on a `#faf6ea` column:

- The mark and wordmark as a hosted PNG in the header (`public/email/logo-480.png`).
- The headline in bold capitals, the river in sindoor.
- The press as a sindoor cell with a 4px `#141210` right and bottom border (box-shadow is
  unreliable in mail), sentence case, naming the river.
- The reminder leads with the river's state and the plain sentence, then the gauge as a
  five-cell table with today's cell marked and the small figure row, then the button.
- The full river as a static PNG (`public/email/river-600x120.png`) above the footer.
  `npm run email-art` renders both images.
- The mail speaks of this morning only: never a streak, a count or a day missed.

### Link cards

`src/lib/site-card.ts` draws every page's card: paper, the logo and the samvat, the
page's own headline in capitals with its accent in sindoor, the page's one plain sentence
in small sans (Hindi in Noto Serif Devanagari, so conjuncts stack), and the full river with
the sun. `src/lib/page-cards.ts` says what each card says, and every card is served at
`/opengraph-image/<lang>` (the homepage) or `/opengraph-image/<lang>/<page>` (`/rivers`, each river, `/live`, `/panchang`, `/muhurat`, `/kumbh`, `/faq`, `/about`); the old
`/<lang>/opengraph-image` is a rewrite to the homepage's card. A long headline steps down
from 86 to 76 to 66 until it and the plain line stand clear of the river; a headline that
takes one line grows to fill the measure (up to 124) and sits in the middle of the paper.
When the drawing changes, bump `CARD_DRAWING` in `src/lib/page-cards.ts`, `DRAWING_SHA256`
in `tests/unit/page-cards.test.ts` and `SITE_CARD_VERSION` in `src/lib/seo.ts` (the tests
name each value). `patraCardSvg`
carries the names, the river's state and the gauge, and the river with the sun; no
portrait, no badge.

### Ads

Every template in `ads/src/` (`plain.html`, `loud.html`, `campaign.html`, `post.html`,
`cover.html`, and `page.html` for the Facebook Page, with their words in `copy.mjs`) builds on
the palette above and the v3 mark and wordmark. PLAIN is the current direction; the matchbox, signboard and calendar-art sets stay
for festivals. The signboard and plain yellow is marigold `#f2c230`, the red is sindoor
`#c8251d`, the matchbox black is `#141210`, the calendar gold is haldi `#e3962b` on maroon
`#7a1a14`, and the calendar water is teal `#1d5a6a`. See `ads/README.md`.

## The campaign layer

The ads shout in the same family: the same palette, the same Eczar and Martel Sans, the same
mark. In ad print, capitals may run large and stacked, and colour may run full-bleed and
saturated; the bans on gradients, glows, blurs and soft shadows still hold, and the owner's
two rules hold everywhere. The site borrows the ads' pieces at low volume (the press, the
seal, the band, the capitals headline) and keeps its own calm volume. Swapping
the creatives running in Meta is a separate step the owner approves, because it resets
delivery learning.

## Motion

Eight motions, named, and nothing else. Transform and opacity only. All stop under
`prefers-reduced-motion`. `pulse` and `count` came from the owner's notes of 18 October 2026.
The ninth, `swipe` (the walkthrough on `/snan`), left with that page on 14 December 2026.

| Name | What | Where |
| --- | --- | --- |
| `sink` | The press translates to its walls' depth in 70ms on `:active` and the walls collapse; it rises back in 120ms (`--sink-down`, `--sink-up`) | Every press and choice |
| `pull` | A stepped entrance: opacity 0 to 1 and a 6px rise in 0.45s, `steps(6, end)`, as a sheet is pulled from the press (`.pull`; its keyframes are `ink-in`, and the `.ink-in` utility is the older name) | A part of the snan, the specimen, the Patra page, the guest's Patra |
| `settle` | 240ms on `cubic-bezier(0.2, 0.8, 0.3, 1)` for a state change (`.settle`); `settle-panel` opens a `<details>` with a 6px drop | Menus, the language switch, folds, the tab bar's marigold block sliding to the tab in hand |
| `flow` | Each wave line drifts sideways by one period, linear, at its own pace (`.flow-line`, `--drift` per line, 9s by default); the sun's path dashes shimmer, opacity 0.7 to 1 and a pixel sideways, over 3 to 5s, alternating (`.flow-glint`) | The strip, the full river |
| `breathe` | The waves' vertical scale over a 10s cycle, 4s up and 6s down on `cubic-bezier(0.45, 0, 0.55, 1)`, from `--breathe-low` to `--breathe-high` (0.9 to 1.1 for a very low river, 0.7 to 1.3 for a very high one) (`.breathe-waves`), scrubbed by the sitting's clock | The breath only |
| `stamp` | The seal lands from opacity 0, scale 1.15 and -14° to its rest in 180ms, `steps(3, end)` (`.stamp`) | The morning badge at the mark |
| `pulse` | A sindoor ring swells from the gauge's dot to 2.1 times its size and fades from 0.55, over the first 70% of a 1.6s loop on `cubic-bezier(0.2, 0.8, 0.3, 1)` (`.pulse-ring`); the dot itself stays put | Every gauge whose dot is today's current figure (`<Gauge pulse />`): the sitting's reading, the welcome, the Snan tab, `/live`, `/rivers/[river]`. The Patra's gauge stays still. A quiet feed draws no dot, so nothing pulses |
| `count` | A countdown numeral's opacity, scrubbed by the sitting's clock (`src/lib/countdown.ts`): a breath number fades away across its second, a stillness number cross-fades into the next. No timer of its own. Under reduced motion the plain numbers stand at full ink | The breath, the stillness |

**Outside the eight**, the plumbing that carries them, each also stopped under reduced motion:

| What | How | Where |
| --- | --- | --- |
| `sheet-in` | One plain fade, 0.5s ease-out | The sitting's sheet laid over the page |
| `reveal` | A numeral or picture sets itself: opacity in 0.42s `steps(6, end)` and an 8px rise on the settle curve, staggered 70ms by `--i` | Under an `InView` on the reference pages |
| `grow` | A bar grows from its baseline, `scaleY` 0 to 1 in 0.7s on the settle curve, staggered 45ms | The eleven bars on a river's entry |
| The theme fade | 200ms ease on background, colour, border, fill and stroke while `html.theming` is set | The appearance choice in Settings |
| Form marks and fields | 120ms ease-out: the radio and checkbox square scales in, the field's rule turns sindoor | `/start`, the city finder, every form |

`.rise`, `.sway` and `.quiver` are still defined in `globals.css` and used nowhere; they are
not motions of the system.

`flicker`, the petal drift, the old `impress` plate and the old flowing bands are retired.
Only numerals, bars and pictures reveal on scroll (`.reveal`, `.grow`, `.ink-picture-lazy`
under an `InView`); text is on the page from the first frame. The `data-until-scrolled` and `data-past-hero`
rules left in `globals.css` have nothing left to drive them since `PastHero` went with the
masthead's Begin. Once the page has scrolled
(`html[data-scrolled]`) the masthead lifts off as a sheet with a `--paper-3` fold.

## Voice

The rules in `CLAUDE.md` hold underneath everything: the two rules, no negative
constructions, no em dashes, short sentences, no coined names. v3's voice is **bold, active
and simple, with reverence kept**.

1. **Lead with the verb.** Every heading, button and line tells the reader what to do or
   what just happened, in the second person, present tense. "Begin your snan." "Share
   now." "Snan done."
2. **Be bold about what is true.** The river is the real river, as it runs this morning; the
   timing comes from the sky over that ghat; the sankalp is the person's own; the sheet
   carries the family's names. Say these plainly and with pride.
3. **Simple enough for a third language at 6 a.m.** Everyday words; one idea a sentence;
   most sentences under 12 words; numbers as digits ("3 minutes"). Units and statistics move
   to small print. Snan, sankalp, ghat, tithi and muhurat stay untranslated and are glossed
   where they first appear. Hindi uses everyday words ("शुरू" over "आरंभ", "भेजिए" over
   "प्रेषित कीजिए"), always the respectful "आप", rivers in the honorific plural.
4. **Reverence stays.** The river is a presence, never a feature: its name capitalised and in
   sindoor where the design allows. No jokes, no slang, no emoji in the product. At most one
   exclamation mark per screen, on the welcome only. The prayer is printed as written.
5. **Three volumes, one voice.** The ads shout; the welcome speaks up; the tabs, the snan,
   the Patra and the emails speak softly. The sitting sells nothing.
6. **Every clock time on the twelve-hour clock.** "5:21 AM", "12:05 PM", "5:07 AM to 6:02
   AM": no leading zero, a plain space, capital AM and PM. Hindi puts the time of day first:
   "सुबह 5:21", "दोपहर 12:05", "शाम 5:21", "रात 9:40". The same on every phone and
   browser, whatever the device's own 12/24 setting, so the site, the app and the shared
   Patra agree. One helper says them all (`src/lib/clock.ts`); a Hindi line never adds its
   own "सुबह" beside a time.

| Bold and true | Off limits, however bold |
| --- | --- |
| "The Ganga, as it runs this morning." | Anything a priest or a person does for them |
| "Your river. From home." | A dip, a bath, a ritual performed at the ghat |
| "Your family's names, at the river." | Punya earned, blessings, sins, karma, the soul |
| "Three minutes. Every morning." | "As good as being there", "holy water" |
| "Fuller than usual for this time of year." | "Live" footage, "measured at the ghat" |
| "Free forever." | Statistics about other users ("most people…") |

`OFF_LIMITS` in `tests/unit/copy-guard.test.ts` fails the build on the worst of the right
column. "Punya kaal" is the panchang's name for a time window, a timing and a claim of
nothing, and it stays. "Punya snan" is the name of the bath and stays too (the owner, 4
December 2026); punya as something the snan earns stays off limits. In a long read an outcome word appears
only in a sentence that names the text saying it (`tests/unit/longreads.test.ts`); the site's
own voice never makes the claim.

### The river in plain words

The bands are cut against the same week of the year, 1997 to 2025 (`src/content/flow.ts`),
so every plain sentence says "for this time of year", never "of all days".

| Band | Word | State | Plain sentence |
| --- | --- | --- | --- |
| slack | Very low | Very low today | Much lower than usual for this time of year. |
| low | Low | Low today | Lower than usual for this time of year. |
| usual | Usual | Usual today | About as usual for this time of year. |
| full | High | High today | Higher than usual for this time of year. |
| spate | Very high | Very high today | Much higher than usual for this time of year. |

Hindi says it the way it is said at home: बहुत कम, कम, सामान्य, ज़्यादा, बहुत ज़्यादा, and
the state "आज पानी ज़्यादा".

**The rank is a plain share of days**, from `rankWords` in `src/content/flow.ts`, the one
function that writes it. From the 50th percentile up it says "higher than on {p}% of days";
under it, "lower than on {100 - p}% of days", so the number is always the larger share. Three
forms: long, leading a line ("Higher than on 95% of days at this time of year since 1997");
short, after the figure ("384 m³/s, higher than on 95% of days this time of year"); and the
cell, under a label that already names the window or beside a sentence that does ("Higher
than on 95% of days", on the Patra and a river's screen). The word "percentile" appears
only where the FAQ explains the method.

The figure is modelled discharge at a grid cell, and every surface says only that. A v3
surface never says the water was measured at the ghat or passes the ghat. The exact figure
and rank stay, in small type beside the gauge, on every product surface that carries them,
so the `copy-guard` split holds.

## Mobile first

Over 90% of readers are on a phone, at 6 a.m., in bed. Every surface is designed at **390
wide first**; desktop is the adaptation.

Why 390: what matters is the CSS viewport, not the screen's pixels (a 1170-pixel iPhone lays
out at 390). In the US, StatCounter's August 2026 mobile and tablet data
([gs.statcounter.com](https://gs.statcounter.com/screen-resolution-stats/mobile-tablet/united-states-of-america),
August 2026) puts 414 × 896 first (about 20%), 390 × 844 second (about 11%) and 393 × 852
next (about 5%); nearly all US phone
traffic sits between 360 and 430 wide. The UK, Canada and Australia lean further toward
iPhone. So: **design at 390, nothing breaks at 360, and it still looks right at 430.** Once
v3 is live, the site's own analytics replace these numbers.

- **The fold is a contract, measured where the ads land.** The Instagram and Facebook in-app
  browsers leave about 390 × 660 to 700 of visible page. On the welcome, the masthead, the
  headline, the three lines, the seal with its lines, and Begin all sit above **660 at 390
  wide**, in both locales (Hindi runs taller), and above **640 at 360 wide**. `tests/e2e/fold.spec.ts` holds it.
- **The press is thumb-sized**: at least 56px for the primary press, 44px for any other tap
  target, full column width on a phone.
- **The kit scales in `em` and `rem`** from the 390 layout. The seal holds at 66px or more,
  the band text at 14px or more.
- **The river is cheap**: SVG polylines, transform-only, paused off screen and in background
  tabs; the strip and the full river share one animation clock.
- **The page holds its width at 360, 390 and 430**, with nothing scrolling sideways. The
  band's overhang is clipped by its section; tables become stacked ruled rows.
  `tests/e2e/smoke.spec.ts` checks every width.
- **Desktop** centres the 390 composition in a wider column and carries only what the phone
  carries. The tabs move from the foot to the masthead at 768px.
- **The tab bar is part of the page's height**: every page pads 60px plus the home
  indicator's inset at its foot, and a pinned press (the Snan tab's) sticks above the bar.

## Layout

**Lists, blocks and space, never card grids.** The river list is the model: the river's name
in Eczar, the ghat in ink-2, space between, nothing boxed.

| Thing | Value |
| --- | --- |
| Page container | `max-w-6xl px-5`, `sm:px-8` (`Section`) |
| Section spacing | `py-16`, `sm:py-24` |
| The welcome, the Snan tab, `/start`, `/sit`, `/settings`, the Patras | `max-w-md`, centred |
| Long reading (`/faq`, `/about`, legal, the long reads) | `max-w-[38rem]`, `leading-[1.75]` |

Blocks: `.tint` (`--paper-2`, reference data); `.plate` (photographs: the tint by day, the
day's paper-2 `#eae0c9` by night, the picture in `#16130f`, so a masked ink picture stays a
positive); `.grain` (the fixed paper
grain, multiply by day, screen by night).

## Components

**`@/components/ui`** (`src/components/ui/index.tsx`): `Section`, `CTA`, `SubmitButton`,
`LinkButton`, `buttonClass` with the variants `solid` (the press), `share` (the marigold
press) and `quiet` (the ink-underlined link), `MASTHEAD_PRESS` (a 44px press for a
masthead), `StatusBadge`. Inside a form, submit with `SubmitButton`; `CTA` is a skin for a
link. `Price`, `PriceText`, `TaxNote` and `CurrencyLine` left with the packs; they are at the
tag `paid-flow-2026-12-14` (`docs/payments-archive.md`).

**`@/components/kit`** (`src/components/kit/`): `Seal` (`kind` `word` or `morning`, `size`,
`stamp`) and `morningWords`, `Band` (`bleed`), `Label` (`kicker`, `title`; on no page today), `Gauge`
(`percentile`, `band`, `figure`, `heading`, `pulse`), `RiverHorizon` (`height`, `sun`,
`night`, `breathe`), `RiverStrip`, and `Phone` with `PHONE_STATUS_OVER` and
`PHONE_GEOMETRY`.

**`@/components/marks`**: `Bindu`.

**`@/components/Logo`**: `Mark`, `Wordmark`, `Logo`.

**`src/components/shell/`**: `TabBar`, `MastheadTabs`, `TabIcon`, `Cog`, `Toggle`,
`Segments`.

**`src/components/web/When.tsx`**: `When` (`state` `new` or `set`, `minHeight`), the half of a
page for a first visit or a set-up browser.

**`src/components/sheet/`**: `SheetImage` (a kept sheet or its thumbnail), `ShareSheet` (the
marigold press with the file in hand), `Specimen` (the live sheet beside the names),
`WhatsAppGlyph`.

**`src/components/site/`**: `Header` (on the strip; the logo, the tabs from 768px, the
language switch and the cog), `Footer` (the full river above it), `LangSwitch`,
`FestivalNow`, `TrackView`, and `Reference.tsx`
(`Capitals`, `RefHead`, `RefClose`, `Festival`, `RowLink`, `H2`, `H3`, `W700`, `QUIET`,
`QUIET_ROW`, `TABLE_GROUND`).

**The theme and the set-up state are stamped by one sync `<head>` script** (`bootScript`).
Show a half of a page by `<When>`, or by an arbitrary variant keyed off `<html>`
(`[html[data-setup='1']_&]:hidden`), never by reading a store in the server render.

## The app

`apps/mobile`, the free iOS and Android app, is this design system made native
(`docs/superpowers/specs/2026-10-28-free-apps-design.md`). It follows the phone's own scheme,
day or night, until the person picks one in Settings (Appearance: follow the phone, day,
night; `src/theme/appearance.ts` hands the choice to `Appearance.setColorScheme`).

**What 1.1.0 added.** The Snan tab's one press is pinned above the river, with the content
scrolling over it. `panchang/TodayCard` (the tithi in Eczar, the moon drawn flat from its lit
fraction) opens `/panchang`: ruled rows, a seven-day stepper of 44pt squares with the chosen
day on marigold, and a pinned share press. `patras/Week` is seven 22pt squares (a morning
sat is sindoor, today wears an ink outline) and `patras/Month` the same squares as a month.
The panchang image (`panchang/card/`, 1080 x 1350) is the day paper always, drawn through
the Patra's own painter. The sitting has two sounds from `scripts/bell.mjs`: the bell at the
start, the sankalp and the mark, a softer tone around the stillness; the silent switch wins.

**Colour.** `apps/mobile/src/theme/tokens.ts` builds both schemes from `PALETTE`,
`GAUGE_FILLS` and `NIGHT_RIVER`, imported from `src/lib/palette.ts` through
`src/shared/app.ts`: the same twelve tokens, `onMarigold` (the day ink in both schemes), the
five gauge fills and the night river. `useTokens()` picks the scheme.
`apps/mobile/src/theme/tokens.test.ts` checks the day paper, the night ink and the marigold.
Two places still write a hex of their own: white on sindoor (`#ffffff`, in `kit/Press.tsx`,
`kit/Toggle.tsx` and `sitting/Hold.tsx`) and `app.json` (the splash and adaptive icon on
paper `#f2ead9`, the night splash on `#12110e`, the notification accent marigold `#f2c230`).

**Type.** `apps/mobile/src/theme/fonts.ts` loads Eczar 700 and 800 and Martel Sans 400, 700 and
800 from `@expo-google-fonts`. `Capitals` is the headline (Eczar 800, 34pt by default, tight
capitals at line height 0.95 and -0.01em; Hindi at 1.22, no case). The app's `Text` adds the
web's half-leading on iOS, so Eczar and Martel Sans sit where they sit on the site.

**The kit** (`apps/mobile/src/kit/`): `Press` (`primary`, `share`, `choice`; walls of 6 and 3
one-point steps drawn as offset views, because a native shadow blurs; 56pt and 44pt tall;
sinks in 70ms, rises in 120ms, a light haptic tick), `Seal` (the morning badge, +10°, 78pt by
default, never under 66), `Gauge` (with the pulse, paused while its screen is behind), `River`
(`flow`, the glint and `breathe`, at the same swell per band as the site), `Capitals`, `Text`,
`Toggle` (a square switch: ink knob on paper, white knob on sindoor), `Chevron` (the square
30pt chevron at the end of a row that opens), `WhatsAppGlyph`, `Arrive` and `Launch`.

**Motion.** The nine, made native with Reanimated, plus the app's own launch:

| Name | In the app |
| --- | --- |
| `dip` | The launch (`kit/Launch.tsx`): the splash's mark takes its snan. After 140ms the sun goes under the horizon in 420ms and comes up in 480ms while the three water lines ripple; 220ms later the paper lifts off in 260ms on the settle curve. Once per cold start; under reduced motion it lifts at once |
| `pull` | `Arrive`: a block arrives in 240ms, six steps, from 8pt down, 55ms after the one above it (at most six beats). The Patra at the mark comes up longer: 360ms, six steps, from 24pt |
| `stamp` | 180ms, four steps, from scale 1.15 and -14° to the badge's +10° |
| `pulse`, `flow`, `breathe`, `count`, `sink` | As on the site |

The Rivers tab's live dot blinks, opacity 1 to 0.25 and back over 1.6s, while a feed is
live and the tab is in front: the one motion the app has outside the table.

## Known traps, carried over

- **Round computed SVG coordinates** (`.toFixed(2)`); raw floats hydrate differently.
- **`font-synthesis: none`** on `.display` and `.wordmark`; Eczar ships no italic.
- **Indic scripts need their own leading**; key off `data-script`, never `lang`.
- **The wordmark's bindu holds only at `line-height: 1`**; re-measure if the weight, the
  tracking or the face changes.
- **The base layer zeroes radius**; anything round is SVG.
- **The image renderers have no stylesheet**; they import hex from `src/lib/palette.ts`.
  Change a colour in both places in one commit.
- **The band overhangs its column**; its section must clip (`overflow-x: clip`).
- **Marigold stays the same at night**; ink on it is `--on-marigold`, never `--ink`.
- **`/favicon.ico` must exist as a file**, and the touch icon must be opaque.
- **A store read in the server render is a hydration error.** The server and the hydrating
  render draw an empty frame of the final height; the stored value fills it after.

## Checklist before shipping a page

- [ ] `npx tsc --noEmit` clean, `npm run lint` zero errors, `npm test` green
- [ ] Renders in English and Hindi, by day and by night
- [ ] One press on the screen, and it names an action; every other action a quiet link
- [ ] One display headline, in tight capitals in Latin; no tracked capitals anywhere; no
      label above a heading
- [ ] The band and the seal only where this document allows them, and never on the Patra
      or inside the sitting
- [ ] Every river figure shown as a gauge, with the exact figure and rank in small type
- [ ] Rules only where columns must line up
- [ ] The welcome's Begin above 660 at 390 wide and 640 at 360, in both locales
- [ ] Clears the tab bar on a phone; a product page is `noindex, follow`
- [ ] Anything read from the browser's stores renders an empty frame on the server and in the
      hydrating render
- [ ] The page holds its width at 360, 390 and 430; tap targets 44px, the press 56px
- [ ] No gradient, glow, blur, soft shadow or rounded box
- [ ] Copy leads with the verb; no negative constructions, no em dashes, nothing off limits
- [ ] Headings in order, `aria-label` on icon-only controls, visible focus
- [ ] Added to `src/app/sitemap.ts`, and to `src/lib/nav.ts` if it belongs in the nav
