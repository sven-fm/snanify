import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import type { TouchWeight } from "@/shared/app";

/* The app's touches. On iOS each is the Taptic Engine's own impact, as it was.

   ANDROID PLAYS EACH ONE STEP FIRMER. expo-haptics draws an impact on Android
   as a raw pulse: Soft and Light are one 50 ms pulse at 30 of 255, which a
   motor with amplitude control plays faintly, and the system's touch scale
   cuts it again (0.71 on a Galaxy A27). Android's own haptic constants are no
   way out: a motor without predefined effects drops them (the A27's log reads
   "ignored_unsupported" for every one). So the pulses stay, and the lightest
   is Medium (50 of 255): felt on both kinds of motor, still rising to Heavy. */

const ANDROID: Record<Haptics.ImpactFeedbackStyle, Haptics.ImpactFeedbackStyle> = {
  [Haptics.ImpactFeedbackStyle.Soft]: Haptics.ImpactFeedbackStyle.Medium,
  [Haptics.ImpactFeedbackStyle.Light]: Haptics.ImpactFeedbackStyle.Medium,
  [Haptics.ImpactFeedbackStyle.Medium]: Haptics.ImpactFeedbackStyle.Heavy,
  [Haptics.ImpactFeedbackStyle.Rigid]: Haptics.ImpactFeedbackStyle.Heavy,
  [Haptics.ImpactFeedbackStyle.Heavy]: Haptics.ImpactFeedbackStyle.Heavy,
};

/** The shared weights (src/lib/local/cues.ts) as the Taptic Engine's impacts. */
export const HAPTIC: Record<TouchWeight, Haptics.ImpactFeedbackStyle> = {
  soft: Haptics.ImpactFeedbackStyle.Soft,
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy: Haptics.ImpactFeedbackStyle.Heavy,
};

/** One impact at this weight. Never throws. */
export function touch(style: Haptics.ImpactFeedbackStyle): void {
  Haptics.impactAsync(Platform.OS === "android" ? ANDROID[style] : style).catch(() => {});
}

/** The sitting is done. */
export function touchDone(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
