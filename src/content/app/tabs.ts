import type { Lang } from "@/lib/locales";

export type TabKey = "index" | "muhurat" | "rivers" | "patras";

/** The four tabs, named in each edition. The route file names are the keys. */
export const TABS = {
  en: { index: "Snan", muhurat: "Muhurat", rivers: "Rivers", patras: "Patras" },
  hi: { index: "स्नान", muhurat: "मुहूर्त", rivers: "नदियाँ", patras: "पत्र" },
} satisfies Record<Lang, Record<TabKey, string>>;
