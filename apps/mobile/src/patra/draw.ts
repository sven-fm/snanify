import { getLocales } from "expo-localization";
import { deviceLang } from "~/i18n/lang";
import { patraModel } from "~/patra/model";
import { localDay } from "~/store/day";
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

/* A sheet drawn again keeps its file name, and the phone's image cache keys on
   the name: without a new address the screen goes on showing the old picture
   until the app restarts. Each draw in this session stamps its day, and the
   screen asks for the file under that stamp. */
const drawnAt = new Map<string, number>();

/** The uri to show a day's file with: the same file, under an address that changes when it is drawn again. Share the plain uri, not this one. */
export function shown(uri: string | null, day: string): string | null {
  const at = drawnAt.get(day);
  return uri && at ? `${uri}?v=${at}` : uri;
}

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
      drawnAt.set(entry.day, Date.now());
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

/**
 * The sheet changed (a new photograph, a name, the prayer): today's Patra, when
 * there is one, is drawn again so it carries the sheet as it now stands. One
 * Patra a day, so without this a second sitting kept the morning's picture.
 * Earlier days stay as they were made.
 */
export function redrawToday(): void {
  const entries = usePatras.getState().entries;
  const last = entries[entries.length - 1];
  if (!last || last.day !== localDay(new Date(), last.timeZone)) return;
  const waiting = inFlight.get(last.day) ?? Promise.resolve();
  waiting
    .catch(() => {})
    .then(() => drawEntryImage(last))
    .catch((e: unknown) => console.warn("patra: today's sheet was not drawn again", e));
}

let turn: Promise<unknown> = Promise.resolve();

/** Draw after the draws already waiting, so a shelf of missing thumbnails never draws all at once. */
export function drawInTurn(entry: PatraEntry): Promise<KeptName> {
  const run = turn.then(() => drawEntryImage(entry));
  turn = run.catch(() => {});
  return run;
}
