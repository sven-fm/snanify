import { getLocales } from "expo-localization";
import { deviceLang } from "~/i18n/lang";
import { patraModel } from "~/patra/model";
import { usePatras, type PatraEntry } from "~/store/patras";
import { profileOf, useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";

/* Draw a day's Patra and keep its image on the entry. One draw per day at a
   time: the mark starts it in the background, and Share now joins it rather
   than drawing the same file twice. The renderer is required here, not
   imported above, so Skia loads only when a sheet is drawn (the web build has
   no CanvasKit until asked). */

const inFlight = new Map<string, Promise<string>>();

/** The uri of the entry's sheet, drawn now if it is not kept yet. Rejects when the draw fails. */
export function drawEntryImage(entry: PatraEntry): Promise<string> {
  const running = inFlight.get(entry.day);
  if (running) return running;
  const draw = Promise.resolve()
    .then(() => {
      const lang = useSettings.getState().lang ?? deviceLang(getLocales());
      const model = patraModel({ entry, profile: profileOf(useProfile.getState()), lang, now: new Date() });
      const { renderPatra } = require("~/patra/render") as typeof import("~/patra/render");
      return renderPatra(model, entry.day);
    })
    .then((uri) => {
      usePatras.getState().setImage(entry.day, uri);
      return uri;
    })
    .finally(() => inFlight.delete(entry.day));
  inFlight.set(entry.day, draw);
  return draw;
}
