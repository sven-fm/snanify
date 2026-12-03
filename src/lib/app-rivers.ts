import type { GhatId } from "@/content/muhurat";
import { RIVERS } from "@/content/rivers";
import type { FlowBand, LiveSnapshot } from "@/lib/riverdata";

/* ---------------------------------------------------------------------------
   The rivers feed the phone app reads.

   Pure code and types only: the app imports AppRivers and AppWater with
   `import type`, so nothing here may reach the database or the server. The
   route calls getLiveSnapshot() and hands the result to appRivers().

   The two arms of `reading` stay apart, as in riverdata: a "normal" reading
   is the seasonal median, carries no percentile and is never today's figure.
   --------------------------------------------------------------------------- */

export type AppWater = {
  slug: GhatId;
  reading:
    | {
        kind: "modelled";
        cumecs: number;
        modelledFor: string;
        stale: boolean;
        percentile: number;
        band: FlowBand;
        /** The last thirty days, oldest first. */
        series: { date: string; cumecs: number }[];
      }
    | { kind: "normal"; cumecs: number; forDate: string };
  sunrise: string | null;
  windows: { id: string; start: string; end: string }[];
};

export type AppRivers = { generatedAt: string; waters: AppWater[] };

export function appRivers(snapshot: LiveSnapshot): AppRivers {
  const waters: AppWater[] = [];
  for (const river of RIVERS) {
    const state = snapshot.waters.find((w) => w.slug === river.slug);
    if (!state) continue;
    const d = state.discharge;
    waters.push({
      slug: state.slug,
      reading:
        d.kind === "modelled"
          ? {
              kind: "modelled",
              cumecs: d.cumecs,
              modelledFor: d.modelledFor,
              stale: d.stale,
              percentile: d.percentile.value,
              band: d.percentile.band,
              series: d.month.map((s) => ({ date: s.date, cumecs: s.cumecs })),
            }
          : { kind: "normal", cumecs: d.cumecs, forDate: d.forDate },
      sunrise: state.sky.sunrise ?? null,
      windows: state.windows.map((w) => ({ id: w.id, start: w.startsAt, end: w.endsAt })),
    });
  }
  return { generatedAt: snapshot.generatedAt, waters };
}
