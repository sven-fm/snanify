import { Appearance } from "react-native";
import { useSettings } from "~/store/settings";
import { applyTheme, followThemeChoice, schemeOverride } from "~/theme/appearance";

describe("appearance", () => {
  let set: jest.SpyInstance;

  beforeEach(() => {
    set = jest.spyOn(Appearance, "setColorScheme").mockImplementation(() => {});
  });

  afterEach(() => {
    set.mockRestore();
    useSettings.setState({ theme: null });
  });

  it("follows the phone with auto", () => {
    expect(schemeOverride(null)).toBe("auto");
    expect(schemeOverride("light")).toBe("light");
    expect(schemeOverride("dark")).toBe("dark");
  });

  it("hands the choice to React Native", () => {
    applyTheme("dark");
    expect(set).toHaveBeenLastCalledWith("dark");
    applyTheme(null);
    expect(set).toHaveBeenLastCalledWith("auto");
  });

  it("applies the saved choice once the store has read the phone", async () => {
    await useSettings.persist.rehydrate();
    useSettings.setState({ theme: "light" });
    set.mockClear();
    const stop = followThemeChoice();
    expect(set).toHaveBeenLastCalledWith("light");
    stop();
  });

  it("applies every change, and only changes to the theme", async () => {
    await useSettings.persist.rehydrate();
    const stop = followThemeChoice();
    set.mockClear();
    useSettings.getState().setTheme("dark");
    expect(set).toHaveBeenLastCalledWith("dark");
    useSettings.getState().setLang("hi");
    expect(set).toHaveBeenCalledTimes(1);
    useSettings.getState().setTheme(null);
    expect(set).toHaveBeenLastCalledWith("auto");
    stop();
    set.mockClear();
    useSettings.getState().setTheme("light");
    expect(set).not.toHaveBeenCalled();
    useSettings.setState({ lang: null });
  });

  it("keeps one listener when called twice", async () => {
    await useSettings.persist.rehydrate();
    const first = followThemeChoice();
    const second = followThemeChoice();
    set.mockClear();
    useSettings.getState().setTheme("dark");
    expect(set).toHaveBeenCalledTimes(1);
    first();
    second();
  });

  it("reads a phone that saved the older shape as following the phone", async () => {
    const AsyncStorage = require("@react-native-async-storage/async-storage");
    // Set first: the store writes itself to storage on every change.
    useSettings.setState({ theme: "dark" });
    await AsyncStorage.setItem(
      "snanify.settings",
      JSON.stringify({ state: { lang: "en", reminders: {}, remindersAsked: true }, version: 1 }),
    );
    await useSettings.persist.rehydrate();
    expect(useSettings.getState().theme).toBeNull();
    expect(useSettings.getState().lang).toBe("en");
    await AsyncStorage.clear();
    useSettings.setState({ lang: null });
  });
});
