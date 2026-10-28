import { act, renderHook, waitFor } from "@testing-library/react-native";
import { useHydrated } from "~/store/hydrated";
import { useDevice } from "~/store/device";
import { useSettings, DEFAULT_REMINDERS } from "~/store/settings";

describe("useHydrated", () => {
  it("flips true once the stores have read storage", async () => {
    const { result } = await renderHook(() => useHydrated());
    await waitFor(() => expect(result.current).toBe(true));
  });

  it("mints the device id once, after hydration", async () => {
    await waitFor(() => expect(useDevice.getState().id).not.toBe(""));
    const id = useDevice.getState().id;
    await act(async () => {
      await useDevice.persist.rehydrate();
    });
    expect(useDevice.getState().id).toBe(id);
  });
});

describe("settings merge", () => {
  it("fills a reminders key missing from saved state with its default", async () => {
    const AsyncStorage = require("@react-native-async-storage/async-storage");
    await AsyncStorage.setItem(
      "snanify.settings",
      JSON.stringify({ state: { lang: "hi", reminders: { daily: false } }, version: 1 }),
    );
    await act(async () => {
      await useSettings.persist.rehydrate();
    });
    const s = useSettings.getState();
    expect(s.lang).toBe("hi");
    expect(s.reminders).toEqual({ ...DEFAULT_REMINDERS, daily: false });
  });
});
