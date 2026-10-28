import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { useHydrated } from "~/store/hydrated";
import { FONT_FILES } from "~/theme/fonts";
import { useTokens } from "~/theme/tokens";

export { ErrorBoundary } from "expo-router";

// The splash holds until the two fonts are in, so nothing draws in a fallback face.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, error] = useFonts(FONT_FILES);
  const hydrated = useHydrated();
  // The stores read AsyncStorage asynchronously; the first screen waits for them.
  const loaded = fontsLoaded && hydrated;

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;
  return <Root />;
}

function Root() {
  const scheme = useColorScheme();
  const k = useTokens();
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: { ...base.colors, background: k.paper, card: k.paper, text: k.ink, border: k.rule, primary: k.sindoor },
  };

  return (
    <ThemeProvider value={theme}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ThemeProvider>
  );
}
