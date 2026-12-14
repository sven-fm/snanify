"use client";


/* ---------------------------------------------------------------------------
   The moments worth counting.

   They are the funnel and nothing else: how many people finish setting up,
   how many begin a morning, how many finish one, how many keep their first,
   how many open the share sheet, and how many complete a share. Everything
   you would want to know about whether this product works is a ratio between
   two of these.

   NO PERSONAL DATA IN A PROPERTY, EVER. Not a name, not an email, not a
   sitting id, not a sankalp. The properties here are a water slug, an
   edition and a step, each one of the same handful of values for everybody. A
   product analytics event carrying somebody's identifier is a person followed
   around the funnel, which this file exists to avoid.

   Vercel Web Analytics is cookieless and does not follow anybody between
   sites, and it counts every reader. One of these moments is also told to
   the Meta Pixel, for readers Meta may measure (src/lib/meta.ts), so the ads
   can be judged on what people do after the click; the privacy page says
   so. The first morning kept in a browser is CompleteRegistration: on the
   free site, that is the sign-up.

   THE LIBRARY IS LOADED WHEN AN EVENT IS SENT, NOT WHEN THIS MODULE IS
   IMPORTED. Importing `@vercel/analytics` at the top of a client component
   made that component fail to hydrate: the sitting, of all pages, was being
   torn down and rebuilt in the browser roughly one load in three. A dynamic
   import inside the function means nothing is evaluated during the server
   render and nothing is in the bundle until somebody does something worth
   counting.
   --------------------------------------------------------------------------- */

export type Event =
  | "sign_in_view"
  | "setup_done"
  | "sitting_start"
  | "sitting_next"
  | "sitting_done"
  | "first_mark"
  | "share_open"
  | "share_done";

/** Values small enough and few enough that none of them identifies anybody. */
export type Props = {
  /** A water slug, one of six. */
  water?: string;
  /** "en" | "hi". */
  lang?: string;
  /** How the share went: "files", "link", "copied". */
  how?: string;
  /** The part "next" was pressed on: "reading" | "breath". */
  from?: string;
};

export function track(event: Event, props: Props = {}): void {
  const clean = Object.fromEntries(
    Object.entries(props).filter(([, v]) => typeof v === "string" && v.length > 0),
  );

  /* Fire and forget, and never awaited: measurement is not worth a millisecond
     in front of somebody who is mid practice, and a blocked analytics script
     is a normal state rather than a fault. */
  void import("@vercel/analytics")
    .then(({ track: send }) => send(event, clean as Record<string, string>))
    .catch(() => {});

  /* Meta's own names for the same moments. `window.fbq` exists only where the
     pixel was allowed to load, so everywhere else this is a no-op. */
  const meta = META_EVENTS[event];
  if (meta && typeof window !== "undefined" && window.fbq) window.fbq("track", meta, {});
}

/** The funnel moments Meta is told about, by Meta's standard event names. */
const META_EVENTS: Partial<Record<Event, string>> = {
  /* The first mark in a browser: on the free site, the first morning kept is the sign-up. */
  first_mark: "CompleteRegistration",
};
