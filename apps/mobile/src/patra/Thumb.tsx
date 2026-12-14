import { useEffect, useMemo } from "react";
import { Image, Platform, StyleSheet, View } from "react-native";
import { drawInTurn, shown, thumbUri } from "~/patra/draw";
import type { PatraEntry } from "~/store/patras";
import { useTokens } from "~/theme/tokens";

/* A morning's sheet in small, `width` wide at 9:16, in an ink frame. A missing
   thumbnail is drawn in turn and appears when it lands. */

export function Thumb({ entry, width }: { entry: PatraEntry; width: number }) {
  const k = useTokens();
  const uri = useMemo(() => thumbUri(entry), [entry]);
  useEffect(() => {
    // The web build keeps no sheet to draw.
    if (uri || Platform.OS === "web") return;
    drawInTurn(entry).catch((e: unknown) => console.warn("patra: a thumbnail was not drawn", entry.day, e));
    // Drawing keys on the day and the missing file; the entry changes when the image lands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.day, uri]);
  return (
    <View style={[styles.thumb, { width, height: Math.round((width * 16) / 9), borderColor: k.ink, backgroundColor: k.paper3 }]}>
      {uri ? <Image testID={`thumb-${entry.day}`} source={{ uri: shown(uri, entry.day) ?? uri }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityIgnoresInvertColors /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: { borderWidth: 1.5, overflow: "hidden" },
});
