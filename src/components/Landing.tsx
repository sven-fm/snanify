import Link from "next/link";
import { content } from "@/lib/content";
import { RIVERS } from "@/content/rivers";
import { localePath, type Lang } from "@/lib/locales";
import { waterName } from "@/content/names";
import type { FlowBand } from "@/lib/riverdata";
import type { AppRivers } from "@/lib/app-rivers";
import type { PatraView } from "@/lib/patra-view";
import { WELCOME } from "@/content/app";
import { HOME } from "@/content/web/home";
import { startHref } from "@/lib/web/start-path";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { StructuredData, organization, webPage, website } from "@/components/StructuredData";
import { PatraSheet } from "@/components/SankalpPatra";
import { Gauge, Phone, RiverHorizon, Seal } from "@/components/kit";
import { CTA, buttonClass } from "@/components/ui";
import { When } from "@/components/web/When";
import { TodayGate } from "@/components/home/TodayGate";

/**
 * The Snan tab at `/`: two states of one URL.
 *
 * A FIRST VISIT (and Google) gets the welcome, the app's own first screen
 * (apps/mobile/app/onboarding/welcome.tsx) made a page: the site's own
 * headline in tight capitals ("Your Ganga snan. From home.", the page's search
 * phrase), the app's three lines, the free seal, one Begin into /start. Under it
 * the sections that sell the snan to someone arriving from search: the river
 * with its sun, the reading as a gauge, the specimen sheet in its phone, the
 * six waters, and the snan free every morning.
 *
 * SOMEONE SET UP gets today (src/components/home/Today.tsx), the app's Snan
 * tab, fetched only by a browser stamped as set up (TodayGate). The server renders both halves; the boot script stamps `data-setup`
 * on <html> before paint and globals.css hides the half that does not apply,
 * so neither flashes. Today reads the browser's stores, which are null on the
 * server and in the hydrating render, so React finds the HTML it expects.
 *
 * THE FOLD IS A CONTRACT. Readers arrive from Meta ads inside the Instagram
 * and Facebook browsers, which leave about 390 x 660 of page. The masthead,
 * the headline, the lines, the seal and the press sit above that line in
 * both editions, and above 640 at 360 wide (tests/e2e/fold.spec.ts).
 *
 * From `lg` the welcome stays ONE centred column, scaled up, never two; the
 * river runs the width of the window and the specimen phone stands centred
 * in its own section.
 */

/** What the reading shows, built on the server from the day's snapshot. */
export type LiveCard = {
  /** The hero water's name in this locale. */
  river: string;
  /** "Ganga, Har Ki Pauri". */
  title: string;
  /** The morning's percentile, or null when the feed is quiet. */
  percentile: number | null;
  band: FlowBand | null;
  /** The small proof under the gauge: "797 m³/s, higher than on 86% of days this time of year". */
  figure: string;
  /** "Next muhurat 4:24 AM IST", when the sky has one. */
  muhurat: string | null;
};

/* h2 and h3 are sentence case, Eczar 700. */
const H2 = "display text-[1.75rem] leading-[1.12] sm:text-[2.25rem]";
const W700 = { fontWeight: 700 } as const;

/** The sindoor bindu before each of the welcome's lines. */
function Bindu() {
  return (
    <svg aria-hidden="true" width="8" height="8" viewBox="0 0 8 8" className="mt-[0.5em] shrink-0">
      <circle cx="4" cy="4" r="4" fill="var(--sindoor)" />
    </svg>
  );
}

export function Landing({
  lang,
  live,
  rivers,
  specimen,
}: {
  lang: Lang;
  live: LiveCard;
  rivers: AppRivers;
  specimen: PatraView;
}) {
  const t = content[lang];
  const w = WELCOME[lang];
  const home = HOME[lang];
  const hi = lang === "hi";
  const begin = startHref(lang);
  /* The site's own headline, not the app's WELCOME title: "Your Ganga snan.
     From home." is the phrase this page is found by (content.hero.title). */
  const [titleLead, titleTail] = t.hero.title.split("{river}");

  return (
    <>
      {/* The home page is where the Organization and WebSite nodes are anchored;
          every other page references them by @id. */}
      <StructuredData
        graph={[
          organization(lang),
          website(),
          webPage({ lang, path: "/", name: t.meta.title, description: t.meta.description }),
        ]}
      />

      <div className="grain" aria-hidden="true" />
      <Header lang={lang} currentPath="/" />

      <main>
        <When state="new">
          <section className="overflow-x-clip">
            <div className="mx-auto max-w-md px-5 lg:max-w-4xl lg:px-8 lg:text-center">
              {/* -------------------------------------- above the fold ---
                  Capitals in Latin; Devanagari has no case and takes its
                  own leading, set inline because the script rule for
                  .display sits outside the utility layer. */}
              <h1
                className={`display pt-6 text-ink sm:pt-10 lg:pt-16 ${
                  hi
                    ? "text-[2.25rem] sm:text-[2.6rem] lg:text-[4.25rem]"
                    : "text-[2.35rem] uppercase min-[380px]:text-[2.5rem] sm:text-[2.85rem] lg:text-[5.25rem]"
                }`}
                style={{ fontWeight: 800, lineHeight: hi ? 1.22 : 0.95, letterSpacing: hi ? 0 : "-0.01em" }}
              >
                {titleLead}
                <span className="text-sindoor">{live.river}</span>
                {titleTail}
              </h1>

              <ul className="mt-5 flex flex-col gap-2 lg:mx-auto lg:mt-10 lg:max-w-md lg:text-left">
                {w.lines.map((line) => (
                  <li key={line} className="flex items-start gap-3 text-[1rem] leading-[1.45] text-ink lg:text-[1.25rem]">
                    <Bindu />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-center gap-4 lg:mt-10 lg:justify-center lg:gap-8">
                <div className="shrink-0 lg:scale-[1.3]">
                  <Seal kind="word" text={w.seal} lang={lang} size={74} />
                </div>
                <p className="text-[1rem] leading-[1.4] text-ink lg:text-left lg:text-[1.25rem]" style={{ fontWeight: 700 }}>
                  {w.free.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
              </div>

              {/* The press, full column width and thumb-sized. data-hero-press
                  is what the fold test measures. */}
              <Link href={begin} className="mt-6 flex lg:mx-auto lg:mt-12 lg:max-w-md" data-hero-press>
                <CTA className="w-full">{w.begin}</CTA>
              </Link>
            </div>

            {/* ------------------------------------------ the river ----
                The full river, the sun cut by its horizon: full bleed on a
                phone, a panorama the width of the window from lg. */}
            <div className="mx-auto mt-14 max-w-md lg:mt-24 lg:max-w-none">
              <div className="lg:hidden">
                <RiverHorizon height={156} />
              </div>
              <div className="hidden lg:block">
                <RiverHorizon height={280} />
              </div>
            </div>

            {/* ----------------------------------------- the reading ---
                The state, one plain sentence and the gauge lead; the
                exact figure sits under it in one small row. */}
            <div className="mx-auto max-w-md px-5 pt-6 pb-14 lg:max-w-2xl lg:px-8 lg:pt-12 lg:pb-24 lg:text-center">
              <h2 className={`${H2} text-sindoor lg:text-[3rem]`} style={W700}>
                {live.title}
              </h2>
              <Gauge
                className="mt-4 lg:mt-8"
                percentile={live.percentile}
                band={live.band}
                lang={lang}
                figure={live.figure}
                pulse
              />
              {live.muhurat ? (
                <p className="tabular mt-1 text-[0.75rem] leading-[1.4] text-ink2">{live.muhurat}</p>
              ) : null}
              <Link
                href={localePath(lang, "/rivers")}
                className="mt-3 inline-flex min-h-[44px] items-center font-bold text-ink underline decoration-ink decoration-2 underline-offset-4 active:text-sindoor"
              >
                {t.hero.card.link}
              </Link>
            </div>
          </section>

          {/* ------------------------------------------- the sheet ---------
              What every snan leaves: a sheet with a family's names on it,
              inside a phone, because that is where it is opened. Drawn in
              HTML from today's figure for a family that does not exist, and
              titled a specimen on its face. */}
          <section id="sheet" className="scroll-mt-16">
            <div className="mx-auto max-w-md px-5 pb-16 lg:max-w-3xl lg:px-8 lg:pt-8 lg:pb-28 lg:text-center">
              <h2 className={`${H2} lg:text-[3rem]`} style={W700}>
                {t.sheet.title}
              </h2>
              <p className="mt-3 leading-[1.6] text-ink2 lg:mx-auto lg:max-w-xl lg:text-[1.125rem]">{t.sheet.lede}</p>
              <figure className="pull mt-8 lg:mt-12">
                <Phone className="max-w-[280px] lg:max-w-[340px]" screenClassName="bg-[#f2ead9] text-[#141210]">
                  <div className="absolute inset-0 overflow-hidden">
                    <PatraSheet data={specimen} />
                  </div>
                </Phone>
                <figcaption className="mt-4 text-center text-sm leading-[1.6] text-ink2">
                  <span className="label mr-2 text-sindoor">{t.specimen.label}</span>
                  {t.specimen.caption}
                </figcaption>
              </figure>
            </div>
          </section>

          {/* ------------------------------------------------ the six ------- */}
          <section id="rivers" className="tint scroll-mt-16">
            <div className="mx-auto max-w-md px-5 py-16 lg:max-w-3xl lg:px-8">
              <h2 className={H2} style={W700}>
                {t.rivers.title}
              </h2>
              <p className="mt-3 leading-[1.6] text-ink2">{t.rivers.lede}</p>

              {/* A list, unnumbered: six waters are a choice, not a sequence.
                  Stacked ruled rows, each one a 56px target. */}
              <ul className="mt-8 border-b border-rule">
                {RIVERS.map((r) => (
                  <li key={r.slug} className="border-t border-rule">
                    <Link
                      href={localePath(lang, `/rivers/${r.slug}`)}
                      className="group flex min-h-[56px] items-baseline justify-between gap-4 py-3 active:bg-paper2"
                    >
                      <span className="display text-[1.375rem] text-ink group-active:text-sindoor" style={W700}>
                        {waterName(r, "river", lang)}
                      </span>
                      <span className="text-right text-sm text-ink2">
                        {waterName(r, "ghat", lang)}, {waterName(r, "city", lang)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* ------------------------------------------------ free ----------
              The seal again and the way in, as a quiet link: the one press
              on this screen is the welcome's. */}
          <section id="free" className="scroll-mt-16">
            <div className="mx-auto max-w-md px-5 py-16 lg:px-8 lg:py-24 lg:text-center">
              <div className="flex items-center gap-4 lg:flex-col">
                <Seal kind="word" text={w.seal} lang={lang} size={78} />
                <h2 className={H2} style={W700}>
                  {home.free.title}
                </h2>
              </div>
              <p className="mt-4 leading-[1.6] text-ink2">{home.free.lede}</p>
              <Link href={begin} className={buttonClass("quiet", "mt-4")}>
                {home.free.link}
              </Link>
            </div>
          </section>
        </When>

        <When state="set" minHeight="100svh">
          <TodayGate lang={lang} rivers={rivers} />
        </When>
      </main>

      <Footer lang={lang} />
    </>
  );
}
