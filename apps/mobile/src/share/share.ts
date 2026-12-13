import { Directory, File, Paths } from "expo-file-system";
import { Linking, Platform } from "react-native";
import type { ShareSingleOptions } from "react-native-share";
import { nthMorning, ordinal, type Lang } from "@/shared/app";
import { PANCHANG } from "~/copy/panchang";
import { fill } from "~/copy/reminders";
import { SHARE } from "~/copy/share";
import type { PanchangCardModel } from "~/panchang/card/model";
import { drawEntryImage, sheetUri } from "~/patra/draw";
import { usePatras, type PatraEntry } from "~/store/patras";
import { track } from "~/track/track";

/* Share now: the Patra's image and one line with the link, WhatsApp first.
   The share link host is www: iOS Universal Links do not follow redirects. */

const HOST = "https://www.snanify.com";

/**
 * The link's `r`: the first eight hex characters of the sharer's own device
 * id, so a click and an install can be counted back to the phone that sent it.
 */
export function refFor(deviceId: string): string {
  return deviceId.replace(/[^0-9a-f]/gi, "").slice(0, 8).toLowerCase();
}

/** The app's smart link in the edition, carrying the sharer's ref. */
export function appLink(lang: Lang, ref: string): string {
  return `${HOST}${lang === "hi" ? "/hi" : ""}/a?r=${ref}`;
}

/** What the entry adds to the line: its tithi or occasion, and which morning it is. */
export type ShareDay = { day?: string | null; morning?: number };

/**
 * "I sat with the Ganga from home this morning, on Ekadashi, and made my
 * sankalp. My 7th morning. Sit with your own river tomorrow. The app is free:
 * https://..." The count joins from the second morning, as the seal does.
 */
export function shareLine(river: string, lang: Lang, ref: string, of: ShareDay = {}): string {
  const c = SHARE[lang];
  const first = (of.day ? c.lineDay.replace("{day}", of.day) : c.line).replace("{river}", river);
  const count = of.morning && of.morning > 1 ? [c.morning.replace("{nth}", lang === "hi" ? nthMorning(of.morning, "hi") : ordinal(of.morning, "en"))] : [];
  return [first, ...count, c.invite.replace("{link}", appLink(lang, ref))].join(" ");
}

/**
 * "opened": the share target opened with the sheet (WhatsApp, or a pick from
 * the system sheet). Neither platform says whether a message was then sent.
 * "dismissed": the person closed the sheet first.
 */
export type ShareResult = "opened" | "dismissed";

/** The user closed the sheet. Both platforms say so in a message, not a code. */
function isCancel(error: unknown): boolean {
  const text = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return /cancel|did not share|dismiss/i.test(text);
}

async function whatsAppInstalled(): Promise<boolean> {
  try {
    if (Platform.OS === "android") {
      const Share = require("react-native-share").default as typeof import("react-native-share").default;
      return (await Share.isPackageInstalled("com.whatsapp")).isInstalled;
    }
    return await Linking.canOpenURL("whatsapp://send");
  } catch {
    return false;
  }
}

/** The web build has the Web Share API where the browser offers it, and otherwise nothing to open. */
async function shareOnWeb(line: string): Promise<ShareResult> {
  const nav = typeof navigator !== "undefined" ? navigator : undefined;
  if (!nav || typeof nav.share !== "function") return "dismissed";
  try {
    await nav.share({ text: line });
    return "opened";
  } catch {
    return "dismissed";
  }
}

/**
 * Hand the sheet and the line to WhatsApp where it is installed, else to the
 * system share sheet. With no image the line goes alone, so the press is never
 * dead. A closed sheet is "dismissed"; a target that opened is "opened", and
 * the entry is then marked shared.
 */
export async function sharePatra(entry: PatraEntry, line: string): Promise<ShareResult> {
  const props = { water: entry.water, morning: entry.morningNo };
  track("share_pressed", props);
  const result = await openShare(entry, line);
  if (result === "opened") track("share_opened", props);
  return result;
}

async function openShare(entry: PatraEntry, line: string): Promise<ShareResult> {
  if (Platform.OS === "web") return shareOnWeb(line);
  const result = await sendImage(sheetUri(entry), line);
  // "Shared" on the shelf means a share target opened with this sheet.
  if (result === "opened") usePatras.getState().markShared(entry.day);
  return result;
}

/**
 * Android only: the image as a file react-native-share can hand on. Its FileProvider
 * names the cache folder and Download, and the Patras keep in the documents folder,
 * so there the file found no URI and the sheet never opened. A copy in the cache
 * goes instead; iOS shares any file as it is. Any failure keeps the original.
 */
function shareable(url: string): string {
  if (Platform.OS !== "android" || url.startsWith(Paths.cache.uri)) return url;
  try {
    const from = new File(url);
    const folder = new Directory(Paths.cache, "share");
    folder.create({ intermediates: true, idempotent: true });
    const to = new File(folder, from.name);
    if (to.exists) to.delete();
    from.copy(to);
    return to.uri;
  } catch (e: unknown) {
    console.warn("share: the image stays where it is", e);
    return url;
  }
}

/** An image file and a line to WhatsApp where it is installed, else to the system sheet; the line alone when there is no file. */
async function sendImage(url: string | null, line: string): Promise<ShareResult> {
  const Share = require("react-native-share").default as typeof import("react-native-share").default;
  const options = {
    message: line,
    ...(url ? { url: shareable(url), type: "image/png" } : {}),
    failOnCancel: false,
  };
  let result: ShareResult;
  try {
    if (await whatsAppInstalled()) {
      try {
        const r = await Share.shareSingle({ ...options, social: Share.Social.WHATSAPP } as ShareSingleOptions);
        result = r.success ? "opened" : "dismissed";
      } catch (error) {
        if (isCancel(error)) result = "dismissed";
        else throw error;
      }
    } else {
      const r = await Share.open(options);
      result = r.success ? "opened" : "dismissed";
    }
  } catch (error) {
    if (isCancel(error)) return "dismissed";
    // WhatsApp refused or failed to open: the system sheet is the way through.
    try {
      const r = await Share.open(options);
      result = r.success ? "opened" : "dismissed";
    } catch (again) {
      if (isCancel(again)) return "dismissed";
      throw again;
    }
  }
  return result;
}

/**
 * The mark's Share now. Draws the sheet first if the background draw has not
 * finished, or its file has gone; if drawing fails the line goes alone.
 */
export async function shareToday(entry: PatraEntry, river: string, lang: Lang, deviceId: string): Promise<ShareResult> {
  let current = usePatras.getState().entries.find((e) => e.day === entry.day) ?? entry;
  if (!sheetUri(current)) {
    try {
      await drawEntryImage(current);
      current = usePatras.getState().entries.find((e) => e.day === entry.day) ?? current;
    } catch (error) {
      console.warn("patra: the sheet was not drawn, sharing the line alone", error);
    }
  }
  const day = current.occasion?.[lang] ?? current.tithi?.[lang] ?? null;
  return sharePatra(current, shareLine(river, lang, refFor(deviceId), { day, morning: current.morningNo }));
}

/**
 * The line that travels with the day's panchang: "Today's panchang for
 * Toronto: Shukla Ekadashi. See your own city's panchang each morning: https://..."
 * The day's occasion follows the tithi when there is one.
 */
export function panchangLine(model: PanchangCardModel, ref: string): string {
  const c = PANCHANG[model.lang];
  const tithi = model.occasion ? `${model.tithi}, ${model.occasion}` : model.tithi;
  const values = { what: model.what, tithi, link: appLink(model.lang, ref), city: model.city ?? "" };
  return fill(model.city ? c.shareLine : c.shareLineHere, values);
}

/**
 * The Panchang screen's share: the day's card drawn to a file, then the
 * image and its line to WhatsApp or the system sheet, as the Patra goes. If
 * the image cannot be drawn the line goes alone, so the press is never dead.
 * It records nothing: the smart link's ref counts what it brings.
 */
export async function sharePanchang(model: PanchangCardModel, deviceId: string): Promise<ShareResult> {
  const line = panchangLine(model, refFor(deviceId));
  if (Platform.OS === "web") return shareOnWeb(line);
  let url: string | null = null;
  try {
    const { renderCardFile } = require("~/panchang/card/render") as typeof import("~/panchang/card/render");
    url = await renderCardFile(model);
  } catch (error) {
    console.warn("panchang: the card was not drawn, sharing the line alone", error);
  }
  return sendImage(url, line);
}
