import type { Lang } from "@/lib/locales";

/* The web's own lines in the sitting, where the app has none. Every other
   word of the snan is the app's (`sittingCopy`, `SNAN`). */

type SitCopy = {
  /** One quiet line when the phone kept the sound after a lock; a tap brings it back. */
  tapForSound: string;
  /** After the first mark, once: what the free app adds. */
  appNote: string;
  /** The store badge under it, to the app's smart link. */
  appBadge: string;
};

export const SIT_COPY = {
  en: {
    tapForSound: "Tap for sound",
    appNote: "The free Snanify app adds the full touch of the river and a bell at your hour.",
    appBadge: "Get the free app",
  },
  hi: {
    tapForSound: "आवाज़ के लिए छुइए",
    appNote: "मुफ़्त Snanify ऐप में नदी का पूरा स्पर्श है, और आपके समय पर घंटी।",
    appBadge: "मुफ़्त ऐप लीजिए",
  },
} satisfies Record<Lang, SitCopy>;
