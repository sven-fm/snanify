/* Whether the free Snanify app can be installed from both stores. While it is
   false the site offers the app nowhere: no line after the mark, no badge, no
   "get the app". The owner flips it to true when both the App Store and the
   Google Play listings are public. */

export const STORES_LIVE = false;

/** The one line about the app after the first mark, once, and only once the stores are live. */
export function showsAppNote(alreadyShown: boolean, live: boolean = STORES_LIVE): boolean {
  return live && !alreadyShown;
}
