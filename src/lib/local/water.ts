import type { GhatId } from "@/content/muhurat";
import { RIVERS } from "@/content/rivers";

/**
 * The water this sitting is for. A river's screen passes one for today only;
 * anything that is not one of the six, or no param at all, is the profile's own
 * water. The profile is never changed.
 */
export function sittingWater(param: unknown, profileWater: GhatId | null): GhatId | null {
  const asked = Array.isArray(param) ? param[0] : param;
  const slug = RIVERS.find((r) => r.slug === asked)?.slug as GhatId | undefined;
  return slug ?? profileWater;
}
