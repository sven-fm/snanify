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
| `src/kit/River.android.tsx` | Draws the water (waves, glints, breath) on one Skia canvas with one frame clock; the sun and the horizon stay as in `River.tsx` | The SVG river is about forty animated views; Android composites each as a layer every frame, and the river runs under every part of the sitting. The geometry and paces are the same, from `riverParts.tsx` and `@/shared/app` |
| `src/kit/riverParts.tsx` | Nothing: it holds what both rivers share (the box, the sun, the swell) | Rule 2: the shared parts of a twin live in a third file |
| `src/reminders/schedule.ts` | Creates the "reminders" notification channel before scheduling, at default importance, named in the reader's language | Android 8 and later delivers a notification only through a channel the app has made |
| `src/reminders/schedule.ts` | `askForExactTiming()`: once, after reminders are allowed, opens the system's "Alarms and reminders" page | Android 12 and later batches inexact alarms by up to an hour; a muhurat reminder needs its minute |
| `app.json` `android.permissions` | Declares `SCHEDULE_EXACT_ALARM` (never `USE_EXACT_ALARM`) | The permission behind exact timing; Play restricts `USE_EXACT_ALARM` to alarm and calendar apps |
| `app.json` `android.blockedPermissions` | Strips camera, microphone, precise location, external storage and overlay from the merged manifest | Libraries add them on Android only; the app uses none, and the data safety form and Play review read the manifest |
| `src/share/share.ts` | Asks the package manager whether WhatsApp is installed | iOS answers through a URL scheme, Android through the package name |
| `src/track/lifecycle.ts` | Reads the Install Referrer on first launch | Only Play hands the store campaign to the app; iOS and the web have none |
| `src/ui/TimePick.tsx` | The system's time dialog, which closes on its own choice, with no Done link | Android's time picker is a modal dialog; iOS shows an inline spinner the person confirms |
| `src/ui/Onboarding.tsx`, `src/account/prompt.tsx` | Listens to `keyboardDidShow`/`DidHide` and leaves the view to the window's resize | Android sends no `keyboardWill*` events and resizes the window itself under edge to edge |
| `src/kit/Text.tsx` | Leaves the style as given | The half-leading fix is for iOS, which sets extra line height above the glyphs; Android centres it |
| `src/account/actions.ts` | Signs in with Apple through the browser (Clerk's OAuth), the same door and words | Sign in with Apple has a native sheet on iOS alone |
| `locales/en.json`, `locales/hi.json` | Android gets only `app_name`; the display name and usage strings sit under `ios` | Android has no usage strings, and Play's release lint fails on a translated string with no default |
| `src/sitting/useSitting.ts`, `src/sitting/Breath.tsx` (no branch) | A Soft tick is felt as a Light one, so the sankalp's ticks run Light, Light, Medium | expo-haptics plays Soft and Light as the same 50 ms pulse at 30 of 255 on Android; the pulse is felt, so the shared code stands as it is |
| `plugins/withNavigationBarFollowsScheme.js` | Sets the navigation bar's icons dark by day and light by night when the scheme changes | Android keeps the bar's icons from launch; iOS has no navigation bar |
| `app.json` `expo-build-properties` | R8 minify and resource shrink on, the Hermes bundle stored uncompressed | A smaller download, and the bundle maps straight from the APK at launch instead of being inflated first |

Add a row in the commit that adds the difference.
