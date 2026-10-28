import { Pressable, StyleSheet, View } from "react-native";
import { useTokens } from "~/theme/tokens";

/* A square switch: a 2pt ink frame on paper with an ink knob at the left, or
   on sindoor with a white knob at the right. Its target reaches 44pt; under the
   thumb the frame darkens a step, so a phone has a press state. */

const ON_SINDOOR = "#ffffff";

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (next: boolean) => void; label: string }) {
  const k = useTokens();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      hitSlop={{ top: 11, bottom: 11, left: 4, right: 4 }}
      style={({ pressed }) => [
        styles.track,
        { borderColor: k.ink, backgroundColor: value ? (pressed ? k.maroon : k.sindoor) : pressed ? k.paper3 : k.paper2 },
      ]}
    >
      <View style={[styles.knob, value ? { left: 19, backgroundColor: ON_SINDOOR } : { left: 2, backgroundColor: k.ink }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: 40, height: 23, borderWidth: 2, flexShrink: 0 },
  knob: { position: "absolute", top: 2, width: 15, height: 15 },
});
