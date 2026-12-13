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
| `src/share/share.ts` | Asks the package manager whether WhatsApp is installed | iOS answers through a URL scheme, Android through the package name |
| `src/kit/River.android.tsx` | Its own drawing of the river | Kept by the Android work; see the file's opening comment |
| `src/reminders/schedule.ts` | Notification channel and exact-time scheduling | Android delivers reminders through channels and batches inexact alarms |

Add a row in the commit that adds the difference.
