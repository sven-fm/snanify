import type { Lang } from "@/lib/locales";

/* The web's own lines around the Sankalp Patra: what the browser adds where
   the app has no line (the press label is SNAN.share, the sheet's words are
   PATRA, the line that travels is SHARE). `{date}` is filled at render. */

type SheetCopy = {
  /** The image's alt text. */
  alt: string;
  /** The live specimen's alt text in the setup. */
  specimenAlt: string;
  /** While the sheet is drawn. */
  drawing: string;
  /** Where the browser takes no file: the marigold link to WhatsApp with the line. */
  whatsapp: string;
  /** The quiet press under it. */
  save: string;
  /** The one line between them. */
  fallback: string;
  /** The line's last sentence while the stores are closed (src/lib/stores-live.ts), in place of SHARE.invite. */
  invite: string;
};

export const SHEET_COPY = {
  en: {
    alt: "Your Sankalp Patra, {date}",
    specimenAlt: "Your Sankalp Patra as it looks this morning",
    drawing: "Drawing your sheet",
    whatsapp: "Send on WhatsApp",
    save: "Save image",
    fallback: "Save the image, then send it with the line.",
    invite: "Sit with your own river tomorrow. Snanify is free: {link}",
  },
  hi: {
    alt: "आपका संकल्प पत्र, {date}",
    specimenAlt: "आज सुबह आपका संकल्प पत्र",
    drawing: "आपका पत्र बन रहा है",
    whatsapp: "WhatsApp पर भेजिए",
    save: "चित्र सहेजिए",
    fallback: "चित्र सहेजिए, फिर पंक्ति के साथ भेजिए।",
    invite: "कल आप भी अपनी नदी के साथ बैठिए। Snanify निःशुल्क है: {link}",
  },
} satisfies Record<Lang, SheetCopy>;
