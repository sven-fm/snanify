import { getLocales } from "expo-localization";
import type { Lang } from "@/shared/app";

export type { Lang };

/** A Hindi phone gets Hindi; every other phone gets English. Only the first locale counts. */
export function deviceLang(locales: { languageCode: string | null }[]): Lang {
  return locales[0]?.languageCode === "hi" ? "hi" : "en";
}

/** The edition the app speaks. The settings override joins here in Task 7. */
export function useLang(): Lang {
  return deviceLang(getLocales());
}

/** One entry from a copy table. */
export function t<K>(table: Record<Lang, K>, lang: Lang): K {
  return table[lang];
}
