# The app, made a daily habit: version 1.1.0

13 December 2026. The owner's ask: a day and night switch in the app, then the whole
experience made something a person opens every morning and gets real value from. This plan
is the builder's reading of that ask. It covers `apps/mobile` for iOS and Android alike; the
Android delivery to Google Play follows in the Android App session.

## What brings a person back, honestly

The two rules and the voice rules in `CLAUDE.md` hold for every string. So the pull comes from
things that are true and new each day, never from pressure:

1. **The day itself.** Every practising household checks the panchang each morning. The app
   already computes it offline (`src/lib/sky.ts`, `src/lib/city-day.ts`) and the store listing
   is named "Ganga Snan & Panchang", yet the app shows only the next occasion. Today's tithi,
   nakshatra, sunrise, sunset, the moon and Brahma muhurat belong on the first screen.
2. **The river.** Its figure changes daily. That stays the head of the Snan tab.
3. **The person's own mornings.** The count exists ("7th morning"). Mornings in a row, the
   week at a glance and the next traditional count (11, 21, 40, 108) make it visible.
4. **The family.** The Patra goes to WhatsApp. A second daily shareable, the day's panchang
   as an image, gives the family group a reason to hear from the app every morning.
5. **The hour.** Reminders that name the day ("Shukla Ekadashi") and arrive the evening before
   a day the person chose to keep.
6. **The sitting as a place.** A bell and a touch on the breath, so three minutes feel like
   a room entered, with a sound switch.

Never: guilt for a missed day, a broken-run message, anything that sells inside the sitting
or on the Patra, a fabricated figure, a promised outcome, a coined name. A count is a count:
"6 mornings in a row", "your 11th morning".

## Decisions (the builder's calls)

| Question | Call |
| --- | --- |
| Version | 1.1.0 on both stores |
| Theme | Settings, "Appearance": Follow the phone, Day, Night. Stored in `useSettings.theme` (`null`, `"light"`, `"dark"`), applied with `Appearance.setColorScheme` so every `useColorScheme` reader, the status bar and the keyboard follow |
| Tabs | The four stay. Panchang is a screen (`/panchang`) opened from a card on the Snan tab and a link on the Muhurat tab |
| Panchang place | The person's own place and clock, as the reminders use |
| Run of mornings | Consecutive local days with a Patra, alive while today or yesterday has one. Total mornings stay the badge's number |
| Counts named | 11, 21, 40, 108, by total mornings |
| Evening-before reminder | 19:30 local, for the occasion kinds the person already switched on; rides the existing switches |
| Sound | A bell at the start, at the sankalp sealed and at the mark; light haptics on the breath's turns; "Sound" switch in settings, on by default, quiet when the phone is on silent |
| Analytics | No new event names (the server whitelists them); the smart link's ref tag counts the new share |
| Widgets | Later project: a native target per platform |

## Workstreams

Each is one Opus subagent. Files are divided so two agents in the same wave never edit the
same file. Every agent: both locales through `Record<Lang, ...>` with `satisfies`, real
respectful Hindi, no em dashes, no negative constructions, tokens from `useTokens()`, square
corners, 44pt targets, a press state on every control, reduced motion honoured, tests for
logic, `npx tsc --noEmit && npx jest` green in `apps/mobile`.

### Wave 1 (parallel)

**A. Day and night.** `src/store/settings.ts` (`theme`), `src/theme/tokens.ts` and its test,
`app/_layout.tsx` (apply on hydrate and on change), `app/settings.tsx` (the Appearance
choices, above Language), the settings words in `src/copy/snan.ts`. Then walk every screen's
code for colours that ignore the scheme and fix them. Leaves room in settings for wave 2's
Sound switch.

**B. Today's panchang.** New `src/panchang/` (`facts.ts` with tests: tithi and paksha,
nakshatra, sunrise, sunset, Brahma muhurat, moonrise and moonset, the moon's phase, for any
day at the person's place; `Moon.tsx`, the phase drawn in SVG; `TodayCard.tsx`;
`PanchangScreen.tsx`), `app/panchang.tsx`, `src/copy/panchang.ts`, the exports it needs in
`src/shared/app.ts`. The card goes on the Snan tab (`app/(tabs)/index.tsx`) under the gauge;
a link goes on the Muhurat tab (`src/muhurat/MuhuratScreen.tsx`). The screen: today, with a
seven-day stepper, every time on the person's clock, the day's occasion when there is one.
A slot at the foot for wave 2's share press.

**D. Reminders that name the day.** `src/reminders/*`, `src/copy/reminders.ts`,
`src/copy/muhurat.ts`. The daily body carries that day's tithi; the evening-before reminder
for chosen occasions; the 64-pending budget kept; tests.

### Wave 2 (parallel, after wave 1 lands)

**C. The mornings in a row.** New `src/patras/chain.ts` with tests (run, longest, the week,
the next count), `src/patras/Week.tsx` (seven squares) on the Snan tab, a month grid on the
Patras tab (`src/patras/PatrasScreen.tsx`), the count's own line at the mark
(`src/sitting/Mark.tsx`) on the 11th, 21st, 40th and 108th morning, copy in
`src/copy/patras.ts` and `src/copy/snan.ts`.

**E. The bell.** `expo-audio`, `assets/sounds/`, new `src/sitting/sound.ts`, hooks in
`app/sitting.tsx` and `src/sitting/Breath.tsx`, the Sound switch in `src/store/settings.ts`
and `app/settings.tsx`.

**F. The day's panchang as an image.** New `src/panchang/card/` (Skia, after
`src/patra/render.ts`), the share press on the Panchang screen, the share line in
`src/copy/panchang.ts`, `src/share/share.ts`.

### Wave 3 (the lead)

Review each diff, run the whole suite, walk every screen in the simulator in day and night,
English and Hindi; fix what the walk finds. Update `DESIGNSYSTEM.md` (The app), the spec's
addendum, `CLAUDE.md` (The apps) and `apps/mobile/store/app-store.md` (What's New). Then
1.1.0: build on EAS, upload to TestFlight, the App Store version made ready.

## Delivery

- iOS: `npm run testflight` from `apps/mobile`; `store/asc/previews.mjs` and `submit.mjs`
  take the version. Submission to App Review waits for the owner's word after TestFlight.
- Android: handed to the Android App session with this plan: the same code on Android,
  verified on an emulator, the Play listing, Data safety, the signed AAB and the release.
