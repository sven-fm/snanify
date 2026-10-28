import { describe, expect, it } from "vitest";
import { RIVERS } from "@/content/rivers";
import type { GhatId } from "@/content/muhurat";
import { seasonalNormal } from "@/lib/riverdata";

describe("seasonalNormal", () => {
  it("gives an ordered, positive p10, median and p90 for every water on every season", () => {
    for (const r of RIVERS) {
      for (const date of ["2026-01-15", "2026-04-02", "2026-08-11", "2026-12-31", "2028-02-29"]) {
        const n = seasonalNormal(r.slug as GhatId, date);
        expect(n.p10).toBeGreaterThan(0);
        expect(n.median).toBeGreaterThanOrEqual(n.p10);
        expect(n.p90).toBeGreaterThanOrEqual(n.median);
      }
    }
  });

  it("follows the monsoon: the Ganga at Haridwar runs higher in August than in February", () => {
    const aug = seasonalNormal("ganga-haridwar", "2026-08-11").median;
    const feb = seasonalNormal("ganga-haridwar", "2026-02-11").median;
    expect(aug).toBeGreaterThan(feb);
  });
});
