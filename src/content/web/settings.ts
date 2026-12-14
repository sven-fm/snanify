import type { Lang } from "@/lib/locales";

/* The web's own lines on /start and /settings, where the app has none. The
   steps speak ONBOARDING and setupContent; Settings speaks SNAN.settings and
   SITTING_SOUND. */

type SettingsCopy = {
  meta: { title: string; description: string };
  /** The account block: its label and the row that opens it. */
  account: { label: string; link: string };
  /** Said once, where this browser keeps the snan for the visit only (private mode, full storage). */
  visitOnly: string;
  /** The privacy row's link text. */
  privacyLink: string;
  /** While the photograph is cut and kept. */
  photoWorking: string;
  /** The first theme and language choices, in place of the app's "Follow the phone". */
  followDeviceScheme: string;
  followDeviceLanguage: string;
};

export const SETTINGS_COPY = {
  en: {
    meta: {
      title: "Settings | Snanify",
      description: "Day or night, your language, the sound and your sheet.",
    },
    account: { label: "Your account", link: "Keep your mornings" },
    visitOnly: "This browser keeps your snan for this visit only.",
    privacyLink: "snanify.com/privacy",
    photoWorking: "Placing your photograph",
    followDeviceScheme: "Follow the device",
    followDeviceLanguage: "Follow the device",
  },
  hi: {
    meta: {
      title: "सेटिंग्स | Snanify",
      description: "दिन या रात, आपकी भाषा, ध्वनि और आपका पत्र।",
    },
    account: { label: "आपका खाता", link: "अपनी सुबहें सहेजिए" },
    visitOnly: "यह ब्राउज़र आपका स्नान सिर्फ़ इसी बार के लिए रखता है।",
    privacyLink: "snanify.com/privacy",
    photoWorking: "आपकी फ़ोटो लग रही है",
    followDeviceScheme: "डिवाइस के अनुसार",
    followDeviceLanguage: "डिवाइस की भाषा",
  },
} satisfies Record<Lang, SettingsCopy>;
