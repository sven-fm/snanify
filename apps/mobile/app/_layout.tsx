import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, usePathname } from "expo-router";
import { NavigationBar } from "expo-navigation-bar";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useState } from "react";
import { Platform, StyleSheet, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AccountProvider } from "~/account/auth";
import { AccountPrompt } from "~/account/prompt";
import { Launch } from "~/kit/Launch";
import { markLaunched } from "~/kit/launched";
import { useReminderTaps } from "~/reminders/opened";
import { useReminderSchedule } from "~/reminders/schedule";
import { useHydrated } from "~/store/hydrated";
import { setupComplete, useProfile } from "~/store/profile";
import { followThemeChoice } from "~/theme/appearance";
import { FONT_FILES } from "~/theme/fonts";
import { useTrackLifecycle } from "~/track/lifecycle";
import { useTokens } from "~/theme/tokens";

export { ErrorBoundary } from "expo-router";

// The splash holds until the two fonts are in, so nothing draws in a fallback face.
SplashScreen.preventAutoHideAsync();
// Day or night, as the person chose it, lands as the settings are read: the first screen
// waits for that same read, so it draws in the chosen scheme.
followThemeChoice();

export default function RootLayout() {
  const [fontsLoaded, error] = useFonts(FONT_FILES);
  const hydrated = useHydrated();
  // The stores read AsyncStorage asynchronously; the first screen waits for them.
  const loaded = fontsLoaded && hydrated;

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  // The splash gives way once the launch has drawn the same mark in the same place.
  const [launched, setLaunched] = useState(false);
  const shown = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);
  const finished = useCallback(() => {
    setLaunched(true);
    markLaunched();
  }, []);
  // Whatever the launch does, the splash never outstays the first frame by more than this.
  useEffect(() => {
    if (!loaded) return;
    const id = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 800);
    // And the launch never holds the app: an interrupted animation still lets it through.
    const lift = setTimeout(finished, 3000);
    return () => {
      clearTimeout(id);
      clearTimeout(lift);
    };
  }, [loaded, finished]);

  if (!loaded) return null;
  return (
    <AccountProvider>
      <Root />
      {launched ? null : <Launch onShown={shown} onDone={finished} />}
    </AccountProvider>
  );
}

function Root() {
  const scheme = useColorScheme();
  const k = useTokens();
  // Until the place, the water, the sheet and the sankalp are in, every open lands on first open.
  const ready = useProfile(setupComplete);
  const insets = useSafeAreaInsets();
  const path = usePathname();
  // Every open plans the reminders again, so the phone always holds the nearest sixty.
  useReminderSchedule();
  // A tapped reminder lands on the Snan tab.
  useReminderTaps();
  // The first open and the second session are queued, and every open sends what waits.
  useTrackLifecycle();
  // The root view under every screen takes the paper of the scheme, so night stays night between screens.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(k.paper).catch(() => {});
  }, [k.paper]);
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: { ...base.colors, background: k.paper, card: k.paper, text: k.ink, border: k.rule, primary: k.sindoor },
  };

  return (
    <ThemeProvider value={theme}>
      <StatusBar style="auto" />
      {/* Android's three buttons follow the scheme; the sitting turns them light over the stillness. */}
      <NavigationBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={ready}>
          <Stack.Screen name="(tabs)" />
          {/* The sitting owns the screen: no tab bar, and only the cross leaves it. */}
          <Stack.Screen name="sitting" options={{ presentation: "fullScreenModal", gestureEnabled: false, animation: "fade" }} />
          {/* A modal, like the sitting: first open pushes it as the guard opens the tabs, and a pushed card would be lost in that swap. */}
          <Stack.Screen name="after-snan" options={{ presentation: "fullScreenModal", gestureEnabled: false, animation: "fade" }} />
          <Stack.Screen name="consent" options={{ gestureEnabled: false }} />
          <Stack.Screen name="settings" />
          <Stack.Screen name="delete-account" />
          <Stack.Screen name="upcoming" />
          <Stack.Screen name="panchang" />
          <Stack.Screen name="river/[slug]" />
          <Stack.Screen name="patra/[day]" />
          <Stack.Screen name="edit" />
        </Stack.Protected>
        <Stack.Protected guard={!ready}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
      </Stack>
      {/* Paper behind the clock: scrolled content passes under it rather than through it. The
          sitting is a native full-screen modal and draws above this. */}
      {/* On Android a full-screen modal is a screen in this stack, under the shade, so the shade
          steps aside for the two that own the screen: in Day it laid paper over the stillness's clock. */}
      {Platform.OS === "android" && MODALS.has(path) ? null : (
        <View pointerEvents="none" style={[styles.shade, { height: insets.top, backgroundColor: k.paper }]} />
      )}
      {/* Android's three-button bar is a pale scrim over the app, and a scrolled page showed
          through it. Paper under it, as under the clock; the tabs have their own ink bar there,
          and the sitting and the screen after it own the whole screen. */}
      {Platform.OS === "android" && !MODALS.has(path) && !TABS.has(path) ? (
        <View pointerEvents="none" style={[styles.foot, { height: insets.bottom, backgroundColor: k.paper }]} />
      ) : null}
      {/* The second visit offers the account once, over a tab. */}
      {ready ? <AccountPrompt /> : null}
    </ThemeProvider>
  );
}

/** The screens shown as full-screen modals: the sitting, and the screen after it. */
const MODALS = new Set(["/sitting", "/after-snan"]);
/** The four tabs, whose ink bar already sits over the bottom inset. */
const TABS = new Set(["/", "/muhurat", "/rivers", "/patras"]);

const styles = StyleSheet.create({
  shade: { position: "absolute", top: 0, left: 0, right: 0 },
  foot: { position: "absolute", bottom: 0, left: 0, right: 0 },
});
