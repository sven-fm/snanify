import type { Lang } from "@/lib/locales";
import { sayClockAt } from "@/lib/clock";
import type { Occasion } from "@/content/muhurat";
import type { ResolvedDate } from "@/lib/occasions";
import { sayDay } from "@/lib/occasions";
import { H2, H3, TABLE_GROUND, W700 } from "@/components/site/Reference";
import { longReadCopy } from "@/content/longreads/copy";
import type { Block, LongRead as LongReadDoc, LongReadEdition } from "@/content/longreads/types";
import { flowFor, morningsFor, sayFlow, type Morning } from "./data";

/* ---------------------------------------------------------------------------
   The long read on an occasion page: the dek, the contents, the sections
   with their h2s and stable anchors, the two "from our data" slots and the
   sources at the foot. A server component; the slots are computed here from
   the same engine the dates above it come from.

   Reading measure: 38rem with 1.75 leading, the long-reading column of
   DESIGNSYSTEM.md. Devanagari takes more leading, keyed off data-script.
   --------------------------------------------------------------------------- */

const BODY =
  "text-[1.0625rem] leading-[1.75] text-ink [html:not([data-script=latin])_&]:leading-[1.95]";

/** The sources of one edition, numbered in the order the text first cites them. */
function numbering(e: LongReadEdition): Map<string, number> {
  const out = new Map<string, number>();
  for (const s of e.sections) {
    for (const b of s.body) {
      if (b.kind === "data") continue;
      for (const id of b.sources) if (!out.has(id)) out.set(id, out.size + 1);
    }
  }
  return out;
}

function Refs({ ids, n }: { ids: readonly string[]; n: Map<string, number> }) {
  if (ids.length === 0) return null;
  const nums = ids
    .map((id) => n.get(id))
    .filter((x): x is number => x !== undefined)
    .sort((a, b) => a - b);
  /* A no-break space ties the numbers to the last word, so they never wrap
     onto a line of their own. */
  return (
    <>
      {"\u00a0"}
      <sup className="text-[0.7em] text-ink2">{nums.join(",")}</sup>
    </>
  );
}

/** "5:12 AM", "सुबह 5:12" (src/lib/clock.ts), held whole by a no-break space when a cell wraps. */
function clock(at: Date, zone: string, lang: Lang): string {
  return sayClockAt(at, zone, lang).replace(/ /g, "\u00a0");
}

function weekdayDay(at: Date, zone: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-GB", {
    timeZone: zone,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(at);
}

function Mornings({ lang, rows }: { lang: Lang; rows: readonly Morning[] }) {
  const t = longReadCopy[lang].windows;
  return (
    <figure className="mt-8">
      <figcaption className={H3} style={W700}>
        {t.title}
      </figcaption>
      <ul className={`mt-4 ${TABLE_GROUND}`}>
        {rows.map((m) => (
          <li key={m.key} className="border-b border-rule py-4 last:border-b-0" data-morning={m.key}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="font-bold text-ink">{m.place}</span>
              <span className="text-sm text-ink2">{weekdayDay(m.sunrise, m.zone, lang)}</span>
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-ink2">{t.brahma}</dt>
                <dd className="font-bold text-ink tabular-nums">
                  {t.range.replace("{a}", clock(m.brahmaStart, m.zone, lang)).replace("{b}", clock(m.brahmaEnd, m.zone, lang))}
                </dd>
              </div>
              <div>
                <dt className="text-ink2">{t.sunrise}</dt>
                <dd className="text-ink tabular-nums">{clock(m.sunrise, m.zone, lang)}</dd>
              </div>
              {m.tithi && (
                <div>
                  <dt className="text-ink2">{t.tithi}</dt>
                  <dd className="text-ink">{m.tithi}</dd>
                </div>
              )}
              {m.crossing && (
                <div>
                  <dt className="text-ink2">{t.crossing}</dt>
                  <dd className="text-ink tabular-nums">
                    {weekdayDay(m.crossing, m.zone, lang)}, {clock(m.crossing, m.zone, lang)}
                  </dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm leading-[1.6] text-ink2">{t.note}</p>
    </figure>
  );
}

function Flow({ lang, occasion, resolved }: { lang: Lang; occasion: Occasion; resolved: ResolvedDate }) {
  const t = longReadCopy[lang].flow;
  const rows = flowFor(occasion, resolved, lang);
  if (rows.length === 0) return null;
  return (
    <figure className="mt-8">
      <figcaption className={H3} style={W700}>
        {t.title.replace("{date}", sayDay(resolved.date, lang))}
      </figcaption>
      <ul className={`mt-4 ${TABLE_GROUND}`}>
        {rows.map((r) => (
          <li
            key={r.slug}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule py-4 last:border-b-0"
            data-flow={r.slug}
          >
            <span>
              <span className="block font-bold text-ink">{r.river}</span>
              <span className="block text-sm text-ink2">{r.place}</span>
            </span>
            <span className="text-right">
              <span className="block font-bold text-ink tabular-nums">
                {sayFlow(r.normal.median, lang)} {t.unit}
              </span>
              <span className="block text-sm text-ink2 tabular-nums">
                {t.usually.replace("{low}", sayFlow(r.normal.p10, lang)).replace("{high}", sayFlow(r.normal.p90, lang))}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm leading-[1.6] text-ink2">{t.note}</p>
    </figure>
  );
}

function BlockView({
  block,
  lang,
  n,
  occasion,
  resolved,
}: {
  block: Block;
  lang: Lang;
  n: Map<string, number>;
  occasion: Occasion;
  resolved: ResolvedDate | undefined;
}) {
  if (block.kind === "p") {
    if (block.close) {
      return (
        <p className={`mt-10 border-t-2 border-ink pt-6 font-bold ${BODY}`} data-longread-close>
          {block.text}
        </p>
      );
    }
    return (
      <p className={`mt-5 ${BODY}`}>
        {block.text}
        <Refs ids={block.sources} n={n} />
      </p>
    );
  }
  if (block.kind === "list") {
    return (
      <div className="mt-5">
        <ul className="border-t border-rule">
          {block.items.map((item) => (
            <li key={item} className={`border-b border-rule py-3 ${BODY}`}>
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-1 text-right">
          <Refs ids={block.sources} n={n} />
        </p>
      </div>
    );
  }
  if (!resolved) return null;
  if (block.slot === "windows") {
    const rows = morningsFor(occasion, resolved, lang);
    return rows.length ? <Mornings lang={lang} rows={rows} /> : null;
  }
  return <Flow lang={lang} occasion={occasion} resolved={resolved} />;
}

export function LongRead({
  lang,
  doc,
  occasion,
  resolved,
}: {
  lang: Lang;
  doc: LongReadDoc;
  occasion: Occasion;
  resolved: ResolvedDate | undefined;
}) {
  const e = doc[lang];
  const t = longReadCopy[lang];
  const n = numbering(e);
  const cited = [...n.entries()].sort((a, b) => a[1] - b[1]);

  return (
    <article className="scroll-mt-16" data-longread={doc.slug}>
      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
        <div className="max-w-[38rem]">
          <p className="text-[1.1875rem] leading-[1.6] text-ink [html:not([data-script=latin])_&]:leading-[1.85]">{e.dek}</p>
          <p className="mt-3 text-sm text-ink2">
            {t.updated.replace("{date}", sayDay(doc.modified, lang))}
          </p>

          <nav aria-label={t.contents} className="mt-8 border-t-2 border-ink pt-4">
            <p className="label text-ink2">{t.contents}</p>
            <ol className="mt-2">
              {e.sections.map((s) => (
                <li key={s.id} className="border-b border-rule">
                  <a
                    href={`#${s.id}`}
                    className="flex min-h-11 items-center py-2 text-[1rem] leading-[1.4] text-ink underline decoration-rule decoration-1 underline-offset-4 active:text-sindoor"
                  >
                    {s.heading}
                  </a>
                </li>
              ))}
              <li className="border-b border-rule">
                <a
                  href="#sources"
                  className="flex min-h-11 items-center py-2 text-[1rem] leading-[1.4] text-ink underline decoration-rule decoration-1 underline-offset-4 active:text-sindoor"
                >
                  {t.sources}
                </a>
              </li>
            </ol>
          </nav>

          {e.sections.map((s) => (
            <section key={s.id} id={s.id} className="mt-14 scroll-mt-16" aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`} className={H2} style={W700}>
                {s.heading}
              </h2>
              {s.body.map((b, i) => (
                <BlockView key={i} block={b} lang={lang} n={n} occasion={occasion} resolved={resolved} />
              ))}
            </section>
          ))}

          <section id="sources" className="mt-16 scroll-mt-16" aria-labelledby="sources-h">
            <h2 id="sources-h" className={H2} style={W700}>
              {t.sources}
            </h2>
            <p className="mt-4 text-sm leading-[1.7] text-ink2">{t.sourcesNote}</p>
            <ol className="mt-5 border-t border-rule">
              {cited.map(([id, num]) => {
                const src = doc.sources[id];
                if (!src) return null;
                return (
                  <li key={id} id={`source-${id}`} className="grid grid-cols-[2rem_1fr] gap-x-2 border-b border-rule py-3 text-sm leading-[1.6]">
                    <span className="text-ink2 tabular-nums">{num}.</span>
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {src.url ? (
                        <a
                          href={src.url}
                          rel="noopener"
                          className="font-bold text-ink underline decoration-rule decoration-1 underline-offset-4 active:text-sindoor"
                        >
                          {src.label}
                        </a>
                      ) : (
                        <span className="font-bold text-ink">{src.label}</span>
                      )}
                      {src.detail && <span className="block text-ink2">{src.detail}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    </article>
  );
}
