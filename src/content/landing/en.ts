/* ---------------------------------------------------------------------------
   The landing edition. English is the source locale: every other file in this
   directory is typed against `LandingCopy` below, so a key added here without a
   translation is a compile error, which is the point.

   The copy rules are in CLAUDE.md: plain sentences, a noun and a verb, one
   idea each, and never a negative construction.

   FIGURES. The reading is built in src/app/[lang]/page.tsx from the same
   snapshot /live uses; only templates live here, and a figure never goes in
   this file.

   THE SITE IS FREE. The welcome's seal and its three lines say so.
   --------------------------------------------------------------------------- */

import { operatorLine } from "@/content/operator";

export const en = {
  htmlLang: "en",
  dir: "ltr" as const,
  meta: {
    title: "Snanify, the river comes to you",
    description:
      "Sit three minutes with the river you grew up near, at the hour the panchang names. Six sacred rivers, live, with the muhurat for every day.",
  },
  /* The one line on the share card a chat app unfurls; see src/lib/site-card.ts. */
  share: "A digital snan. Three minutes with the river you grew up near, and a sheet to send home.",
  themeLabel: "Change theme",
  langLabel: "Language",
  nav: {
    rivers: "Sacred waters",
    muhurat: "Muhurat",
    cta: "Begin",
    menu: "Menu",
    profile: "Your account",
    snanSettings: "Your snan",
    signOut: "Sign out",
  },
  edition: "Samvat {samvat}",
  hero: {
    /* The owner's words (spec 6.1), all of it above the fold at 390 x 660 (a
       phone inside the Instagram browser), the press included. {river} is the
       landing's hero water, set in sindoor at render. */
    title: "Your {river} snan. From home.",
    band: "Takes just 3 minutes. Then share it with your family.",
    pitch: "Breathe with the river as it runs this morning. Make your sankalp.",
    push: "Do your first snan today!",
    ctaPrimary: "Start your snan now",
    card: {
      /* The reading under the river: the state and the gauge lead, the
         figure proves it (src/content/flow.ts). */
      muhurat: "Next muhurat",
      link: "See all six waters",
    },
  },
  rivers: {
    title: "Pick your river",
    lede: "The one you grew up near, or the one your family bathed in. Each has its own page, with today's flow and the ghat's calendar.",
  },
  /* The band that shows the sheet, straight under the hero: drawn from
     today's figure, for a family that does not exist, and labelled as a
     specimen on its face. It is what every snan leaves, so it comes before
     the figures and the six waters. */
  sheet: {
    title: "Send this morning home.",
    lede: "Every snan ends with a Sankalp Patra: your family's names, the river as it ran, the tithi and the hour. It opens ready for the family group.",
  },
  specimen: {
    label: "Specimen",
    alt: "A Sankalp Patra, as it arrives on a phone: two names, the Ganga at Haridwar, today's flow and rank.",
    caption: "A sheet as it arrives in a family group, drawn from the Ganga's own figure today.",
  },
  notFound: {
    code: "404",
    title: "This ghat has moved.",
    head: { title: "This {accent} has moved.", accent: "ghat" },
    lede: "The river moved, or the link did. The six waters are where they always were.",
    cta: "Back to the river",
  },
  footer: {
    tagline: "A digital snan for Indians everywhere.",
    cols: [
      { h: "Practice", links: ["The snan", "Settings", "Who we are"] },
      { h: "Reference", links: ["Panchang", "The rivers now", "Sacred waters", "Muhurat", "Questions"] },
      { h: "Legal", links: ["Privacy", "Terms"] },
    ],
    made: "Prayagraj and Berlin",
    rights: "© 2026 Snanify",
    operator: `Snanify is run by ${operatorLine("en")}.`,
  },
};

/** The shape every other locale in this directory is checked against. */
export type LandingCopy = typeof en;
