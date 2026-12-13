import { Appearance } from "react-native";
import { useSettings, type ThemeChoice } from "~/store/settings";

/* The person's day or night, handed to React Native itself, so every
   useColorScheme reader, the status bar, the keyboard and the system sheets
   follow it, and the phone's own scheme comes back with "auto".

   ON ANDROID React Native sets AppCompat's night mode: "dark" is
   MODE_NIGHT_YES, "light" MODE_NIGHT_NO, "auto" MODE_NIGHT_FOLLOW_SYSTEM. The
   activity handles uiMode itself (app.json's generated configChanges), so it
   stays alive and React Native sends the new scheme to useColorScheme from
   onConfigurationChanged. The status bar follows through expo-status-bar's
   "auto". The navigation bar's icons are set once, as the activity starts,
   from the scheme of that moment; keeping them in step takes native code. */

export type SchemeOverride = "light" | "dark" | "auto";

/** What Appearance takes for a choice: null follows the phone. */
export function schemeOverride(choice: ThemeChoice): SchemeOverride {
  return choice ?? "auto";
}

export function applyTheme(choice: ThemeChoice): void {
  Appearance.setColorScheme(schemeOverride(choice));
}

let following: (() => void) | null = null;

/**
 * Applies the saved choice the moment the settings store has read the phone,
 * and every change after. Once per process: a reloaded layout keeps one listener.
 */
export function followThemeChoice(): () => void {
  if (following) return following;
  const apply = () => applyTheme(useSettings.getState().theme);
  const offHydrate = useSettings.persist.onFinishHydration(apply);
  const offChange = useSettings.subscribe((s, prev) => {
    if (s.theme !== prev.theme) applyTheme(s.theme);
  });
  if (useSettings.persist.hasHydrated()) apply();
  const stop = () => {
    offHydrate();
    offChange();
    following = null;
  };
  following = stop;
  return stop;
}
