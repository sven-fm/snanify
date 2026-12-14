/* The files the app keeps in its documents folder (the sheets, their
   thumbnails, the portrait), as the stores hold them: a name relative to the
   folder, such as "patras/2026-10-28.png". iOS moves the app's container on an
   update or a restore, so an absolute path saved last month points nowhere
   today; the name resolves against today's folder at the moment it is used.
   The website keeps the same names as keys in IndexedDB.

   A value with a scheme of its own (the web build's blob: portrait, a
   download's https:) is used as it stands. The phone's file calls stay in
   apps/mobile/src/store/kept.ts. */

/** The kept file's name as the stores hold it. */
export type KeptName = string;

/** A day's sheet. */
export function sheetName(day: string): KeptName {
  return `patras/${day}.png`;
}

/** A day's thumbnail, kept beside its sheet for the Patras tab. */
export function thumbName(day: string): KeptName {
  return `patras/${day}.thumb.png`;
}

/** A portrait kept at this moment. */
export function portraitName(at = Date.now()): KeptName {
  return `portrait-${at}.jpg`;
}

function base(uri: string): string {
  const path = uri.split(/[?#]/)[0];
  return path.slice(path.lastIndexOf("/") + 1);
}

/**
 * An older store's absolute file path as the name it now holds. A sheet keeps
 * its folder, a portrait sits at the top. Anything else passes unchanged.
 */
export function migrateSheetUri(uri: string | null): KeptName | null {
  if (!uri || !uri.startsWith("file:")) return uri;
  return `patras/${base(uri)}`;
}

export function migratePortraitUri(uri: string | null): KeptName | null {
  if (!uri || !uri.startsWith("file:")) return uri;
  return base(uri);
}
