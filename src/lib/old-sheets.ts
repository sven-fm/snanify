import { desc, eq } from "drizzle-orm";
import type { db } from "@/db";
import { profiles, sittings, type Profile as SavedProfile } from "@/db/schema";
import { RIVERS } from "@/content/rivers";
import type { GhatId } from "@/content/muhurat";
import { cleanNames, cleanSankalp, type Profile } from "@/shared/app";

/* ---------------------------------------------------------------------------
   What an account from the paid site still holds.

   Before 14 December 2026 a person signed in, saved a sheet on the server and
   kept their mornings there. Every row stays (docs/payments-archive.md). The
   account page lists the sheets they sent, each still at its own /p/[id], and
   brings the saved sheet into this browser in the browser's own shape.

   THE PLACE STAYS EMPTY. The server never held one: the distance came from the
   request. So an imported sheet is one answer short of complete, and /start
   in import mode asks only for the place.

   Every function takes the client, so a test hands it PGlite and production
   the Neon pool.
   --------------------------------------------------------------------------- */

type Db = typeof db;

export type OldSheet = { id: string; keptOn: string; waterSlug: string };

/** The person's sheets, newest first. */
export async function sheetsOf(client: Db, userId: string): Promise<OldSheet[]> {
  return client
    .select({ id: sittings.id, keptOn: sittings.keptOn, waterSlug: sittings.waterSlug })
    .from(sittings)
    .where(eq(sittings.userId, userId))
    .orderBy(desc(sittings.keptAt));
}

function isWater(slug: string): slug is GhatId {
  return RIVERS.some((r) => r.slug === slug);
}

/** The saved names, whatever shape a row holds them in, as plain strings. */
function namesOf(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((n) => {
    if (typeof n === "string") return [n];
    if (n && typeof n === "object" && typeof (n as { name?: unknown }).name === "string") return [(n as { name: string }).name];
    return [];
  });
}

/** A saved sheet in the browser's shape, with no place and no photograph yet. */
export function profileFromSaved(row: Pick<SavedProfile, "waterSlug" | "names" | "prayerId" | "sankalpText">): Profile {
  return {
    place: null,
    water: isWater(row.waterSlug) ? row.waterSlug : null,
    prayerId: row.prayerId,
    names: cleanNames(namesOf(row.names)),
    photoUri: null,
    sankalp: cleanSankalp(row.sankalpText),
  };
}

/** The person's saved sheet, or null when they never saved one. */
export async function savedProfile(client: Db, userId: string): Promise<Profile | null> {
  const rows = await client.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return rows[0] ? profileFromSaved(rows[0]) : null;
}
