import { SHARE, appLink, getGhat, shareLine, type Lang, type PatraEntry } from "@/shared/app";
import { SHEET_COPY } from "@/content/web/sheet";
import { STORES_LIVE } from "@/lib/stores-live";

/* ---------------------------------------------------------------------------
   Share now, in the browser: the sheet as a file through Web Share Level 2,
   the line beside it, WhatsApp the target the person picks. A port of the
   app's apps/mobile/src/share/share.ts.

   THE FILE GOES WITH IT. A message carrying the image lands in the family
   thread as the sheet itself; a link lands as a line of text. So the press
   holds the file before the tap (ShareSheet loads it on mount) and calls
   `navigator.share` inside the gesture, which iOS requires.

   Where the browser takes no file (a desktop, an older phone, an insecure
   page), the outcome is "fallback" and the screen offers the WhatsApp link
   with the line and a Save image press, so every path ends with the person
   able to send the sheet.
   --------------------------------------------------------------------------- */

/** "shared": a share target opened with the sheet. "dismissed": the person closed the sheet. "fallback": the browser takes no file. */
export type ShareOutcome = "shared" | "dismissed" | "fallback";

/** Hand the sheet and the line to the system share sheet. Call it inside the tap. */
export async function shareSheet(
  input: { file: File; text: string; title: string },
  nav: Navigator | undefined = typeof navigator === "undefined" ? undefined : navigator,
): Promise<ShareOutcome> {
  if (!nav || typeof nav.canShare !== "function" || typeof nav.share !== "function") return "fallback";
  const data: ShareData = { files: [input.file], text: input.text, title: input.title };
  let can = false;
  try {
    can = nav.canShare({ files: [input.file] });
  } catch {
    can = false;
  }
  if (!can) return "fallback";
  try {
    await nav.share(data);
    return "shared";
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return "dismissed";
    // Refused (no gesture left, a policy) or broken: the link and the saved image remain.
    return "fallback";
  }
}

/** WhatsApp's own link with the line filled in; it opens the app or WhatsApp Web. */
export function whatsappHref(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** Save the sheet to the device as a file download. */
export function saveImage(blob: Blob, filename: string): void {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Long enough for the download to take the bytes.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** The sheet's file name: "sankalp-patra-2026-12-14.png". */
export function sheetFileName(day: string): string {
  return `sankalp-patra-${day}.png`;
}

/**
 * The line that travels with the day's sheet: the river, the day's occasion
 * or its tithi, the morning from the second on, and the app's link with the
 * web's ref. The app's own words (SHARE), except the invitation: until the
 * stores are live (src/lib/stores-live.ts) it names Snanify, not the app.
 * Never the sankalp.
 */
export function todayText(entry: PatraEntry, lang: Lang, storesLive: boolean = STORES_LIVE): string {
  const ghat = getGhat(entry.water);
  const river = ghat ? ghat.river[lang] : entry.water;
  const day = entry.occasion?.[lang] ?? entry.tithi?.[lang] ?? null;
  const line = shareLine(river, lang, "web", { day, morning: entry.morningNo });
  if (storesLive) return line;
  const link = appLink(lang, "web");
  return line.replace(SHARE[lang].invite.replace("{link}", link), SHEET_COPY[lang].invite.replace("{link}", link));
}
