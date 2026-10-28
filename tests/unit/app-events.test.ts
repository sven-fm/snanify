import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { devices, events } from "@/db/app-schema";
import { ingest, InvalidEvent, type IngestInput, type RequestMeta } from "@/lib/app-events";
import { freshDb } from "./helpers/db";

const ID = "6f1c2b9e-1111-4222-8333-444455556666";
const meta: RequestMeta = { ip: "203.0.113.9", country: "CA", region: "ON", city: "Toronto" };

function input(over: Partial<IngestInput["device"]> = {}, evs: IngestInput["events"] = []): IngestInput {
  return {
    device: {
      id: ID,
      platform: "ios",
      model: "iPhone15,2",
      osVersion: "18.1",
      appVersion: "1.0.0",
      locale: "en-CA",
      lang: "en",
      timeZone: "America/Toronto",
      consent: "granted",
      ...over,
    },
    events: evs,
  };
}

describe("ingest", () => {
  it("keeps one device row across calls, with the later lastSeen, and every event", async () => {
    const db = await freshDb();
    await ingest(db, input({}, [{ id: "00000001-0000-4000-8000-000000000000", name: "first_open", at: "2026-10-28T10:00:00Z" }]), meta);
    const first = (await db.select().from(devices))[0];
    await new Promise((r) => setTimeout(r, 20));
    await ingest(
      db,
      input({}, [
        { id: "00000002-0000-4000-8000-000000000000", name: "snan_started", at: "2026-10-28T10:05:00Z", props: { river: "ganga-haridwar" } },
        { id: "00000003-0000-4000-8000-000000000000", name: "snan_done", at: "2026-10-28T10:08:00Z" },
      ]),
      meta,
    );
    const rows = await db.select().from(devices);
    expect(rows).toHaveLength(1);
    expect(rows[0].firstSeen.getTime()).toBe(first.firstSeen.getTime());
    expect(rows[0].lastSeen.getTime()).toBeGreaterThan(first.lastSeen.getTime());
    const evs = await db.select().from(events).where(eq(events.deviceId, ID));
    expect(evs).toHaveLength(3);
    expect(evs.find((e) => e.name === "snan_started")?.props).toEqual({ river: "ganga-haridwar" });
  });

  it("stores ip, city, region and model as empty on denied consent, and keeps the country", async () => {
    const db = await freshDb();
    await ingest(db, input({ consent: "denied" }), meta);
    const row = (await db.select().from(devices))[0];
    expect(row.ip).toBeNull();
    expect(row.city).toBeNull();
    expect(row.region).toBeNull();
    expect(row.model).toBeNull();
    expect(row.country).toBe("CA");
  });

  it("stores the place when consent is granted", async () => {
    const db = await freshDb();
    await ingest(db, input(), meta);
    const row = (await db.select().from(devices))[0];
    expect(row).toMatchObject({ ip: "203.0.113.9", city: "Toronto", region: "ON", model: "iPhone15,2" });
  });

  it("asks for consent in the EU and not in the US", async () => {
    const db = await freshDb();
    expect(await ingest(db, input(), { ...meta, country: "DE" })).toEqual({ consentRequired: true });
    expect(await ingest(db, input(), { ...meta, country: "US" })).toEqual({ consentRequired: false });
  });

  it("throws InvalidEvent for an unknown name and writes nothing", async () => {
    const db = await freshDb();
    const bad = input({}, [
      { id: "00000004-0000-4000-8000-000000000000", name: "first_open", at: "2026-10-28T10:00:00Z" },
      { id: "00000099-0000-4000-8000-000000000000", name: "nope" as never, at: "2026-10-28T10:00:00Z" },
    ]);
    await expect(ingest(db, bad, meta)).rejects.toBeInstanceOf(InvalidEvent);
    expect(await db.select().from(devices)).toHaveLength(0);
  });

  it("keeps a known country when a later call carries no geo", async () => {
    const db = await freshDb();
    await ingest(db, input(), meta);
    await ingest(db, input(), { ip: null, country: null, region: null, city: null });
    const row = (await db.select().from(devices))[0];
    expect(row).toMatchObject({ country: "CA", region: "ON", city: "Toronto", ip: "203.0.113.9" });
  });

  it("clears ip, city and region when consent turns to denied", async () => {
    const db = await freshDb();
    await ingest(db, input(), meta);
    await ingest(db, input({ consent: "denied" }), meta);
    const row = (await db.select().from(devices))[0];
    expect(row).toMatchObject({ ip: null, city: null, region: null, model: null, country: "CA" });
  });

  it("stores a retried batch once", async () => {
    const db = await freshDb();
    const batch = input({}, [
      { id: "aaaaaaaa-0000-4000-8000-000000000001", name: "first_open", at: "2026-10-28T10:00:00Z" },
      { id: "aaaaaaaa-0000-4000-8000-000000000002", name: "snan_done", at: "2026-10-28T10:08:00Z" },
    ]);
    await ingest(db, batch, meta);
    await ingest(db, batch, meta);
    expect(await db.select().from(events)).toHaveLength(2);
  });

  it("writes no device when an event insert fails", async () => {
    const db = await freshDb();
    const batch = input({}, [
      { id: "not-a-uuid", name: "first_open", at: "2026-10-28T10:00:00Z" },
    ]);
    await expect(ingest(db, batch, meta)).rejects.toThrow();
    expect(await db.select().from(devices)).toHaveLength(0);
  });
});
