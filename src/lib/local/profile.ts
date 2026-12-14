import type { GhatId } from "@/content/muhurat";
import { LIMITS } from "@/lib/limits";
import type { KeptName } from "./kept-names";

/* The sheet a person sets up once: their place, their water, their prayer,
   their names, their photograph and their sankalp. The phone keeps it in a
   zustand store (apps/mobile/src/store/profile.ts), the website in
   localStorage; both hold this shape under "snanify.profile". */

export type Profile = {
  place: {
    lat: number;
    lon: number;
    label: string;
    source: "city" | "gps";
    citySlug?: string;
  } | null;
  water: GhatId | null;
  prayerId: string | null;
  names: string[];
  /** The portrait's kept name, relative to the documents folder (src/lib/local/kept-names.ts), or the web build's blob uri. */
  photoUri: KeptName | null;
  sankalp: string;
};

export const EMPTY_PROFILE: Profile = {
  place: null,
  water: null,
  prayerId: null,
  names: [],
  photoUri: null,
  sankalp: "",
};

/** Trim, drop empties, at most LIMITS.maxNames, each at most LIMITS.nameChars. */
export function cleanNames(names: string[]): string[] {
  return names
    .map((n) => n.trim())
    .filter((n) => n.length > 0)
    .slice(0, LIMITS.maxNames)
    .map((n) => n.slice(0, LIMITS.nameChars));
}

export function cleanSankalp(s: string): string {
  return s.trim().slice(0, LIMITS.sankalpChars);
}

export function setupComplete(p: Profile): boolean {
  return (
    p.place !== null &&
    p.water !== null &&
    p.prayerId !== null &&
    cleanNames(p.names).length > 0 &&
    cleanSankalp(p.sankalp).length > 0
  );
}

/** A patch with its names and sankalp cleaned, as every store of the sheet keeps them. */
export function cleanPatch(patch: Partial<Profile>): Partial<Profile> {
  return {
    ...patch,
    ...(patch.names ? { names: cleanNames(patch.names) } : {}),
    ...(patch.sankalp !== undefined ? { sankalp: cleanSankalp(patch.sankalp) } : {}),
  };
}

/** Only the profile's own fields, from a store that also holds actions. */
export function profileOf(p: Profile): Profile {
  return { place: p.place, water: p.water, prayerId: p.prayerId, names: p.names, photoUri: p.photoUri, sankalp: p.sankalp };
}
