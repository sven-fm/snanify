import type { Lang } from "@/lib/locales";
import { localeDef } from "@/lib/locales";
import { organizationRef, publicUrl, type JsonLdNode } from "@/components/StructuredData";
import type { LongRead } from "@/content/longreads/types";

/* ---------------------------------------------------------------------------
   The long read for a crawler: one Article node, and a FAQPage node holding
   only the sections whose heading is a question people type and whose answer
   is printed in full right under it. Nothing here that the page itself does
   not show.
   --------------------------------------------------------------------------- */

export function longReadArticle(lang: Lang, path: string, doc: LongRead): JsonLdNode {
  const url = publicUrl(lang, path);
  const e = doc[lang];
  return {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: e.title,
    description: e.description,
    inLanguage: localeDef(lang).tag,
    datePublished: doc.published,
    dateModified: doc.modified,
    author: organizationRef(),
    publisher: organizationRef(),
    mainEntityOfPage: { "@id": `${url}#webpage` },
    about: { "@id": `${url}#occasion` },
    url,
    citation: Object.values(doc.sources)
      .map((s) => s.url)
      .filter((u): u is string => typeof u === "string"),
  };
}

export function longReadFaq(lang: Lang, path: string, doc: LongRead): JsonLdNode | null {
  const url = publicUrl(lang, path);
  const tag = localeDef(lang).tag;
  const questions = doc[lang].sections
    .filter((s) => s.question)
    .map((s) => ({
      "@type": "Question",
      "@id": `${url}#${s.id}`,
      name: s.heading,
      inLanguage: tag,
      answerCount: 1,
      acceptedAnswer: {
        "@type": "Answer",
        inLanguage: tag,
        text: s.body
          .flatMap((b) => (b.kind === "p" && !b.close ? [b.text] : b.kind === "list" ? b.items : []))
          .join(" "),
      },
    }));
  if (questions.length === 0) return null;
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    inLanguage: tag,
    isPartOf: { "@id": `${url}#webpage` },
    mainEntity: questions,
  };
}
