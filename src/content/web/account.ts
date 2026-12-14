import type { Lang } from "@/lib/locales";

/* The web's own lines on /settings/account, the one page that reads a
   session. On the free site an account is the one somebody kept before 14
   December 2026: it holds the sheets they sent, still at their links, and the
   sheet they saved, which this page brings into the browser. Plain lines;
   every button says what it does. */

type AccountCopy = {
  meta: { title: string; description: string };
  /** The capitals headline: `{accent}` is set in sindoor. */
  head: { title: string; accent: string; plain: string };
  /** Signed out: one line and the sign-in press. */
  signedOut: { body: string; cta: string };
  sheets: { heading: string; empty: string };
  saved: { heading: string; body: string; cta: string; working: string; failed: string };
  reminder: { heading: string; toggle: string; save: string; off: string };
  remove: { heading: string; body: string; placeholder: string; cta: string; misstyped: string };
  signOut: string;
};

export const ACCOUNT_COPY = {
  en: {
    meta: {
      title: "Your account | Snanify",
      description: "The sheets you kept with your account, your saved sheet and your morning email.",
    },
    head: { title: "Your {accent}", accent: "account", plain: "The sheets you kept, and the sheet you saved." },
    signedOut: {
      body: "Kept an account before? Sign in to find every sheet you sent and to bring your saved sheet to this browser.",
      cta: "Keep your mornings safe",
    },
    sheets: {
      heading: "Your sheets",
      empty: "The sheets you keep from today live on the Patras tab.",
    },
    saved: {
      heading: "Your saved sheet",
      body: "Bring your water, your names, your prayer and your sankalp to this browser. You choose your place, and the sheet is ready.",
      cta: "Use my saved sheet here",
      working: "Bringing your sheet here",
      failed: "Your sheet stayed on the server. Try again in a moment.",
    },
    reminder: {
      heading: "Morning email",
      toggle: "Send me the morning email at this hour",
      save: "Save",
      off: "Your morning email is off.",
    },
    remove: {
      heading: "Delete your account",
      body: "This removes your account, your sheets and your photograph from our servers. Links you have already sent stop working. This browser keeps its own copy. Type delete to confirm.",
      placeholder: "delete",
      cta: "Delete my account",
      misstyped: "Type the word delete to confirm.",
    },
    signOut: "Sign out",
  },
  hi: {
    meta: {
      title: "आपका खाता | Snanify",
      description: "आपके खाते में रखे पत्र, आपका सहेजा पत्र और आपका सुबह का ईमेल।",
    },
    head: { title: "आपका {accent}", accent: "खाता", plain: "आपके रखे पत्र, और आपका सहेजा पत्र।" },
    signedOut: {
      body: "पहले खाता बनाया था? प्रवेश कीजिए, अपना भेजा हर पत्र देखने के लिए और अपना सहेजा पत्र इस ब्राउज़र में लाने के लिए।",
      cta: "अपनी सुबहें सहेजिए",
    },
    sheets: {
      heading: "आपके पत्र",
      empty: "आज से रखे पत्र पत्र टैब में रहते हैं।",
    },
    saved: {
      heading: "आपका सहेजा पत्र",
      body: "अपना जल, अपने नाम, अपनी प्रार्थना और अपना संकल्प इस ब्राउज़र में लाइए। आप अपना स्थान चुनिए, और पत्र तैयार है।",
      cta: "मेरा सहेजा पत्र यहाँ लाइए",
      working: "आपका पत्र आ रहा है",
      failed: "आपका पत्र सर्वर पर ही रहा। एक क्षण बाद फिर कोशिश कीजिए।",
    },
    reminder: {
      heading: "सुबह का ईमेल",
      toggle: "इस घड़ी पर मुझे सुबह का ईमेल भेजिए",
      save: "सहेजिए",
      off: "आपका सुबह का ईमेल बंद है।",
    },
    remove: {
      heading: "अपना खाता मिटाइए",
      body: "इससे आपका खाता, आपके पत्र और आपका चित्र हमारे सर्वर से हट जाते हैं। जो कड़ियाँ आपने भेजी हैं, वे काम करना बंद कर देंगी। इस ब्राउज़र में उसकी अपनी प्रति रहती है। पुष्टि के लिए delete लिखिए।",
      placeholder: "delete",
      cta: "मेरा खाता मिटाइए",
      misstyped: "पुष्टि के लिए delete शब्द लिखिए।",
    },
    signOut: "बाहर निकलिए",
  },
} satisfies Record<Lang, AccountCopy>;
