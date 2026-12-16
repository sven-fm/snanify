# One app, two phones

`apps/mobile` is one Expo codebase. The iPhone app is the master: every screen, every
string, every motion and every decision is made and checked on iOS first. Android ships
the same commit. It copies by default and adapts only where the phone forces it.

## The rule

1. **Shared by default.** A feature lives in a plain `.ts` or `.tsx` file and runs on both
   phones. Copy (`src/copy/`), the stores, the sky, the sitting, the share line, the
   reminders' words and the design tokens are always shared. Android never has its own
   wording, its own layout or its own feature.
2. **Adapt in the smallest place.** When Android behaves differently, the difference goes
   in one of two forms, in this order of preference:
   - a `Platform.OS === "android"` branch of a few lines, inside the shared file;
   - a `Name.android.tsx` beside `Name.tsx`, when the whole component differs. The shared
     parts move to a third file both import (as `River.tsx`, `River.android.tsx` and
     `riverParts.tsx` do).
3. **Say why, where it happens.** Every branch and every `.android` file opens with a
   comment that names the Android behaviour that forced it. A branch with no reason is
   removed.
4. **The iOS file is never edited to suit Android.** The `.tsx` stays the reference; the
   `.android.tsx` follows it. A change to the master is carried to its Android twin in the
   same commit.
5. **Native folders are generated.** `ios/` and `android/` come from `app.json` and
   `plugins/`. A native change is a config plugin or an `app.json` key, never a hand edit.

## The order of work

1. Build and check on the iPhone simulator: types, jest, the walk through the screens.
2. Commit. That commit is the master.
3. Android builds the same commit and walks the same screens on a real phone.
4. A difference found there is fixed under the rule above and listed below.
5. Both stores ship the same version number from the same commit.

## Where the decisions live

| What | Where |
| --- | --- |
| The product, the two rules, the voice | `CLAUDE.md` |
| The app's spec | `docs/superpowers/specs/2026-10-28-free-apps-design.md` |
| Each version's build plan | `docs/superpowers/plans/` |
| The design system made native | `DESIGNSYSTEM.md`, the last section |
| Store listings and checklists | `apps/mobile/store/` (`app-store.md` for iOS, `play.md` for Android) |
| The Android differences | the list below |

## The Android differences

Keep this list whole. Find every one with:

```bash
grep -rn "Platform.OS" apps/mobile/src apps/mobile/app; find apps/mobile/src apps/mobile/app -name "*.android.*"
```

| Where | What Android does differently | Why |
| --- | --- | --- |
| `src/kit/River.android.tsx` | Draws the water (waves, glints, breath) as one Skia picture, recorded by one worklet per frame on an opaque canvas that paints its own ground; the clock steps at most sixty times a second; the sun and the horizon stay as in `River.tsx` | The SVG river is about forty animated views, each a layer Android composites every frame. A Skia node per line and dash still cost some seventy value updates a frame (10 ms on a Galaxy A27, over the 8 ms of its 120 Hz screen). One picture, a SurfaceView instead of a TextureView, and sixty steps bring the breath to 120 fps with under 2% janky frames. The geometry and paces are the same, from `riverParts.tsx` and `@/shared/app` |
| `src/kit/riverParts.tsx` | Nothing: it holds what both rivers share (the box, the sun, the swell) | Rule 2: the shared parts of a twin live in a third file |
| `src/reminders/schedule.ts` | Creates the "reminders" notification channel before scheduling, at default importance, named in the reader's language | Android 8 and later delivers a notification only through a channel the app has made |
| `src/reminders/schedule.ts` | `askForExactTiming()`: once, after reminders are allowed, opens the system's "Alarms and reminders" page | Android 12 and later batches inexact alarms by up to an hour; a muhurat reminder needs its minute |
| `app.json` `android.permissions` | Declares `SCHEDULE_EXACT_ALARM` (never `USE_EXACT_ALARM`) | The permission behind exact timing; Play restricts `USE_EXACT_ALARM` to alarm and calendar apps |
| `app.json` `android.blockedPermissions` | Strips camera, microphone, precise location, external storage and overlay from the merged manifest | Libraries add them on Android only; the app uses none, and the data safety form and Play review read the manifest |
| `src/share/share.ts`, `src/share/PasteHint.tsx` | Asks the package manager whether WhatsApp is installed and hands it the picture and the line together (`shareSingle`), else the system sheet; copies the image into the cache before handing it on (`shareable`); puts nothing on the clipboard and shows no paste hint | WhatsApp on Android takes a picture and its caption in one intent; on the iPhone it takes one or the other, so iOS opens the system sheet with the line on the clipboard (`sendOnIphone`). react-native-share's FileProvider names only the cache and Download, and the Patras keep in the documents folder: the sheet never opened |
| `src/track/lifecycle.ts` | Reads the Install Referrer on first launch | Only Play hands the store campaign to the app; iOS and the web have none |
| `src/ui/TimePick.tsx` | The system's time dialog, which closes on its own choice, with no Done link, set to the twelve-hour clock (`is24Hour={false}`) | Android's time picker is a modal dialog; iOS shows an inline spinner the person confirms, held to AM and PM by its `en_US_POSIX` locale. Both say every time as `src/lib/clock.ts` does, whatever the phone's 12/24 setting |
| `app.json` `@react-native-community/datetimepicker`, `src/ui/TimePick.tsx` | The time dialog's face in the palette's paper, ink and sindoor, by day and by night (the plugin's `timePicker` colours), and its two buttons in ink | The dialog is the system's own and came in Android's stock teal; the iOS wheel is drawn inside the app's screen and takes its colours there |
| `src/ui/Onboarding.tsx` | Listens to `keyboardDidShow`/`DidHide`; pads for the keyboard as iOS does (no branch now) | Android sends no `keyboardWill*` events. Android 15 and later draw edge to edge and no longer shrink the window for the keyboard, which left Next under it |
| `src/account/prompt.tsx` | Leaves the sheet to the window's resize | Its Modal is a dialog window, which Android still resizes for the keyboard |
| `src/kit/Text.tsx`, `src/kit/androidType.ts` | Turns the phone's font scaling off and sizes the type itself: the font on Android's own curve, capped at `MAX_TYPE`, and the line and the tracking in step with it; a Devanagari line set tighter than its marks gets room for them inside the view, given back in the margin. No half-leading | React Native caps the font at `maxFontSizeMultiplier` but scales `lineHeight` on Android 14's non-linear curve with no cap: at 1.3 a line set 15 on 26 became 19.5 on 27.6 and cut the tops of ि and ी, and at 2.0 the font stopped at 1.3 while its line kept growing, so the week's squares overflowed. Android clips a text view at its line box, so Eczar's tight display lines lost their marks even at 1.0. iOS keeps its half-leading (`withLeading`), and since 1.1.3 a tight Devanagari line there takes the font's height above the line inside the view too (`marks`): iOS cut the anusvara of गंगा and the matras of सेटिंग्स at the view's top |
| `src/account/actions.ts` | Signs in with Apple through the browser (Clerk's OAuth), the same door and words | Sign in with Apple has a native sheet on iOS alone |
| `locales/en.json`, `locales/hi.json` | Android gets only `app_name`; the display name and usage strings sit under `ios` | Android has no usage strings, and Play's release lint fails on a translated string with no default |
| `src/kit/touch.ts` | Plays each touch one step firmer: Soft and Light as Medium, Medium as Heavy | expo-haptics plays Soft and Light as a 50 ms pulse at 30 of 255, faint on a motor with amplitude control and cut again by the touch scale. Android's haptic constants are dropped by a motor without predefined effects (the A27 logs "ignored_unsupported"), so the pulses stay, never under Medium |
| `plugins/withFontScaleInPlace.js` | Adds `fontScale` and `density` to the activity's `configChanges` | Android remade the activity on a font or display size change while React kept running: the app fell back to the Snan tab, and the next press threw "The imperative router is unavailable before the first render has finished". iOS keeps its app through a type size change |
| `plugins/withFontScaleInPlace.js` | The application sends `didUpdateDimensions` itself when the font scale or the density changes | React Native sends the new font scale only as the app comes back to the front, so a change made with the app in view (the Quick Settings font tile, a split screen) showed only after the app had gone to the background and back |
| `plugins/withTextWidthByAdvance.js` | Every TextView measures a line by its advances (`useBoundsForWidth` false, through the theme's `textViewStyle`) | Android 15 and later measure a line by its ink for apps that target them; React Native measures by advance, and Devanagari ink runs past it, so after a font size change "अभी साझा कीजिए" and the tab labels broke onto a clipped second line until the app was closed |
| `plugins/withNavigationBarFollowsScheme.js` | Sets the navigation bar's icons dark by day and light by night when the scheme changes, before the JS has loaded | Android keeps the bar's icons from launch; iOS has no navigation bar |
| `app/_layout.tsx`, `app/sitting.tsx` | `<NavigationBar style>` beside each `<StatusBar style>`: auto, and light over the stillness; the paper shade behind the clock steps aside for the sitting and the screen after it | On Android a full-screen modal is a screen inside the stack, under the shade, so in Day the stillness had paper behind a light clock and a light bar under it. `expo-navigation-bar` does nothing on iOS |
| `app/(tabs)/_layout.tsx` | The tab bar clears the whole bottom inset | The iPhone's home indicator is a thin line the labels sink 10 into; Android's three-button bar is a 48 dp band and cut them in half |
| `src/ui/Segments.tsx` | A label keeps its size, spans the cell, centred, and may take a second line | Android shrinks a label to one measured line and then draws Devanagari wider, so "फ़ोन के अनुसार" showed as "फ़ोन के" |
| `app.json` `expo-build-properties` | R8 minify and resource shrink on, the Hermes bundle stored uncompressed | A smaller download, and the bundle maps straight from the APK at launch instead of being inflated first |

Add a row in the commit that adds the difference.
