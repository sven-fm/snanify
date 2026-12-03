import { and, eq, isNull, or } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { del, list, put } from "@vercel/blob";
import { accounts, backups, devices } from "@/db/app-schema";
import { LIMITS } from "@/lib/limits";
import { allow, clientKey } from "@/lib/limiter";

/* ---------------------------------------------------------------------------
   The phone app's backup: one copy of a person's setup and sheets per account.

   The app's Clerk application signs the token, never the website's. The
   account id comes from the verified token alone, so a token opens its own
   backup and nothing else.

   The sheets' images stay on the phone. The entries travel, and a new phone
   draws each sheet again from its entry. The photograph travels once, as a
   JPEG, to `app/<accountId>/portrait.jpg` with Blob's random suffix on, so
   its URL cannot be guessed from the account id (see src/lib/blob.ts).

   `db` and the verifier are injected so the route passes the real ones and
   tests pass PGlite and a stub.
   --------------------------------------------------------------------------- */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDb = PgDatabase<PgQueryResultHKT, any>;

/** The app's Profile, as JSON. Its shape is the app's; the server checks the limits. */
export type BackupProfile = Record<string, unknown> & { names?: string[]; sankalp?: string };
/** One of the app's PatraEntry rows, as JSON. */
export type BackupPatra = Record<string, unknown> & { day: string };

export type BackupBody = {
  profile: BackupProfile;
  patras: BackupPatra[];
  /** A base64 JPEG to store, null to remove the stored one, absent to keep it. */
  photo?: string | null;
};

export type Backup = { profile: BackupProfile; patras: BackupPatra[]; photoUrl: string | null };

/** The largest photograph a backup takes, decoded. */
export const MAX_PHOTO_BYTES = 1024 * 1024;
/** Ten years of mornings, with room. */
export const MAX_PATRAS = 4000;
const MAX_BODY_BYTES = 3 * 1024 * 1024;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

async function storePhoto(accountId: string, jpeg: Buffer): Promise<string> {
  const blob = await put(`app/${accountId}/portrait.jpg`, jpeg, {
    access: "public",
    contentType: "image/jpeg",
    addRandomSuffix: true,
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  });
  return blob.url;
}

async function removePhoto(url: string): Promise<void> {
  try {
    await del(url);
  } catch (error) {
    // A file already gone is the state wanted; the backup row is what matters.
    console.warn("app-backup: could not delete", url, error);
  }
}

/** The stored entries with the incoming ones laid over them by day, oldest day first. The app never deletes a Patra. */
export function mergeByDay(stored: BackupPatra[], incoming: BackupPatra[]): BackupPatra[] {
  const byDay = new Map<string, BackupPatra>();
  for (const e of stored) byDay.set(e.day, e);
  for (const e of incoming) byDay.set(e.day, e);
  return [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day));
}

/** Keep this account's backup: the account row, the device's link to it, the one backup row. */
export async function saveBackup(db: AnyDb, accountId: string, deviceId: string, body: BackupBody): Promise<void> {
  const before = await db.select({ photoUrl: backups.photoUrl }).from(backups).where(eq(backups.accountId, accountId));
  const oldPhoto = before[0]?.photoUrl ?? null;

  let photoUrl = oldPhoto;
  if (typeof body.photo === "string") photoUrl = await storePhoto(accountId, Buffer.from(body.photo, "base64"));
  else if (body.photo === null) photoUrl = null;

  await db.transaction(async (tx) => {
    await tx.insert(accounts).values({ id: accountId }).onConflictDoNothing();
    // The device row may not have reached the intake yet; then there is nothing to link.
    // A device already linked to another account stays with it.
    await tx
      .update(devices)
      .set({ accountId })
      .where(and(eq(devices.id, deviceId), or(isNull(devices.accountId), eq(devices.accountId, accountId))));
    // Two phones on one account each send their own list: the stored days stay, and an incoming day wins.
    const stored = await tx.select({ patras: backups.patras }).from(backups).where(eq(backups.accountId, accountId)).for("update");
    const patras = mergeByDay((stored[0]?.patras as BackupPatra[] | undefined) ?? [], body.patras);
    const row = { profile: body.profile, patras, photoUrl, updatedAt: new Date() };
    await tx
      .insert(backups)
      .values({ accountId, ...row })
      .onConflictDoUpdate({ target: backups.accountId, set: row });
  });

  if (oldPhoto && oldPhoto !== photoUrl) await removePhoto(oldPhoto);
}

/** This account's backup, or null when it never saved one. */
export async function loadBackup(db: AnyDb, accountId: string): Promise<Backup | null> {
  const rows = await db.select().from(backups).where(eq(backups.accountId, accountId));
  const row = rows[0];
  if (!row) return null;
  return { profile: row.profile as BackupProfile, patras: row.patras as BackupPatra[], photoUrl: row.photoUrl };
}

/** Every file stored under this account's folder, whatever row points at it. */
async function photosOf(accountId: string): Promise<string[]> {
  const prefix = `app/${accountId}/`;
  const urls: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    // The trailing slash keeps "user_ab"'s folder out of "user_a"'s.
    urls.push(...page.blobs.filter((b) => b.pathname.startsWith(prefix)).map((b) => b.url));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return urls;
}

/**
 * Delete this account: its backup and its row go, and its devices stay,
 * unlinked, with their events. Then every photograph under its folder goes
 * from Blob. A Blob failure throws, so the app keeps the Clerk user and
 * presses again: the rows are gone by then, and the listing still finds
 * every file left. The Clerk user itself is deleted from the app, after this.
 */
export async function deleteAccount(db: AnyDb, accountId: string): Promise<void> {
  const before = await db.select({ photoUrl: backups.photoUrl }).from(backups).where(eq(backups.accountId, accountId));
  await db.transaction(async (tx) => {
    await tx.delete(backups).where(eq(backups.accountId, accountId));
    await tx.update(devices).set({ accountId: null }).where(eq(devices.accountId, accountId));
    await tx.delete(accounts).where(eq(accounts.id, accountId));
  });

  const urls = new Set<string>(await photosOf(accountId));
  if (before[0]?.photoUrl) urls.add(before[0].photoUrl);
  for (const url of urls) await del(url);
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** The body checked against the app's limits, or the reason it is refused. */
export function parseBackup(json: unknown): (BackupBody & { deviceId: string }) | string {
  if (!isObject(json) || !isObject(json.profile) || !Array.isArray(json.patras)) return "shape";
  if (typeof json.deviceId !== "string" || !UUID.test(json.deviceId)) return "device id";
  const p = json.profile;
  if (p.names !== undefined) {
    if (!Array.isArray(p.names) || p.names.length > LIMITS.maxNames) return "names";
    if (p.names.some((n) => typeof n !== "string" || n.length > LIMITS.nameChars)) return "names";
  }
  if (p.sankalp !== undefined && (typeof p.sankalp !== "string" || p.sankalp.length > LIMITS.sankalpChars)) return "sankalp";
  if (json.patras.length > MAX_PATRAS) return "too many patras";
  for (const e of json.patras) {
    if (!isObject(e) || typeof e.day !== "string" || !DAY.test(e.day)) return "patra day";
    if (e.sankalp !== undefined && (typeof e.sankalp !== "string" || e.sankalp.length > LIMITS.sankalpChars)) return "patra sankalp";
  }
  if (json.photo !== undefined && json.photo !== null) {
    if (typeof json.photo !== "string" || !BASE64.test(json.photo)) return "photo";
    if (Buffer.byteLength(json.photo, "base64") > MAX_PHOTO_BYTES) return "photo too large";
    // Stored public as image/jpeg, so it must be one: a JPEG opens FF D8 FF.
    const head = Buffer.from(json.photo.slice(0, 8), "base64");
    if (head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) return "photo";
  }
  return json as BackupBody & { deviceId: string };
}

export type BackupDeps = {
  db: AnyDb;
  /** The account id a bearer token belongs to, or null when the token does not verify. */
  verify: (token: string) => Promise<string | null>;
};

/** GET loads this account's backup; PUT replaces it; DELETE removes the account and its backup. */
export async function handleBackup(request: Request, { db, verify }: BackupDeps): Promise<Response> {
  if (!allow(`backup:${clientKey(request)}`, 30, 60_000)) {
    return Response.json({ error: "slow down" }, { status: 429 });
  }
  const auth = request.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const accountId = token ? await verify(token).catch(() => null) : null;
  if (!accountId) return Response.json({ error: "sign in" }, { status: 401 });

  if (request.method === "GET") {
    const backup = await loadBackup(db, accountId);
    return backup ? Response.json(backup) : Response.json({ error: "no backup" }, { status: 404 });
  }

  if (request.method === "DELETE") {
    try {
      await deleteAccount(db, accountId);
    } catch (error) {
      // The app keeps the Clerk user and offers the press again.
      console.warn("app-backup: delete stopped", accountId, error);
      return Response.json({ error: "try again" }, { status: 500 });
    }
    return new Response(null, { status: 204 });
  }

  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return Response.json({ error: "body too large" }, { status: 400 });
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return Response.json({ error: "json" }, { status: 400 });
  }
  const body = parseBackup(json);
  if (typeof body === "string") return Response.json({ error: body }, { status: 400 });
  const { deviceId, ...rest } = body;
  await saveBackup(db, accountId, deviceId, rest);
  return Response.json({ ok: true });
}
