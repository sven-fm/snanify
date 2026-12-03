import { getLocales } from "expo-localization";
import type { Lang } from "@/shared/app";
import { useSettings } from "~/store/settings";

export type { Lang };

/** A Hindi phone gets Hindi; every other phone gets English. Only the first locale counts. */
export function deviceLang(locales: { languageCode: string | null }[]): Lang {
  return locales[0]?.languageCode === "hi" ? "hi" : "en";
}

/** The edition the app speaks: the settings override, else the phone. */
export function useLang(): Lang {
  const override = useSettings((s) => s.lang);
  return override ?? deviceLang(getLocales());
}

/** One entry from a copy table. */
export function t<K>(table: Record<Lang, K>, lang: Lang): K {
  return table[lang];
}
