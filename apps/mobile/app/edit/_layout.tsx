import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { beginEdit, discardEdit, SetupMode, useDraft } from "~/setup/sheet";

// The four setup screens again, on a draft: the profile changes only on Save.
export const unstable_settings = { initialRouteName: "place" };

export default function EditLayout() {
  // The draft is filled from the profile before the first screen draws.
  useState(beginEdit);
  // Leaving the edit, saved or not, clears the draft and any photograph only it held.
  // A remount (development's double effects) finds the draft cleared and fills it again.
  useEffect(() => {
    if (useDraft.getState().water === null) beginEdit();
    return discardEdit;
  }, []);
  return (
    <SetupMode.Provider value="edit">
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="place" />
        <Stack.Screen name="water" />
        <Stack.Screen name="sheet" />
        <Stack.Screen name="sankalp" />
      </Stack>
    </SetupMode.Provider>
  );
}
