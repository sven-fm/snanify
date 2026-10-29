import { File } from "expo-file-system";
import { Platform } from "react-native";
import type { BackupBody } from "@/lib/app-backup";
import { drawEntryImage } from "~/patra/draw";
import { backupPlace } from "~/place/nearest";
import { forgetPortrait } from "~/photo/portrait";
import { useAccount } from "~/store/account";
import { useDevice } from "~/store/device";
import { keptFile, portraitName, type KeptName } from "~/store/kept";
import { usePatras, type PatraEntry } from "~/store/patras";
import { profileOf, useProfile, type Profile } from "~/store/profile";
import { ORIGIN } from "~/track/track";

/* The account's backup, from the phone's side. backupNow() sends the profile
   (a GPS place at one decimal), every entry and, when it changed, the
   photograph. deleteBackup() removes the account's copy from the server.
   restore() brings a backup onto this phone and draws each arriving sheet
   again from its entry: images stay on the phone that drew them.

   The token comes from Clerk through setTokenSource, which the account's
   provider calls on sign-in and sign-out (src/account/auth.tsx). */

export const BACKUP_URL = `${ORIGIN}/api/app/v1/backup`;

const TIMEOUT_MS = 20_000;
/** The server takes a photograph of 1 MB at most; base64 is four characters for three bytes. */
const MAX_PHOTO_BASE64 = Math.floor((1024 * 1024 * 4) / 3);

type TokenSource = () => Promise<string | null>;
let tokenSource: TokenSource | null = null;

/** Where a signed-in phone gets its bearer token, or null once it signs out. */
export function setTokenSource(source: TokenSource | null): void {
  tokenSource = source;
}

type Remote = { profile: Profile; patras: PatraEntry[]; photoUrl: string | null };

async function call(method: "GET" | "PUT" | "DELETE", token: string, body?: string): Promise<Response | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    return await fetch(BACKUP_URL, {
      method,
      headers: { authorization: `Bearer ${token}`, ...(body ? { "content-type": "application/json" } : {}) },
      ...(body ? { body } : {}),
      signal: ctl.signal,
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function token(): Promise<string | null> {
  if (!tokenSource) return null;
  try {
    return await tokenSource();
  } catch {
    return null;
  }
}

/**
 * The phone's entries with the backup's added by day. A day both hold keeps
 * the phone's entry, its shared flag and its image. An arriving entry's image
 * path belonged to the other phone, so it arrives without one. The mornings
 * are then counted again in day order, so the earliest is the 1st.
 */
export function mergeEntries(phone: PatraEntry[], remote: PatraEntry[]): PatraEntry[] {
  const byDay = new Map<string, PatraEntry>();
  for (const e of remote) byDay.set(e.day, { ...e, imageUri: null });
  for (const e of phone) byDay.set(e.day, e);
  return [...byDay.values()]
    .sort((a, b) => a.day.localeCompare(b.day))
    .map((e, i) => (e.morningNo === i + 1 ? e : { ...e, morningNo: i + 1 }));
}

/** The backup's photograph, kept in this phone's documents. Its kept name, or null when it cannot be fetched. */
async function fetchPhoto(url: string): Promise<KeptName | null> {
  if (Platform.OS === "web") return url;
  try {
    const name = portraitName();
    await File.downloadFileAsync(url, keptFile(name));
    return name;
  } catch {
    return null;
  }
}

/** Draw the arriving sheets one after another, so a restore of sixty mornings never draws sixty at once. */
async function drawAll(entries: PatraEntry[]): Promise<void> {
  for (const e of entries) {
    await drawEntryImage(e).catch((error: unknown) => console.warn("account: a restored sheet was not drawn", e.day, error));
  }
}

/** The backup's place is this phone's GPS place at one decimal: the phone keeps its own two. */
function samePlace(mine: Profile["place"], theirs: Profile["place"]): boolean {
  if (!mine || !theirs || mine.source !== "gps" || theirs.source !== "gps") return false;
  const sent = backupPlace(mine);
  return sent !== null && sent.lat === theirs.lat && sent.lon === theirs.lon;
}

export type RestoreOutcome = "restored" | "none" | "signed-out" | "retry";

/**
 * Bring this account's backup onto the phone. A phone with no entries takes
 * the backup's profile and photograph too; a phone with entries keeps its own
 * profile and gains the days it lacks.
 */
export async function restore(): Promise<RestoreOutcome> {
  const bearer = await token();
  if (!bearer) return "signed-out";
  const res = await call("GET", bearer);
  if (!res) return "retry";
  if (res.status === 404) {
    // A backup deleted a moment ago is no backup to build on yet.
    if (!useAccount.getState().deleting) useAccount.getState().markRestored();
    return "none";
  }
  if (!res.ok) return "retry";
  const remote = (await res.json()) as Remote;

  const phone = usePatras.getState().entries;
  const merged = mergeEntries(phone, remote.patras ?? []);
  // A sheet already drawn here is drawn again only when its morning number moved.
  const kept = new Map(phone.map((e) => [e.day, e.morningNo]));
  usePatras.setState({ entries: merged });

  if (phone.length === 0 && remote.profile) {
    const fetched = remote.photoUrl ? await fetchPhoto(remote.photoUrl) : null;
    const before = useProfile.getState().photoUri;
    const place = samePlace(useProfile.getState().place, remote.profile.place) ? useProfile.getState().place : remote.profile.place;
    // With no photograph to bring, the one this phone chose stays, and the next save sends it.
    useProfile.getState().update({ ...profileOf(remote.profile), place, photoUri: fetched ?? before });
    if (fetched && before !== fetched) forgetPortrait(before);
    // The photograph the backup holds, when it came down.
    useAccount.getState().setPhotoSent(fetched);
  }
  useAccount.getState().markRestored();

  await drawAll(merged.filter((e) => kept.get(e.day) !== e.morningNo));
  return "restored";
}

/** The photograph to send: base64 when it changed, null when it was removed, undefined to keep what the backup holds. */
async function photoField(photoUri: string | null): Promise<string | null | undefined> {
  const sent = useAccount.getState().photoSent;
  if (photoUri === sent) return undefined;
  if (!photoUri) return null;
  // On the web the portrait is a page-held blob; the backup keeps the one it has.
  if (Platform.OS === "web") return undefined;
  try {
    const data = await keptFile(photoUri).base64();
    return data.length <= MAX_PHOTO_BASE64 ? data : undefined;
  } catch {
    return undefined;
  }
}

export type BackupOutcome = "saved" | "signed-out" | "retry" | "deleting";

async function send(): Promise<BackupOutcome> {
  const bearer = await token();
  if (!bearer) return "signed-out";
  // Mid-delete, a save would bring back the rows just deleted.
  if (useAccount.getState().deleting) return "deleting";
  // A save before the backup is read would replace mornings this phone has never seen.
  if (!useAccount.getState().restored && (await restore()) === "retry") return "retry";
  const deviceId = useDevice.getState().id;
  if (!deviceId) return "retry";
  const profile = profileOf(useProfile.getState());
  const photo = await photoField(profile.photoUri);
  const body: BackupBody & { deviceId: string } = {
    deviceId,
    profile: { ...profile, place: backupPlace(profile.place) },
    patras: usePatras.getState().entries.map((e) => ({ ...e, imageUri: null })),
    ...(photo !== undefined ? { photo } : {}),
  };
  const res = await call("PUT", bearer, JSON.stringify(body));
  if (!res || !res.ok) return "retry";
  if (photo !== undefined) useAccount.getState().setPhotoSent(profile.photoUri);
  return "saved";
}

let chain: Promise<unknown> = Promise.resolve();

/** Save the profile and every entry to the account. One save runs at a time; a second waits for the first. */
export function backupNow(): Promise<BackupOutcome> {
  const run = chain.then(send);
  chain = run.catch(() => {});
  return run;
}

/**
 * Delete the account's backup on the server: the sheet, the photograph,
 * every entry and the account row. True once the server answers that it is
 * done. It waits for a save already running, so that save cannot land after it.
 */
export function deleteBackup(): Promise<boolean> {
  const run = chain.then(async () => {
    const bearer = await token();
    if (!bearer) return false;
    const res = await call("DELETE", bearer);
    return !!res && res.ok;
  });
  chain = run.catch(() => {});
  return run;
}

/** A signed-in open: the account's backup comes down once, then the phone's state is saved to it. */
export async function syncAccount(accountId: string): Promise<void> {
  useAccount.getState().signedInAs(accountId);
  // Signed in means the Clerk user is still there: a delete that stopped short keeps the account.
  if (useAccount.getState().deleting) useAccount.getState().keepAccount();
  await backupNow();
}
