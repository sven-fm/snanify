import type { ReactNode } from "react";
import { useEffect } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useLaunched } from "~/kit/launched";

/* `pull`, in a row: a block arrives in six steps from eight points down, a
   beat after the one above it, so a screen sets itself rather than appearing.
   Once, when the block mounts; a tab keeps its blocks mounted, so coming back
   to it shows it as it was. On a cold start the blocks wait for the launch to
   lift. Under reduced motion the block is simply there. */

/** The beat between one block and the next. */
const BEAT = 55;
/** The last block waits no longer than this, however long the list. */
const MOST = 6;

export function Arrive({ index = 0, children, style }: { index?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion();
  const t = useSharedValue(still ? 1 : 0);
  const launched = useLaunched();

  useEffect(() => {
    if (still || !launched) return;
    t.value = withDelay(Math.min(index, MOST) * BEAT, withTiming(1, { duration: 240, easing: Easing.steps(6, true) }));
  }, [still, launched, index, t]);

  const arrive = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 8 }] }));
  return <Animated.View style={[style, arrive]}>{children}</Animated.View>;
}
