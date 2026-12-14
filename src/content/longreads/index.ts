import type { LongRead } from "./types";
import { vaikunthaEkadashi2026 } from "./vaikuntha-ekadashi-2026";
import { makarSankranti2027 } from "./makar-sankranti-2027";

export type { LongRead } from "./types";

/* The long reads, by occasion slug. An occasion page with one here renders it
   under its dates and takes its search title and description from it. */
export const LONGREADS: Partial<Record<string, LongRead>> = {
  [vaikunthaEkadashi2026.slug]: vaikunthaEkadashi2026,
  [makarSankranti2027.slug]: makarSankranti2027,
};

export function longReadFor(slug: string): LongRead | undefined {
  return LONGREADS[slug];
}
