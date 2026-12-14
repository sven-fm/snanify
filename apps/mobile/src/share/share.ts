import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";
import type { ShareSingleOptions } from "react-native-share";
import { appLink, refFor, shareLine, type Lang } from "@/shared/app";
import { PANCHANG } from "~/copy/panchang";
import { fill } from "~/copy/reminders";
import type { PanchangCardModel } from "~/panchang/card/model";
import { drawEntryImage, sheetUri } from "~/patra/draw";
import { usePatras, type PatraEntry } from "~/store/patras";
import { track } from "~/track/track";

/* Share now: the Patra's image and one line with the link, WhatsApp the target.
   The share link host is www: iOS Universal Links do not follow redirects. */

/* The ref, the link and the line moved to src/lib/local/share-line.ts, one
   definition for the phone and the site. */
export { refFor, appLink, shareLine, type ShareDay } from "@/shared/app";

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

/** Android only: the iPhone goes through the system sheet. */
async function whatsAppInstalled(): Promise<boolean> {
  try {
    const Share = require("react-native-share").default as typeof import("react-native-share").default;
    return (await Share.isPackageInstalled("com.whatsapp")).isInstalled;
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

/* WhatsApp on the iPhone takes a picture or words from the share sheet, never
   both: given both it keeps one and drops the other, and react-native-share's
   own WhatsApp route sends the picture as "image.jpg" with no words at all.
   So on the iPhone the system sheet opens with the picture for every app and
   the line for every app but WhatsApp, and the line is put on the clipboard
   first, where one paste makes it the caption. Messages, Mail and the rest
   get both as they always did. */
const WHATSAPP_IOS = ["net.whatsapp.WhatsApp.ShareExtension", "net.whatsapp.WhatsAppSMB.ShareExtension"];

async function sendOnIphone(url: string | null, line: string): Promise<ShareResult> {
  const Share = require("react-native-share").default as typeof import("react-native-share").default;
  try {
    const Clipboard = require("expo-clipboard") as typeof import("expo-clipboard");
    await Clipboard.setStringAsync(line);
  } catch (e: unknown) {
    console.warn("share: the line was not copied", e);
  }
  if (!url) {
    const r = await Share.open({ message: line, failOnCancel: false });
    return r.success ? "opened" : "dismissed";
  }
  const words = { type: "text", content: line } as const;
  const picture = { type: "url", content: url } as const;
  const r = await Share.open({
    failOnCancel: false,
    activityItemSources: [
      { placeholderItem: picture, item: { default: picture }, dataTypeIdentifier: { default: "public.png" } },
      // null for WhatsApp: the item source hands it nothing, so the picture goes whole.
      { placeholderItem: words, item: { default: words, ...Object.fromEntries(WHATSAPP_IOS.map((id) => [id, null])) } },
    ],
  } as unknown as Parameters<typeof Share.open>[0]);
  return r.success ? "opened" : "dismissed";
}

/** An image file and a line: on the iPhone through the system sheet (see above); on Android to WhatsApp where it is installed, which takes both, else to the system sheet. The line alone when there is no file. */
async function sendImage(url: string | null, line: string): Promise<ShareResult> {
  if (Platform.OS === "ios") {
    try {
      return await sendOnIphone(url, line);
    } catch (error) {
      if (isCancel(error)) return "dismissed";
      throw error;
    }
  }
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
