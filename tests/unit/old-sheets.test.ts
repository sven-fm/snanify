import { beforeEach, describe, expect, it } from "vitest";
import * as schema from "@/db/schema";
import { setupComplete } from "@/shared/app";
import { profileFromSaved, savedProfile, sheetsOf } from "@/lib/old-sheets";
import { freshDb, seedUser, type TestDb } from "./helpers/db";

/* ---------------------------------------------------------------------------
   The sheets an old account already sent, and the sheet it saved.

   Someone who sat on the paid site signs in on /settings/account and finds
   every sheet they kept, newest first, each still at its own /p/[id], and
   can bring their saved sheet into this browser. The saved sheet has no
   place, so /start asks for that one answer and nothing else.
   --------------------------------------------------------------------------- */

let db: TestDb;

async function sit(userId: string, id: string, keptOn: string, waterSlug = "ganga-haridwar") {
  await db.insert(schema.sittings).values({
    id,
    userId,
    waterSlug,
    keptAt: new Date(`${keptOn}T01:00:00Z`),
    keptTz: "UTC",
    keptOn,
    locale: "en",
    river: {},
    sky: {},
    seed: "seed",
  });
}

beforeEach(async () => {
  db = await freshDb();
});

describe("sheetsOf", () => {
  it("gives the person's own sheets, newest first", async () => {
    const a = await seedUser(db, "user_a");
    const b = await seedUser(db, "user_b");
    await sit(a, "sheetA1", "2026-10-10");
    await sit(a, "sheetA2", "2026-10-12", "yamuna-mathura");
    await sit(b, "sheetB1", "2026-10-11");

    const sheets = await sheetsOf(db as never, a);
    expect(sheets).toEqual([
      { id: "sheetA2", keptOn: "2026-10-12", waterSlug: "yamuna-mathura" },
      { id: "sheetA1", keptOn: "2026-10-10", waterSlug: "ganga-haridwar" },
    ]);
  });

  it("gives an empty list to someone who never sat", async () => {
    const c = await seedUser(db, "user_c");
    expect(await sheetsOf(db as never, c)).toEqual([]);
  });
});

describe("savedProfile", () => {
  it("reads the saved sheet into the browser's shape", async () => {
    const a = await seedUser(db, "user_a");
    await db.insert(schema.profiles).values({
      userId: a,
      waterSlug: "ganga-haridwar",
      names: [{ name: "Rekha" }, { name: "Anil" }],
      prayerId: "gayatri",
      sankalpText: "For my mother's health.",
      completedAt: new Date(),
    });
    const p = await savedProfile(db as never, a);
    expect(p).not.toBeNull();
    expect(p?.water).toBe("ganga-haridwar");
    expect(p?.names).toEqual(["Rekha", "Anil"]);
    expect(p?.sankalp).toBe("For my mother's health.");
  });

  it("is null for someone who saved nothing", async () => {
    const b = await seedUser(db, "user_b");
    expect(await savedProfile(db as never, b)).toBeNull();
  });
});

describe("profileFromSaved", () => {
  it("cleans the names, leaves the place for /start to ask, and is not yet complete", () => {
    const p = profileFromSaved({ waterSlug: "ganga-haridwar", names: [{ name: " Asha " }], prayerId: "gayatri", sankalpText: "Peace." });
    expect(p.names).toEqual(["Asha"]);
    expect(p.place).toBeNull();
    expect(p.water).toBe("ganga-haridwar");
    expect(p.photoUri).toBeNull();
    expect(setupComplete(p)).toBe(false);
  });

  it("drops a water the site no longer knows and names that are not names", () => {
    const p = profileFromSaved({ waterSlug: "thames-london", names: [{ name: "" }, 7, { other: 1 }, "Mira"], prayerId: null, sankalpText: "" });
    expect(p.water).toBeNull();
    expect(p.names).toEqual(["Mira"]);
  });
});
