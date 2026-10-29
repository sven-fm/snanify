import { Stack } from "expo-router";

// First open, in order: the welcome, the place, the water, the sheet, the sankalp.
export const unstable_settings = { initialRouteName: "welcome" };

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="place" />
      <Stack.Screen name="water" />
      <Stack.Screen name="sheet" />
      <Stack.Screen name="sankalp" />
    </Stack>
  );
}
