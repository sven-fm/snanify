import type { Lang } from "@/lib/locales";

/* ---------------------------------------------------------------------------
   The long read: the depth that sits on an occasion page, under its dates.

   Every paragraph names the sources it stands on, by id, and the ids resolve
   in the file's own `sources` map, which keeps each source as the research
   file gave it (docs/research/occasions/<slug>.md). A paragraph without a
   source is allowed in two places only: a "from our data" slot, which the
   page fills from the engine and the river series, and the closing line.
   tests/unit/longreads.test.ts holds all of this.

   An outcome word ("washes away", "moksha is granted") may appear only inside
   a sentence that names the text saying it: the paragraph's `attribution` is
   that name, and the test finds it in the same sentence.
   --------------------------------------------------------------------------- */

export interface Paragraph {
  readonly kind: "p";
  readonly text: string;
  /** Ids in the long read's `sources`. Empty only on the closing line. */
  readonly sources: readonly string[];
  /** The named text a sentence reports, where a sentence reports one. */
  readonly attribution?: string;
  /** The one quiet line the article ends on. */
  readonly close?: true;
}

export interface ListBlock {
  readonly kind: "list";
  readonly items: readonly string[];
  readonly sources: readonly string[];
}

/** "From our data": the windows for a handful of places, or the usual flow
    that week at each water that keeps the day. Filled at render time. */
export type DataSlotId = "windows" | "flow";

export interface DataSlot {
  readonly kind: "data";
  readonly slot: DataSlotId;
}

export type Block = Paragraph | ListBlock | DataSlot;

export interface LongReadSection {
  /** The anchor, stable across editions where the section exists in both. */
  readonly id: string;
  readonly heading: string;
  /** A heading that is a question people type, answered in full right under
      it. Only these go into the FAQPage node. */
  readonly question?: true;
  readonly body: readonly Block[];
}

export interface LongReadEdition {
  /** The search title: the year and the query form, under 60 characters. */
  readonly title: string;
  /** Under 155 characters: the date and the one fact that earns the click. */
  readonly description: string;
  /** One or two sentences under the contents. */
  readonly dek: string;
  readonly sections: readonly LongReadSection[];
}

export interface Source {
  readonly label: string;
  readonly detail?: string;
  readonly url?: string;
}

export type LongRead = {
  readonly slug: string;
  /** ISO dates, for the Article node. */
  readonly published: string;
  readonly modified: string;
  readonly sources: Readonly<Record<string, Source>>;
} & Readonly<Record<Lang, LongReadEdition>>;

/** Every word a reader reads in one edition: the dek, headings, paragraphs
    and list items. The data slots are the page's, not the writer's. */
export function editionText(e: LongReadEdition): string[] {
  const out: string[] = [e.dek];
  for (const s of e.sections) {
    out.push(s.heading);
    for (const b of s.body) {
      if (b.kind === "p") out.push(b.text);
      else if (b.kind === "list") out.push(...b.items);
    }
  }
  return out;
}

export function wordCount(e: LongReadEdition): number {
  return editionText(e)
    .join(" ")
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}
