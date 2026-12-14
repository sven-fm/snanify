import type { Lang } from "@/lib/locales";
import type { TithiReading } from "@/lib/sky";

const PAKSHA: Record<TithiReading["paksha"], Record<Lang, string>> = {
  shukla: { en: "Shukla", hi: "शुक्ल" },
  krishna: { en: "Krishna", hi: "कृष्ण" },
};

/**
 * The tithi as a Patra names it, with its paksha: "Shukla Chaturdashi",
 * "शुक्ल चतुर्दशी". The website's Patra prints the paksha the same way.
 */
export function tithiNames(t: Pick<TithiReading, "paksha" | "name">): Record<Lang, string> {
  return { en: `${PAKSHA[t.paksha].en} ${t.name.en}`, hi: `${PAKSHA[t.paksha].hi} ${t.name.hi}` };
}
