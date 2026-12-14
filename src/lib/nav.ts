import { localePath, stripLocale, type Lang } from "@/lib/locales";
import type { TabKey } from "@/content/app";

export type NavItem = { href: string; label: string };

/**
 * One source of truth for site navigation. Pages were each hand-building their
 * own header links, which drifts the moment a route is renamed.
 */
const LABELS = {
  rivers: {
    en: "Sacred waters",
    hi: "पवित्र जल",
  },
  snan: {
    en: "The snan",
    hi: "स्नान",
  },
  muhurat: {
    en: "Muhurat",
    hi: "मुहूर्त",
  },
  faq: {
    en: "Questions",
    hi: "प्रश्न",
  },
  settings: {
    en: "Settings",
    hi: "सेटिंग्स",
  },
  live: {
    en: "The rivers now",
    hi: "अभी की नदियाँ",
  },
  panchang: {
    en: "Panchang",
    hi: "पंचांग",
  },
  calendar: {
    en: "Snan dates",
    hi: "स्नान तिथियाँ",
  },
  about: {
    en: "Who we are",
    hi: "हम कौन हैं",
  },
} satisfies Record<string, Record<Lang, string>>;

export type NavKey = keyof typeof LABELS;

export function navLabel(lang: Lang, key: NavKey): string {
  return LABELS[key][lang];
}

const PATHS: Record<NavKey, string> = {
  settings: "/settings",
  rivers: "/rivers",
  snan: "/",
  muhurat: "/muhurat",
  faq: "/faq",
  live: "/live",
  panchang: "/panchang",
  calendar: "/calendar",
  about: "/about",
};

export function navItem(lang: Lang, key: NavKey): NavItem {
  return { href: localePath(lang, PATHS[key]), label: navLabel(lang, key) };
}

/** The header set, identical on every page so the site reads as one place. */
export function primaryNav(lang: Lang): NavItem[] {
  return (["snan", "panchang", "live", "rivers", "muhurat", "faq"] as NavKey[]).map((k) => navItem(lang, k));
}

/** Where the primary CTA goes, from every page: the Snan tab. */
export function ctaHref(lang: Lang): string {
  return localePath(lang, "/");
}

/**
 * "Sit at this water", from a river's own page and its card on /rivers: the
 * sitting, with the water carried through. Somebody not yet set up is sent on
 * to /start with that water chosen.
 */
export function snanHereHref(lang: Lang, water: string): string {
  return `${localePath(lang, "/sit")}?water=${encodeURIComponent(water)}`;
}

/* --- The four tabs, the app's Nav C ---------------------------------------- */

/** The app's tabs, in its order. The route file names are the keys. */
export const TAB_KEYS: readonly TabKey[] = ["index", "muhurat", "rivers", "patras"];

const TAB_PATHS: Record<TabKey, string> = {
  index: "/",
  muhurat: "/muhurat",
  rivers: "/rivers",
  patras: "/patras",
};

export function tabHref(lang: Lang, tab: TabKey): string {
  return localePath(lang, TAB_PATHS[tab]);
}

/** True when `path` is `root` or sits under it. */
function under(path: string, root: string): boolean {
  return path === root || path.startsWith(`${root}/`);
}

/**
 * The tab a public path belongs to, in either edition. The panchang and the
 * settings open from the Snan tab, the Kumbh from Muhurat and the live board
 * from Rivers, so the block stays where the person came from. Anything else
 * (the questions, the legal pages) lights no tab.
 */
export function tabFor(pathname: string): TabKey | null {
  const raw = stripLocale(pathname.split(/[?#]/)[0]);
  const path = raw.length > 1 && raw.endsWith("/") ? raw.slice(0, -1) : raw;
  if (path === "/" || under(path, "/panchang") || under(path, "/settings")) return "index";
  if (under(path, "/muhurat") || under(path, "/kumbh")) return "muhurat";
  if (under(path, "/rivers") || under(path, "/live")) return "rivers";
  if (under(path, "/patras")) return "patras";
  return null;
}

/** The sitting and the onboarding take the whole screen: the bar stands down. */
export function hidesTabBar(pathname: string): boolean {
  const path = stripLocale(pathname.split(/[?#]/)[0]);
  return under(path, "/sit") || under(path, "/start");
}
