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
    await ingest(db, input({}, [{ name: "first_open", at: "2026-10-28T10:00:00Z" }]), meta);
    const first = (await db.select().from(devices))[0];
    await new Promise((r) => setTimeout(r, 20));
    await ingest(
      db,
      input({}, [
        { name: "snan_started", at: "2026-10-28T10:05:00Z", props: { river: "ganga-haridwar" } },
        { name: "snan_done", at: "2026-10-28T10:08:00Z" },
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
    expect(row.model).toBe("");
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
      { name: "first_open", at: "2026-10-28T10:00:00Z" },
      { name: "nope" as never, at: "2026-10-28T10:00:00Z" },
    ]);
    await expect(ingest(db, bad, meta)).rejects.toBeInstanceOf(InvalidEvent);
    expect(await db.select().from(devices)).toHaveLength(0);
  });
});
