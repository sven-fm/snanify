import type { Lang } from "@/lib/locales";

/* The company that runs Snanify, as its D-U-N-S record holds it. The footer,
   /privacy and /terms print it; the app stores check the site against it. */

export const OPERATOR = {
  name: "Newconic Ventures UG (haftungsbeschränkt)",
  street: "Ernst-Thälmann-Str. 24",
  town: "14532 Kleinmachnow",
  country: { en: "Germany", hi: "जर्मनी" } satisfies Record<Lang, string>,
  email: "hello@snanify.com",
};

/** The name and the full address on one line. */
export function operatorLine(lang: Lang): string {
  return `${OPERATOR.name}, ${OPERATOR.street}, ${OPERATOR.town}, ${OPERATOR.country[lang]}`;
}
