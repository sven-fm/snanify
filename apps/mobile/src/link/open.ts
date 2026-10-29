/* Where a link opens inside the app. The share link https://www.snanify.com/a
   (and /hi/a) reaches the app as a Universal Link or an App Link when the app
   is installed; it lands on the Snan tab. The router sees every other path as
   it came. A plain match, because React Native's URL lacks the parts this needs. */

const SHARE_LINK = /^(?:https:\/\/www\.snanify\.com)?\/(?:hi\/)?a\/?(?:[?#].*)?$/;

/** The app path a system link opens: "/" for the share link, the path itself otherwise. */
export function appPathFor(path: string): string {
  return SHARE_LINK.test(path) ? "/" : path;
}
