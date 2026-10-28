import type { Lang } from "@/shared/app";

/* The one line that travels with the Patra. One sentence about the morning,
   one invitation, the link last. `{river}` and `{link}` are filled at share. */

type ShareCopy = { line: string };

export const SHARE = {
  en: {
    line: "I sat with the {river} this morning and made my sankalp. Sit with your own river: {link}",
  },
  hi: {
    line: "आज सुबह मैंने {river} के साथ बैठकर अपना संकल्प लिया। आप भी अपनी नदी के साथ बैठिए: {link}",
  },
} satisfies Record<Lang, ShareCopy>;
