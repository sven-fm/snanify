import { describe, expect, it } from "vitest";

import { LANGS } from "@/lib/locales";
import { occasionBySlug } from "@/content/muhurat";
import { LONGREADS, longReadFor } from "@/content/longreads";
import { editionText, wordCount, type LongRead } from "@/content/longreads/types";

/* ---------------------------------------------------------------------------
   The long reads on the occasion pages, held to the rules they are written
   under: both editions, 900 to 1,400 words each, every paragraph sourced, a
   title and a description that fit a search result, and no outcome claim in
   the site's own voice.
   --------------------------------------------------------------------------- */

const ALL = Object.values(LONGREADS).filter((x): x is LongRead => x !== undefined);

/** Outcome words. Allowed only in a sentence that names the text saying it. */
const OUTCOME = /guarantee|washes away|moksha is granted|पाप धुल|मोक्ष मिलता है/i;

const sentences = (text: string) => text.split(/(?<=[.!?।])\s+/);

describe("the long reads", () => {
  it("has the first two, and finds them by slug", () => {
    expect(longReadFor("vaikuntha-ekadashi-2026")?.slug).toBe("vaikuntha-ekadashi-2026");
    expect(longReadFor("makar-sankranti-2027")?.slug).toBe("makar-sankranti-2027");
    expect(longReadFor("no-such-day")).toBeUndefined();
  });

  for (const lr of ALL) {
    describe(lr.slug, () => {
      it("belongs to an occasion page", () => {
        expect(occasionBySlug(lr.slug)).toBeDefined();
      });

      it("is written in both languages, 900 to 1,400 words each", () => {
        for (const lang of LANGS) {
          const n = wordCount(lr[lang]);
          expect(n, `${lang}: ${n} words`).toBeGreaterThanOrEqual(900);
          expect(n, `${lang}: ${n} words`).toBeLessThanOrEqual(1400);
        }
      });

      it("has a title under 60 and a description under 155 characters", () => {
        for (const lang of LANGS) {
          expect(lr[lang].title.length, lr[lang].title).toBeLessThan(60);
          expect(lr[lang].description.length, lr[lang].description).toBeLessThan(155);
        }
      });

      it("sources every paragraph, and every source it names exists", () => {
        const missing: string[] = [];
        const bare: string[] = [];
        for (const lang of LANGS) {
          for (const s of lr[lang].sections) {
            for (const b of s.body) {
              if (b.kind === "data") continue;
              for (const id of b.sources) if (!lr.sources[id]) missing.push(`${lang}/${s.id}: ${id}`);
              const closing = b.kind === "p" && b.close === true;
              if (b.sources.length === 0 && !closing) bare.push(`${lang}/${s.id}`);
            }
          }
        }
        expect(missing).toEqual([]);
        expect(bare).toEqual([]);
      });

      it("ends each edition on one closing line, and has only one", () => {
        for (const lang of LANGS) {
          const blocks = lr[lang].sections.flatMap((s) => s.body);
          const closes = blocks.filter((b) => b.kind === "p" && b.close);
          expect(closes).toHaveLength(1);
          expect(blocks[blocks.length - 1]).toBe(closes[0]);
        }
      });

      it("keeps section ids unique and usable as anchors", () => {
        for (const lang of LANGS) {
          const ids = lr[lang].sections.map((s) => s.id);
          expect(new Set(ids).size).toBe(ids.length);
          for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
        }
      });

      it("writes no em dash anywhere", () => {
        expect(JSON.stringify(lr).includes("—")).toBe(false);
      });

      it("states no outcome in its own voice", () => {
        const slips: string[] = [];
        for (const lang of LANGS) {
          const e = lr[lang];
          const lines = [e.title, e.description, ...editionText(e)];
          for (const s of e.sections) {
            for (const b of s.body) {
              if (b.kind !== "p" || !b.attribution) continue;
              /* An attributed paragraph: each outcome sentence names its text. */
              for (const sentence of sentences(b.text)) {
                if (OUTCOME.test(sentence) && !sentence.includes(b.attribution)) slips.push(`${lang}: ${sentence}`);
              }
            }
          }
          const attributed = new Set(
            e.sections.flatMap((s) => s.body).filter((b) => b.kind === "p" && b.attribution).map((b) => (b.kind === "p" ? b.text : "")),
          );
          for (const line of lines) {
            if (attributed.has(line)) continue;
            for (const sentence of sentences(line)) if (OUTCOME.test(sentence)) slips.push(`${lang}: ${sentence}`);
          }
        }
        expect(slips).toEqual([]);
      });
    });
  }

  it("catches an outcome claim, and lets an attributed one through", () => {
    expect(OUTCOME.test("The bath washes away every sin.")).toBe(true);
    expect(OUTCOME.test("स्नान से पाप धुल जाते हैं।")).toBe(true);
    const para = { text: "The Padma Purana says the bath washes away sin.", attribution: "Padma Purana" };
    expect(sentences(para.text).every((s) => !OUTCOME.test(s) || s.includes(para.attribution))).toBe(true);
  });
});
