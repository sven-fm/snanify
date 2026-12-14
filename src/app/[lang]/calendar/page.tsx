import type { Metadata } from "next";
import Link from "next/link";

import {
  StructuredData,
  breadcrumbList,
  itemList,
  organization,
  webPage,
  website,
} from "@/components/StructuredData";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { H2, QUIET, RefHead, TABLE_GROUND, W700 } from "@/components/site/Reference";
import { ProvisionalBadge } from "@/components/pages/MuhuratIndex";
import { ghatAsCity } from "@/components/longread/data";
import { DATED_OCCASIONS, GHAT_BY_ID, monthLabel, type Occasion } from "@/content/muhurat";
import { occasionName } from "@/content/names";
import { longReadFor } from "@/content/longreads";
import { CALENDAR_WEB } from "@/content/web/calendar";
import { cityDay } from "@/lib/city-day";
import { localePath } from "@/lib/i18n";
import { langParams, type Lang } from "@/lib/locales";
import { navLabel } from "@/lib/nav";
import { horizonFrom, istDay, resolveOccasion, sayDay, sayResolved, sayResolvedShort, type ResolvedDate } from "@/lib/occasions";
import { fitDescription, fitTitle, pageMetadata } from "@/lib/seo";

/* ---------------------------------------------------------------------------
   /calendar: the great bathing days of the next ninety days, by month, from
   the same resolver the occasion pages print their dates with. Each row is a
   link to its page; the rows whose page carries a long read say so. The
   monthly rhythm (every ekadashi, purnima, amavasya) stays on /muhurat.
   --------------------------------------------------------------------------- */

const ROUTE = "/calendar";
const WINDOW_DAYS = 90;
const DAY_MS = 86_400_000;

/* Computed from today; remade once a day so the ninety days roll forward. */
export const revalidate = 86400;

export function generateStaticParams() {
  return langParams();
}

interface Row {
  readonly occasion: Occasion;
  readonly when: ResolvedDate;
}

function rows(now = new Date()): { rows: readonly Row[]; from: string; to: string } {
  const { from, to: horizon } = horizonFrom(now);
  const to = istDay(new Date(Date.parse(`${from}T12:00:00+05:30`) + WINDOW_DAYS * DAY_MS));
  const out: Row[] = [];
  for (const occasion of DATED_OCCASIONS) {
    for (const when of resolveOccasion(occasion, from, horizon)) {
      const last = when.to ?? when.date;
      if (last >= from && when.date <= to) out.push({ occasion, when });
    }
  }
  out.sort((a, b) => a.when.date.localeCompare(b.when.date) || a.occasion.slug.localeCompare(b.occasion.slug));
  return { rows: out, from, to };
}

/** The year most of the rows fall in, for the title. */
function mainYear(list: readonly Row[], from: string): string {
  const count = new Map<string, number>();
  for (const r of list) count.set(r.when.date.slice(0, 4), (count.get(r.when.date.slice(0, 4)) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? from.slice(0, 4);
}

/** The tithi words: read at the ghat's sunrise where the day is decided at
    sunrise, and the rule itself everywhere else (a crossing, a season, a
    night). */
function tithiWords(r: Row, lang: Lang): string {
  const t = CALENDAR_WEB[lang];
  const ghat = r.occasion.ghats[0]?.id;
  if (r.when.kind === "day" && r.occasion.rule.dayResolution === "udaya" && ghat) {
    const place = ghatAsCity(ghat);
    const day = place ? cityDay(place, new Date(`${r.when.date}T12:00:00Z`)) : null;
    if (day) {
      const paksha = lang === "hi" ? (day.tithi.paksha === "shukla" ? "शुक्ल" : "कृष्ण") : day.tithi.paksha === "shukla" ? "Shukla" : "Krishna";
      const name = day.tithi.name[lang];
      const said = name.startsWith("Purnima") || name.startsWith("Amavasya") || name === "पूर्णिमा" || name === "अमावस्या" ? name : `${paksha} ${name}`;
      return t.atSunrise.replace("{tithi}", said);
    }
  }
  return r.occasion.rule.label[lang];
}

function waters(o: Occasion, lang: Lang): string {
  const names = o.ghats.map((g) => GHAT_BY_ID[g.id]?.city[lang]).filter((x): x is string => Boolean(x));
  return [...new Set(names)].join(", ");
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = CALENDAR_WEB[lang];
  const { rows: list, from } = rows();
  const names = [...new Set(list.map((r) => occasionName(r.occasion, lang)))];
  return pageMetadata({
    lang,
    path: ROUTE,
    title: fitTitle([t.title.replace("{year}", mainYear(list, from))]),
    description: fitDescription(t.description(names)),
  });
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const t = CALENDAR_WEB[lang];
  const { rows: list, from, to } = rows();
  const names = [...new Set(list.map((r) => occasionName(r.occasion, lang)))];

  const months = new Map<string, Row[]>();
  for (const r of list) {
    const key = (r.when.date < from ? from : r.when.date).slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), r]);
  }

  const graph = [
    organization(lang),
    website(),
    webPage({
      lang,
      path: ROUTE,
      type: "CollectionPage",
      name: t.head.accent,
      description: fitDescription(t.description(names)),
      mainEntity: itemList(
        lang,
        ROUTE,
        list.map((r) => ({
          name: occasionName(r.occasion, lang),
          path: `/muhurat/${r.occasion.slug}`,
          description: sayResolved(r.when, lang),
        })),
      ),
      breadcrumb: breadcrumbList(lang, [
        { name: "Snanify", path: "/" },
        { name: navLabel(lang, "muhurat"), path: "/muhurat" },
        { name: t.crumb, path: ROUTE },
      ]),
    }),
  ];

  return (
    <>
      <StructuredData graph={graph} />
      <div className="grain" aria-hidden="true" />
      <Header lang={lang} currentPath={ROUTE} />

      <main>
        <RefHead lang={lang} title={t.head.title} accent={t.head.accent} plain={t.lede.replace("{to}", sayDay(to, lang))}>
          <div className="mt-5">
            <ProvisionalBadge lang={lang} />
          </div>
        </RefHead>

        <section>
          <div className="mx-auto max-w-3xl px-5 pb-16 sm:px-8 sm:pb-24">
            {list.length === 0 && <p className="text-[1.0625rem] leading-[1.75] text-ink">{t.empty}</p>}

            {[...months.entries()].map(([month, monthRows]) => {
              const m = monthLabel(month, lang);
              return (
                <section key={month} className="mt-10 first:mt-0" aria-labelledby={`m-${month}`}>
                  <h2 id={`m-${month}`} className={H2} style={W700}>
                    {m.name} {m.year}
                  </h2>
                  <ul className={`mt-5 ${TABLE_GROUND}`}>
                    {monthRows.map((r) => (
                      <li key={`${r.occasion.slug}-${r.when.date}`} className="border-b border-rule last:border-b-0">
                        <Link
                          href={localePath(lang, `/muhurat/${r.occasion.slug}`)}
                          className="group block py-4 [-webkit-tap-highlight-color:transparent]"
                          data-calendar-row={r.occasion.slug}
                        >
                          <span className="block text-sm font-bold text-ink tabular-nums">{r.when.kind === "instant" ? sayResolved(r.when, lang) : sayResolvedShort(r.when, lang)}</span>
                          <span
                            className="display mt-1 block text-[1.375rem] text-ink underline decoration-rule decoration-1 underline-offset-4 group-active:text-sindoor"
                            style={W700}
                          >
                            {occasionName(r.occasion, lang)}
                          </span>
                          <span className="mt-1 block text-sm leading-[1.6] text-ink2">{tithiWords(r, lang)}</span>
                          <span className="mt-1 block text-sm leading-[1.6] text-ink2">
                            {t.waters}: {waters(r.occasion, lang)}
                          </span>
                          {longReadFor(r.occasion.slug) && (
                            <span className="mt-2 inline-block border-2 border-ink px-2 py-0.5 text-xs font-bold text-ink">
                              {t.longRead}
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}

            <p className="mt-12 text-sm leading-[1.75] text-ink2">{t.monthly}</p>
            <Link href={localePath(lang, "/muhurat")} className={`${QUIET} mt-2`}>
              {t.monthlyLink}
            </Link>
          </div>
        </section>
      </main>

      <Footer lang={lang} />
    </>
  );
}
