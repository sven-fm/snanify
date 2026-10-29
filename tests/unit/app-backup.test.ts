import { beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";

/* The account's backup: one copy per account, replaced on every save, read
   back only with that account's own token. Blob is stubbed; the database is
   a real Postgres in process. */

const h = vi.hoisted(() => ({
  put: vi.fn(async (pathname: string) => ({ pathname, url: `https://blob.test/${pathname}` })),
  del: vi.fn(async () => {}),
}));

vi.mock("@vercel/blob", () => ({ put: h.put, del: h.del, list: vi.fn() }));

import { accounts, backups, devices } from "@/db/app-schema";
import { handleBackup, loadBackup, saveBackup, type BackupBody } from "@/lib/app-backup";
import { freshDb, type TestDb } from "./helpers/db";

const DEVICE = "6f1c2b9e-1111-4222-8333-444455556666";

const profile = {
  place: { lat: 43.65, lon: -79.38, label: "Toronto", source: "city", citySlug: "toronto" },
  water: "ganga-haridwar",
  prayerId: "peace",
  names: ["Asha", "Ravi"],
  photoUri: "file:///portrait.jpg",
  sankalp: "Peace for my home.",
};

const patra = (day: string, shared = false) => ({
  day,
  water: "ganga-haridwar",
  madeAt: `${day}T05:00:00.000Z`,
  timeZone: "America/Toronto",
  morningNo: 1,
  tithi: { en: "Shukla Saptami", hi: "शुक्ल सप्तमी" },
  occasion: null,
  reading: { kind: "normal" },
  imageUri: "file:///sheet.png",
  shared,
  sankalp: "Peace for my home.",
});

async function seedDevice(db: TestDb) {
  await db.insert(devices).values({
    id: DEVICE,
    platform: "ios",
    osVersion: "18.1",
    appVersion: "1.0.0",
    locale: "en-CA",
    lang: "en",
    timeZone: "America/Toronto",
    consent: "granted",
  });
}

beforeEach(() => {
  h.put.mockClear();
  h.del.mockClear();
});

describe("saveBackup and loadBackup", () => {
  it("round-trips the profile and two entries, and links the device to the account", async () => {
    const db = await freshDb();
    await seedDevice(db);
    await saveBackup(db, "user_a", DEVICE, { profile, patras: [patra("2026-10-27", true), patra("2026-10-28")] });
    const back = await loadBackup(db, "user_a");
    expect(back?.profile).toEqual(profile);
    expect(back?.patras.map((p) => p.day)).toEqual(["2026-10-27", "2026-10-28"]);
    expect(back?.photoUrl).toBeNull();
    expect((await db.select().from(accounts)).map((a) => a.id)).toEqual(["user_a"]);
    expect((await db.select().from(devices).where(eq(devices.id, DEVICE)))[0].accountId).toBe("user_a");
  });

  it("replaces the backup on a second save, keeping one row", async () => {
    const db = await freshDb();
    await saveBackup(db, "user_a", DEVICE, { profile, patras: [patra("2026-10-27")] });
    await saveBackup(db, "user_a", DEVICE, { profile: { ...profile, names: ["Asha"] }, patras: [patra("2026-10-27"), patra("2026-10-28")] });
    expect(await db.select().from(backups)).toHaveLength(1);
    const back = await loadBackup(db, "user_a");
    expect(back?.profile.names).toEqual(["Asha"]);
    expect(back?.patras).toHaveLength(2);
  });

  it("stores the photograph under the account's folder, keeps it when none is sent, and replaces it", async () => {
    const db = await freshDb();
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]).toString("base64");
    await saveBackup(db, "user_a", DEVICE, { profile, patras: [], photo: jpeg });
    expect(h.put).toHaveBeenCalledWith("app/user_a/portrait.jpg", expect.any(Buffer), expect.objectContaining({ access: "public", addRandomSuffix: true }));
    const first = (await loadBackup(db, "user_a"))?.photoUrl;
    expect(first).toBe("https://blob.test/app/user_a/portrait.jpg");

    await saveBackup(db, "user_a", DEVICE, { profile, patras: [patra("2026-10-28")] });
    expect((await loadBackup(db, "user_a"))?.photoUrl).toBe(first);
    expect(h.del).not.toHaveBeenCalled();

    await saveBackup(db, "user_a", DEVICE, { profile: { ...profile, photoUri: null }, patras: [], photo: null });
    expect((await loadBackup(db, "user_a"))?.photoUrl).toBeNull();
    expect(h.del).toHaveBeenCalledWith(first);
  });

  it("keeps every day when two phones on one account save disjoint mornings, the incoming entry winning a shared day", async () => {
    const db = await freshDb();
    await saveBackup(db, "user_a", DEVICE, { profile, patras: [patra("2026-10-26"), patra("2026-10-27", false)] });
    await saveBackup(db, "user_a", DEVICE, { profile, patras: [patra("2026-10-27", true), patra("2026-10-28")] });
    const back = await loadBackup(db, "user_a");
    expect(back?.patras.map((p) => [p.day, p.shared])).toEqual([
      ["2026-10-26", false],
      ["2026-10-27", true],
      ["2026-10-28", false],
    ]);
  });

  it("links a device once, and never moves another account's device", async () => {
    const db = await freshDb();
    await seedDevice(db);
    await saveBackup(db, "user_a", DEVICE, { profile, patras: [] });
    await saveBackup(db, "user_b", DEVICE, { profile, patras: [] });
    expect((await db.select().from(devices).where(eq(devices.id, DEVICE)))[0].accountId).toBe("user_a");
    await saveBackup(db, "user_a", DEVICE, { profile, patras: [] });
    expect((await db.select().from(devices).where(eq(devices.id, DEVICE)))[0].accountId).toBe("user_a");
  });

  it("answers null for an account that never saved", async () => {
    const db = await freshDb();
    expect(await loadBackup(db, "user_none")).toBeNull();
  });
});

describe("the backup route", () => {
  const tokens: Record<string, string> = { "token-a": "user_a", "token-b": "user_b" };
  const verify = async (token: string) => tokens[token] ?? null;

  function req(method: "GET" | "PUT", token: string | null, body?: unknown): Request {
    return new Request("https://www.snanify.com/api/app/v1/backup", {
      method,
      headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), "content-type": "application/json" },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  }

  const body: BackupBody & { deviceId: string } = { deviceId: DEVICE, profile, patras: [patra("2026-10-28")] };

  it("saves with one token and loads with the same", async () => {
    const db = await freshDb();
    expect((await handleBackup(req("PUT", "token-a", body), { db, verify })).status).toBe(200);
    const res = await handleBackup(req("GET", "token-a"), { db, verify });
    expect(res.status).toBe(200);
    const json = (await res.json()) as { profile: { names: string[] }; patras: { day: string }[] };
    expect(json.profile.names).toEqual(["Asha", "Ravi"]);
    expect(json.patras.map((p) => p.day)).toEqual(["2026-10-28"]);
  });

  it("gives another account's token nothing of this one", async () => {
    const db = await freshDb();
    await handleBackup(req("PUT", "token-a", body), { db, verify });
    const res = await handleBackup(req("GET", "token-b"), { db, verify });
    expect(res.status).toBe(404);
  });

  it("refuses a missing or unknown token", async () => {
    const db = await freshDb();
    expect((await handleBackup(req("GET", null), { db, verify })).status).toBe(401);
    expect((await handleBackup(req("GET", "token-x"), { db, verify })).status).toBe(401);
  });

  it("refuses a body out of shape", async () => {
    const db = await freshDb();
    const tooMany = { ...profile, names: ["a", "b", "c", "d", "e", "f"] };
    expect((await handleBackup(req("PUT", "token-a", { ...body, profile: tooMany }), { db, verify })).status).toBe(400);
    expect((await handleBackup(req("PUT", "token-a", { ...body, deviceId: "nope" }), { db, verify })).status).toBe(400);
    expect((await handleBackup(req("PUT", "token-a", { ...body, patras: [{ day: "yesterday" }] }), { db, verify })).status).toBe(400);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).toString("base64");
    const refused = await handleBackup(req("PUT", "token-a", { ...body, photo: png }), { db, verify });
    expect(refused.status).toBe(400);
    expect(await refused.json()).toEqual({ error: "photo" });
    const big = Buffer.alloc(1024 * 1024 + 1).toString("base64");
    expect((await handleBackup(req("PUT", "token-a", { ...body, photo: big }), { db, verify })).status).toBe(400);
  });
});
