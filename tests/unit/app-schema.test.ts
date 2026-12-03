import { describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { freshDb } from "./helpers/db";
import { devices, events, EVENT_NAMES } from "@/db/app-schema";
import { users } from "@/db/schema";

const DEVICE = "0b6f3c1e-8a52-4d57-9a5e-3c1d7a9e2f10";

const device = {
  id: DEVICE,
  platform: "ios",
  model: "iPhone15,2",
  osVersion: "18.1",
  appVersion: "1.0.0",
  locale: "en-US",
  lang: "en",
  timeZone: "America/New_York",
  consent: "not-required",
};

describe("the app schema", () => {
  it("stores a device and its events", async () => {
    const db = await freshDb();
    await db.insert(devices).values(device);
    await db.insert(events).values([
      { clientId: "c0000000-0000-4000-8000-000000000001", deviceId: DEVICE, name: EVENT_NAMES[0], at: new Date("2026-10-28T10:00:00Z") },
      { clientId: "c0000000-0000-4000-8000-000000000002", deviceId: DEVICE, name: EVENT_NAMES[3], at: new Date("2026-10-28T10:05:00Z"), props: { river: "ganga" } },
    ]);
    const rows = await db.select().from(events);
    expect(rows).toHaveLength(2);
    expect(rows[1].props).toEqual({ river: "ganga" });
    expect(rows[0].receivedAt).toBeInstanceOf(Date);
    const [d] = await db.select().from(devices);
    expect(d.platform).toBe("ios");
  });

  it("refuses an event for a device it has not seen", async () => {
    const db = await freshDb();
    await expect(
      db.insert(events).values({
        clientId: "c0000000-0000-4000-8000-000000000003",
        deviceId: "7d1f4f0a-1111-4222-8333-444455556666",
        name: "first_open",
        at: new Date(),
      }),
    ).rejects.toThrow();
  });

  it("stores a device without a model", async () => {
    const db = await freshDb();
    await db.insert(devices).values({ ...device, model: null });
    expect((await db.select().from(devices))[0].model).toBeNull();
  });

  it("refuses a second event with the same client id", async () => {
    const db = await freshDb();
    await db.insert(devices).values(device);
    const e = { clientId: "c0000000-0000-4000-8000-000000000009", deviceId: DEVICE, name: "first_open", at: new Date() };
    await db.insert(events).values(e);
    await expect(db.insert(events).values(e)).rejects.toThrow();
  });

  it("indexes the lookups the routes make: events by device, devices by account", async () => {
    const db = await freshDb();
    const res = await db.execute<{ indexdef: string }>(sql`select indexdef from pg_indexes where schemaname = 'app'`);
    const defs = res.rows.map((r) => r.indexdef);
    expect(defs.some((d) => /ON app\.events .*\(device_id\)/.test(d))).toBe(true);
    expect(defs.some((d) => /ON app\.devices .*\(account_id\)/.test(d))).toBe(true);
  });

  it("keeps no email on the account: Clerk holds it", async () => {
    const db = await freshDb();
    const res = await db.execute<{ column_name: string }>(
      sql`select column_name from information_schema.columns where table_schema = 'app' and table_name = 'accounts'`,
    );
    expect(res.rows.map((r) => r.column_name).sort()).toEqual(["created_at", "id"]);
  });

  it("keeps the website's tables beside it", async () => {
    const db = await freshDb();
    await db.insert(users).values({ id: "user_x", email: "x@example.com" });
    expect(await db.select().from(users)).toHaveLength(1);
  });
});
