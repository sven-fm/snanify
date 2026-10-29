import { getLocales } from "expo-localization";
import { deviceLang } from "~/i18n/lang";
import { patraModel } from "~/patra/model";
import { presentUri, thumbName, type KeptName } from "~/store/kept";
import { usePatras, type PatraEntry } from "~/store/patras";
import { profileOf, useProfile } from "~/store/profile";
import { useSettings } from "~/store/settings";

/* Draw a day's Patra and keep its image on the entry. One draw per day at a
   time: the mark starts it in the background, and Share now joins it rather
   than drawing the same file twice. The renderer is required here, not
   imported above, so Skia loads only when a sheet is drawn (the web build has
   no CanvasKit until asked).

   An entry's image is a kept name (src/store/kept.ts). A file that has gone
   (a phone restored from its own backup, a cleared folder) is drawn again
   from the entry wherever the sheet is wanted. */

const inFlight = new Map<string, Promise<KeptName>>();

/** The kept name of the entry's sheet, drawn now. Rejects when the draw fails. */
export function drawEntryImage(entry: PatraEntry): Promise<KeptName> {
  const running = inFlight.get(entry.day);
  if (running) return running;
  const draw = Promise.resolve()
    .then(() => {
      const lang = useSettings.getState().lang ?? deviceLang(getLocales());
      const model = patraModel({ entry, profile: profileOf(useProfile.getState()), lang, now: new Date() });
      const { renderPatra } = require("~/patra/render") as typeof import("~/patra/render");
      return renderPatra(model, entry.day);
    })
    .then((name) => {
      usePatras.getState().setImage(entry.day, name);
      return name;
    })
    .finally(() => inFlight.delete(entry.day));
  inFlight.set(entry.day, draw);
  return draw;
}

/** The uri of the entry's sheet when its file is on the phone, else null. */
export function sheetUri(entry: PatraEntry): string | null {
  return presentUri(entry.imageUri);
}

/** The uri of the entry's thumbnail when its file is on the phone, else null. */
export function thumbUri(entry: PatraEntry): string | null {
  return entry.imageUri ? presentUri(thumbName(entry.day)) : null;
}

let turn: Promise<unknown> = Promise.resolve();

/** Draw after the draws already waiting, so a shelf of missing thumbnails never draws all at once. */
export function drawInTurn(entry: PatraEntry): Promise<KeptName> {
  const run = turn.then(() => drawEntryImage(entry));
  turn = run.catch(() => {});
  return run;
}
