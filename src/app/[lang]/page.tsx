import { HERO_WATER } from "@/lib/hero-water";
import { ordinal } from "@/lib/ordinal";
import { Landing, type LiveCard } from "@/components/Landing";
import { notFound } from "next/navigation";
import { content, type Lang } from "@/lib/content";
import { parseLang } from "@/lib/locales";
import { getGhat } from "@/content/rivers";
import { waterName } from "@/content/names";
import { getLiveSnapshot, REVALIDATE_SECONDS, type WaterState } from "@/lib/riverdata";
import { liveContent } from "@/content/live";
import { flowContent, quietFigure } from "@/content/flow";
import { appRivers } from "@/lib/app-rivers";
import { specimenView } from "@/lib/specimen";

/* ---------------------------------------------------------------------------
   The Snan tab: the welcome for a first visit, today for someone set up
   (src/components/Landing.tsx). The welcome carries a real river.

   THE CARD USED TO BE FOUR HARDCODED STRINGS under a heading reading "The
   river, now": a flow, a percentile and an hour, none of them true. That is
   the one thing this repo forbids outright, and it was the first thing most
   visitors read. The figures come from the same snapshot /live uses now.

   STILL PRERENDERED. The page is regenerated on a schedule rather than
   rendered per request, so it is served as static HTML from the edge and
   costs nothing to open, which is the whole reason the marketing surface was
   pulled back out of dynamic rendering. The flood model publishes once a day,
   so half an hour is already finer than the data.

   WHY THE CARD NOW SAYS "MODELLED FOR" AND NOT AN HOUR. The old copy read
   "read 06:00 IST", which implies an instrument taking a reading at six in the
   morning. There is no instrument. There is a model publishing one value per
   grid cell per day, and the card names that day.
   --------------------------------------------------------------------------- */

export const revalidate = 1800;

if (revalidate !== REVALIDATE_SECONDS) {
  throw new Error(
    `landing: revalidate is ${revalidate} but riverdata caches for ${REVALIDATE_SECONDS}`,
  );
}

const NUMBER = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** "04:24", a muhurat window's opening, in India Standard Time. */
function windowOpens(at: string): string {
  return at.slice(11, 16);
}

function buildCard(lang: Lang, water: WaterState): LiveCard {
  const t = content[lang].hero.card;
  const ghat = getGhat(water.slug);
  const river = ghat ? waterName(ghat, "river", lang) : water.slug;
  const place = ghat ? waterName(ghat, "ghat", lang) : "";

  const d = water.discharge;
  /* The unit follows the locale and the numerals do not, which is the rule
     /live already renders under: a figure has to stay checkable against the
     model's own published value, so its digits are Latin in both editions. */
  const flow = `${NUMBER.format(d.cumecs)} ${liveContent[lang].flow.unit}`;

  /* The gauge leads and the figure proves it (src/content/flow.ts): a reader
     takes in "Running full" at a glance, and the flow and its rank sit in one
     small row under the strip for anyone who wants to check. A quiet feed
     draws no dot and says it stands on the season's usual level. */
  const words = flowContent[lang];
  const modelled = d.kind === "modelled";
  const figure = modelled
    ? words.proof
        .replace("{flow}", flow)
        .replace("{n}", ordinal(Math.round(d.percentile.value), lang))
    : quietFigure(flow, lang);

  const next = water.next ?? water.current;

  return {
    river,
    title: place ? `${river}, ${place}` : river,
    percentile: modelled ? d.percentile.value : null,
    band: modelled ? d.percentile.band : null,
    figure,
    muhurat: next ? `${t.muhurat} ${windowOpens(next.startsAt)} IST` : null,
  };
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  /* The layout throws notFound() for a stray segment, but a page renders in
     parallel with its layout, so this one checks for itself before it reads
     any copy. */
  const lang = parseLang((await params).lang);
  if (!lang) notFound();

  const snapshot = await getLiveSnapshot();
  /* The Ganga at Har Ki Pauri is the water on the card, because it is the one
     a first visitor is likeliest to recognise. */
  const water =
    snapshot.waters.find((w) => w.slug === HERO_WATER) ?? snapshot.waters[0];

  /* The set-up half reads today's figure for the person's own water in the
     browser (`readingFor`), from the feed the app reads; the welcome's phone
     shows the specimen sheet drawn from today's figure. */
  return (
    <Landing
      lang={lang}
      live={buildCard(lang, water)}
      rivers={appRivers(snapshot)}
      specimen={await specimenView(lang)}
    />
  );
}
