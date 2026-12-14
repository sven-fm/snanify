import type { Lang } from "@/lib/locales";

/* ---------------------------------------------------------------------------
   Copy for the two Clerk screens. The account page they lead to speaks
   src/content/web/account.ts.

   These are the plainest pages on the site. On the free site a sign-in is
   for the account somebody kept before: the sheets they sent and the sheet
   they saved. Short lines, and every button says what it does.
   --------------------------------------------------------------------------- */

const en = {
  signIn: {
    meta: "Sign in | Snanify",
    title: "Sign in",
    description: "Sign in to Snanify with Google or a link to your email, and find every sheet you kept.",
    /* Above the card: what signing in is for. */
    next: "Sign in to find the sheets you kept and to bring your saved sheet to this phone.",
    lede: "Google, or a link sent to your email. This one screen signs you in.",
  },
  signUp: {
    meta: "Create your account | Snanify",
    title: "Create your account",
    lede: "Use Google, or a link sent to your email. It takes a moment.",
  },
};

const hi = {
  signIn: {
    meta: "प्रवेश कीजिए | Snanify",
    title: "प्रवेश कीजिए",
    description: "गूगल से या ईमेल पर भेजी गई कड़ी से Snanify में प्रवेश कीजिए, और अपने रखे हर पत्र तक पहुँचिए।",
    next: "प्रवेश कीजिए, अपने रखे पत्र देखने के लिए और अपना सहेजा पत्र इस फ़ोन पर लाने के लिए।",
    lede: "गूगल से, या आपके ईमेल पर भेजी गई कड़ी से। यही स्क्रीन आपको प्रवेश कराती है।",
  },
  signUp: {
    meta: "अपना खाता बनाइए | Snanify",
    title: "अपना खाता बनाइए",
    lede: "गूगल से, या आपके ईमेल पर भेजी गई कड़ी से। एक क्षण लगता है।",
  },
};

export const accountContent = { en, hi } satisfies Record<Lang, typeof en>;
