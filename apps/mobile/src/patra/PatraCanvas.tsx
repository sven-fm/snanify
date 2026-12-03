import { Canvas, createPicture, Group, Picture, useFonts, useImage } from "@shopify/react-native-skia";
import { useMemo } from "react";
import { View } from "react-native";
import type { PatraModel } from "~/patra/model";
import { PATRA_H, PATRA_W, SHEET } from "~/patra/layout";
import { drawPatra } from "~/patra/paint";
import { GHAT_PLATES, PATRA_FONTS } from "~/patra/sources";
import { keptUri } from "~/store/kept";

/* The Sankalp Patra on screen: the memento drawn at 1080 by 1920 into a
   picture and scaled to `width`, by the painter that writes the PNG, so the
   sheet on the screen is the sheet that gets sent. Paper until the fonts are
   in; the plate and the photograph join the picture as they load.

   On the web, Skia needs CanvasKit loaded first (LoadSkiaWeb or WithSkiaWeb
   around the screen that shows this). */

export function PatraCanvas({ model, width }: { model: PatraModel; width: number }) {
  const fonts = useFonts(PATRA_FONTS);
  const plate = useImage(GHAT_PLATES[model.ghatPlate]);
  const portrait = useImage(keptUri(model.photoUri));
  const scale = width / PATRA_W;

  const picture = useMemo(
    () =>
      fonts
        ? createPicture((canvas) => drawPatra(canvas, model, { fonts, plate, portrait }), {
            width: PATRA_W,
            height: PATRA_H,
          })
        : null,
    [fonts, plate, portrait, model],
  );

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={[model.header, ...model.names, model.state].join(", ")}
      style={{ width, height: PATRA_H * scale, backgroundColor: SHEET.paper }}
    >
      <Canvas style={{ width, height: PATRA_H * scale }}>
        {picture ? (
          <Group transform={[{ scale }]}>
            <Picture picture={picture} />
          </Group>
        ) : null}
      </Canvas>
    </View>
  );
}
