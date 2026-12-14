import type { Lang } from "@/lib/locales";

/* The Patras tab and a sheet's own screen. `{n}` is a count of mornings. */

type PatrasCopy = {
  account: {
    /** "Keep your {n} mornings safe." */
    title: string;
    titleOne: string;
    line: string;
    apple: string;
    google: string;
    email: string;
  };
  /** The fourth cell, from two mornings in a row. */
  stats: { mornings: string; waters: string; sent: string; inARow: string };
  /** Weekday initials, Sunday first, under the week and over the month. */
  weekdays: readonly [string, string, string, string, string, string, string];
  /** The month grid's spoken label: `{month}` its name, `{n}` the mornings in it. */
  month: string;
  monthOne: string;
  empty: string;
  sent: string;
  notSent: string;
  send: string;
  sheet: {
    back: string;
    yourWords: string;
    preparing: string;
    /** Where the image sits when the draw stopped. */
    drawFailed: string;
    missing: string;
  };
};

export const PATRAS = {
  en: {
    account: {
      title: "Keep your {n} mornings safe.",
      titleOne: "Keep your morning safe.",
      line: "Your Patras live on this phone. Save them, and they follow you to the next one.",
      apple: "Apple",
      google: "Google",
      email: "Email",
    },
    stats: { mornings: "mornings", waters: "rivers", sent: "sent home", inARow: "in a row" },
    weekdays: ["S", "M", "T", "W", "T", "F", "S"],
    month: "{month}: {n} mornings",
    monthOne: "{month}: 1 morning",
    empty: "Your first Sankalp Patra appears here after your first snan.",
    sent: "Sent",
    notSent: "Ready to send",
    send: "Send",
    sheet: {
      back: "Your Patras",
      yourWords: "Your sankalp",
      preparing: "Drawing your sheet",
      drawFailed: "Your sheet draws again when you reopen this page.",
      missing: "Every morning this phone keeps waits in Your Patras.",
    },
  },
  hi: {
    account: {
      title: "अपनी {n} सुबहें सुरक्षित रखिए।",
      titleOne: "अपनी सुबह सुरक्षित रखिए।",
      line: "आपके पत्र इसी फ़ोन में हैं। इन्हें सहेजिए, तो ये अगले फ़ोन में भी आपके साथ चलेंगे।",
      apple: "Apple",
      google: "Google",
      email: "ईमेल",
    },
    stats: { mornings: "सुबहें", waters: "नदियाँ", sent: "भेजे गए", inARow: "लगातार" },
    weekdays: ["र", "सो", "मं", "बु", "गु", "शु", "श"],
    month: "{month}: {n} सुबहें",
    monthOne: "{month}: 1 सुबह",
    empty: "पहले स्नान के बाद आपका पहला संकल्प पत्र यहाँ आएगा।",
    sent: "भेजा गया",
    notSent: "भेजने के लिए तैयार",
    send: "भेजिए",
    sheet: {
      back: "आपके पत्र",
      yourWords: "आपका संकल्प",
      preparing: "आपका पत्र बन रहा है",
      drawFailed: "यह पृष्ठ दोबारा खोलने पर आपका पत्र फिर बनेगा।",
      missing: "इस फ़ोन की हर सुबह आपके पत्र में रखी है।",
    },
  },
} satisfies Record<Lang, PatrasCopy>;
