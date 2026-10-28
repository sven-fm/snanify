import type { GhatId, Lang } from "@/shared/app";

/** The next occasion for a water, as the Snan tab's card and the Muhurat card show it. */
export type NextOccasion = { name: string; day: string; window: string };

export type NextOccasionInput = {
  water: GhatId;
  place: { lat: number; lon: number };
  timeZone: string;
  lang: Lang;
  now: Date;
};

/**
 * The next occasion for this water, or null when there is none to show.
 * Task 13 (the reminders) computes it from the shared occasions; until then
 * every card that reads it stays hidden.
 */
export function nextOccasion(_input: NextOccasionInput): NextOccasion | null {
  return null;
}
