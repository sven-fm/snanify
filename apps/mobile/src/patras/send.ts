import { getGhat } from "@/shared/app";
import type { Lang } from "@/shared/app";
import { shareToday } from "~/share/share";
import { useDevice } from "~/store/device";
import type { PatraEntry } from "~/store/patras";

/** Send a kept sheet: the same share as the mark's, drawing the image first when it is not kept yet. */
export function sendEntry(entry: PatraEntry, lang: Lang): void {
  const river = getGhat(entry.water)?.river[lang] ?? "";
  shareToday(entry, river, lang, useDevice.getState().id).catch((e: unknown) => console.warn("share: the sheet did not open", e));
}
