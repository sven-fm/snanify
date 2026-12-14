import { GHAT_BY_ID, type GhatId } from "@/content/muhurat";
import { PRAYER_BY_ID } from "@/content/prayers";

/* The waters and prayers a stored value may name. The stores and the boot
   script read the same two lists, so a value the stores would drop never
   stamps data-setup before paint. */

export const KNOWN_WATERS: readonly GhatId[] = Object.keys(GHAT_BY_ID) as GhatId[];
export const KNOWN_PRAYERS: readonly string[] = Object.keys(PRAYER_BY_ID);

export function isKnownWater(v: unknown): v is GhatId {
  return typeof v === "string" && (KNOWN_WATERS as readonly string[]).includes(v);
}

export function isKnownPrayer(v: unknown): v is string {
  return typeof v === "string" && KNOWN_PRAYERS.includes(v);
}
