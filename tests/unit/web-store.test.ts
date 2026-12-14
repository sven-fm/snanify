import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_PROFILE, STORE_KEYS } from "@/shared/app";

/* The browser's three stores over localStorage, and the memory fallback when
   the browser keeps nothing (Review Focus 2). Each case loads the stores
   fresh, so the lazy storage probe sees this case's stub. */

class StubStorage {
  map = new Map<string, string>();
  constructor(private failWrites = false) {}
  getItem(k: string) {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string) {
    if (this.failWrites) {
      const e = new Error("The quota has been exceeded.");
      e.name = "QuotaExceededError";
      throw e;
    }
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

async function freshStores(stub: StubStorage) {
  vi.stubGlobal("localStorage", stub);
  vi.resetModules();
  const stores = await import("@/lib/web/stores");
  const storage = await import("@/lib/web/storage");
  return { ...stores, ...storage };
}

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

describe("full storage", () => {
  it("keeps the profile in memory when setItem throws", async () => {
    const { updateProfile, profileStore, persistence } = await freshStores(new StubStorage(true));
    expect(() => updateProfile({ names: ["Asha"] })).not.toThrow();
    expect(profileStore.read().names).toEqual(["Asha"]);
    expect(persistence()).toBe("memory");
  });
});

describe("working storage", () => {
  it("writes the app's envelope under snanify.profile", async () => {
    const stub = new StubStorage();
    const { updateProfile, persistence } = await freshStores(stub);
    updateProfile({ names: ["  Asha "] });
    const raw = stub.getItem(STORE_KEYS.profile);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw!)).toEqual({ state: { ...EMPTY_PROFILE, names: ["Asha"] }, version: 2 });
    expect(raw!.startsWith('{"state":{')).toBe(true);
    expect(persistence()).toBe("local");
  });

  it("returns the same object until the raw value changes", async () => {
    const stub = new StubStorage();
    stub.setItem(STORE_KEYS.profile, JSON.stringify({ state: { ...EMPTY_PROFILE, names: ["Asha"] }, version: 2 }));
    const { profileStore } = await freshStores(stub);
    const a = profileStore.read();
    expect(profileStore.read()).toBe(a);
    stub.setItem(STORE_KEYS.profile, JSON.stringify({ state: { ...EMPTY_PROFILE, names: ["Ravi"] }, version: 2 }));
    expect(profileStore.read()).not.toBe(a);
    expect(profileStore.read().names).toEqual(["Ravi"]);
  });

  it("reads a garbage raw value as the empty profile", async () => {
    const stub = new StubStorage();
    stub.setItem(STORE_KEYS.profile, "{not json");
    const { profileStore } = await freshStores(stub);
    expect(profileStore.read()).toEqual(EMPTY_PROFILE);
  });

  it("keeps one Patra a day and tells subscribers", async () => {
    const stub = new StubStorage();
    const { markDay, patrasStore } = await freshStores(stub);
    const seen = vi.fn();
    const off = patrasStore.subscribe(seen);
    const input = {
      at: new Date("2026-12-14T01:00:00Z"),
      timeZone: "Asia/Kolkata",
      water: "ganga-haridwar" as const,
      tithi: { en: "Dashami", hi: "दशमी" },
      occasion: null,
      reading: { kind: "normal" as const, cumecs: 900, forDate: "2026-12-14" },
      sankalp: "My words",
    };
    expect(markDay(input).isNew).toBe(true);
    expect(markDay(input).isNew).toBe(false);
    expect(patrasStore.read().entries).toHaveLength(1);
    expect(JSON.parse(stub.getItem(STORE_KEYS.patras)!).version).toBe(2);
    expect(seen).toHaveBeenCalledTimes(1);
    off();
  });

  it("merges a settings patch through the app's merge", async () => {
    const stub = new StubStorage();
    const { setSettings, setReminders, settingsStore } = await freshStores(stub);
    setSettings({ theme: "dark" });
    setReminders({ ekadashi: true });
    const s = settingsStore.read();
    expect(s.theme).toBe("dark");
    expect(s.reminders.ekadashi).toBe(true);
    expect(s.reminders.daily).toBe(true);
    expect(JSON.parse(stub.getItem(STORE_KEYS.settings)!).version).toBe(1);
  });
});

describe("hostile stored values", () => {
  const good = {
    day: "2026-12-14",
    water: "ganga-haridwar",
    madeAt: "2026-12-14T01:00:00.000Z",
    timeZone: "Asia/Kolkata",
    morningNo: 1,
    tithi: { en: "Dashami", hi: "दशमी" },
    occasion: null,
    reading: { kind: "normal", cumecs: 900, forDate: "2026-12-14" },
    imageUri: null,
    shared: false,
    sankalp: "My words",
  };

  it("knows exactly the six waters of the muhurat table", async () => {
    const { KNOWN_WATERS } = await import("@/lib/web/known");
    const { GHAT_BY_ID } = await import("@/content/muhurat");
    expect([...KNOWN_WATERS].sort()).toEqual(Object.keys(GHAT_BY_ID).sort());
  });

  it("reads an unknown water or prayer as unchosen", async () => {
    const { parseProfile } = await freshStores(new StubStorage());
    const p = parseProfile({ water: "foo", prayerId: "made-up", names: ["Asha"], sankalp: "x", place: { lat: 1, lon: 2 } });
    expect(p.water).toBeNull();
    expect(p.prayerId).toBeNull();
    expect(p.place).toEqual({ lat: 1, lon: 2, label: "", source: "city" });
    expect(parseProfile({ place: { lat: "1", lon: 2 } }).place).toBeNull();
    expect(parseProfile({ water: "ganga-haridwar", prayerId: "gayatri" })).toMatchObject({ water: "ganga-haridwar", prayerId: "gayatri" });
  });

  it("keeps only Patras with a real day, a morning number and a known water", async () => {
    const { parsePatras } = await freshStores(new StubStorage());
    const entries = [
      good,
      { ...good, day: "zzz" },
      { ...good, day: "2026-02-30" },
      { day: "2026-12-13" },
      { ...good, day: "2026-12-12", morningNo: "2" },
      { ...good, day: "2026-12-11", water: "thames" },
      { ...good, day: "2026-12-09", reading: { kind: "modelled" } },
      { ...good, day: "2026-12-08", reading: { kind: "modelled", cumecs: 900, modelledFor: "2026-12-08", percentile: 50, band: "huge", series: [] } },
      null,
      "2026-12-10",
    ];
    expect(parsePatras({ entries }).entries.map((e) => e.day)).toEqual(["2026-12-14"]);
  });

  it("defaults the optional fields of a kept Patra safely", async () => {
    const { parsePatras } = await freshStores(new StubStorage());
    const reading = { kind: "normal", cumecs: 900, forDate: "2026-12-14" };
    const [e] = parsePatras({ entries: [{ day: "2026-12-14", morningNo: 3, water: "ganga-haridwar", tithi: 4, reading }] }).entries;
    expect(e.tithi).toEqual({ en: "", hi: "" });
    expect(e.occasion).toBeNull();
    expect(e.reading).toEqual(reading);
    expect(e.sankalp).toBe("");
    expect(e.shared).toBe(false);
    expect(typeof e.madeAt).toBe("string");
  });

  it("groups the kept Patras by month without throwing", async () => {
    const stub = new StubStorage();
    stub.setItem(STORE_KEYS.patras, JSON.stringify({ state: { entries: [good, { ...good, day: "zzz" }] }, version: 2 }));
    const { patrasStore } = await freshStores(stub);
    const { groupByMonth } = await import("@/shared/app");
    expect(() => groupByMonth(patrasStore.read().entries, "en")).not.toThrow();
  });
});
