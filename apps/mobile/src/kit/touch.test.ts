import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { touch } from "~/kit/touch";

const { Soft, Light, Medium, Heavy } = Haptics.ImpactFeedbackStyle;

function on(os: "ios" | "android") {
  Object.defineProperty(Platform, "OS", { get: () => os, configurable: true });
}

describe("touch", () => {
  const original = Platform.OS;
  afterEach(() => {
    on(original as "ios");
    jest.restoreAllMocks();
  });

  it("plays each weight as given on iOS", () => {
    on("ios");
    const impact = jest.spyOn(Haptics, "impactAsync").mockResolvedValue();
    [Soft, Light, Medium, Heavy].forEach(touch);
    expect(impact.mock.calls.map((c) => c[0])).toEqual([Soft, Light, Medium, Heavy]);
  });

  it("plays each one step firmer on Android, never under Medium", () => {
    on("android");
    const impact = jest.spyOn(Haptics, "impactAsync").mockResolvedValue();
    [Soft, Light, Medium, Heavy].forEach(touch);
    expect(impact.mock.calls.map((c) => c[0])).toEqual([Medium, Medium, Heavy, Heavy]);
  });
});
