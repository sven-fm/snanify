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
  /** Over the month grid: what a filled square is. */
  legend: string;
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
    stats: { mornings: "mornings", waters: "rivers", sent: "sent", inARow: "in a row" },
    weekdays: ["S", "M", "T", "W", "T", "F", "S"],
    month: "{month}: {n} mornings",
    monthOne: "{month}: 1 morning",
    empty: "Your first Sankalp Patra appears here after your first snan.",
    legend: "A red square is a morning you did your snan.",
    sent: "Sent",
    notSent: "Ready to send",
    send: "Send",
    sheet: {
      back: "Your Patras",
      yourWords: "Your sankalp",
      preparing: "Making your Sankalp Patra",
      drawFailed: "Go back and open this Sankalp Patra again.",
      missing: "Go back to Your Patras to see every morning kept on this phone.",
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
    legend: "लाल चौकोर वह सुबह है जब आपने स्नान किया।",
    sent: "भेजा गया",
    notSent: "भेजने के लिए तैयार",
    send: "भेजिए",
    sheet: {
      back: "आपके पत्र",
      yourWords: "आपका संकल्प",
      preparing: "आपका संकल्प पत्र बन रहा है",
      drawFailed: "वापस जाइए और यह संकल्प पत्र फिर खोलिए।",
      missing: "इस फ़ोन की हर सुबह देखने के लिए आपके पत्र पर लौटिए।",
    },
  },
} satisfies Record<Lang, PatrasCopy>;
