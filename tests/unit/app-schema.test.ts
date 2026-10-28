import { describe, expect, it } from "vitest";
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
      { deviceId: DEVICE, name: EVENT_NAMES[0], at: new Date("2026-10-28T10:00:00Z") },
      { deviceId: DEVICE, name: EVENT_NAMES[3], at: new Date("2026-10-28T10:05:00Z"), props: { river: "ganga" } },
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
        deviceId: "7d1f4f0a-1111-4222-8333-444455556666",
        name: "first_open",
        at: new Date(),
      }),
    ).rejects.toThrow();
  });

  it("keeps the website's tables beside it", async () => {
    const db = await freshDb();
    await db.insert(users).values({ id: "user_x", email: "x@example.com" });
    expect(await db.select().from(users)).toHaveLength(1);
  });
});
