import type { Lang } from "@/lib/locales";

/* The words that travel with the Patra, as the sender would say them to the
   family group: the morning and its day, the count from the second morning,
   one invitation, the link last. `{river}`, `{day}`, `{nth}` and `{link}` are
   filled at share. */

type ShareCopy = {
  /** The morning, when the entry names no day. */
  line: string;
  /** The morning on its tithi or occasion. */
  lineDay: string;
  /** From the second morning: `{nth}` as the seal counts it. */
  morning: string;
  invite: string;
};

export const SHARE = {
  en: {
    line: "I sat with the {river} from home this morning and made my sankalp.",
    lineDay: "I sat with the {river} from home this morning, on {day}, and made my sankalp.",
    morning: "My {nth} morning.",
    invite: "Sit with your own river tomorrow. The app is free: {link}",
  },
  hi: {
    line: "आज सुबह मैंने घर से {river} के साथ बैठकर अपना संकल्प लिया।",
    lineDay: "आज {day} की सुबह मैंने घर से {river} के साथ बैठकर अपना संकल्प लिया।",
    morning: "यह मेरी {nth} सुबह है।",
    invite: "कल आप भी अपनी नदी के साथ बैठिए। ऐप निःशुल्क है: {link}",
  },
} satisfies Record<Lang, ShareCopy>;
