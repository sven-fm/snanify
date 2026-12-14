import { File, Paths } from "expo-file-system";
import type { KeptName } from "@/shared/app";

/* The files the app keeps in its documents folder (the sheets, their
   thumbnails, the portrait), as the stores hold them: a name relative to the
   folder, such as "patras/2026-10-28.png". iOS moves the app's container on an
   update or a restore, so an absolute path saved last month points nowhere
   today; the name resolves against today's folder at the moment it is used.

   A value with a scheme of its own (the web build's blob: portrait, a
   download's https:) is used as it stands.

   The names and their migration moved to src/lib/local/kept-names.ts, one
   definition for the phone and the site; the files themselves stay here. */

export {
  sheetName,
  thumbName,
  portraitName,
  migrateSheetUri,
  migratePortraitUri,
  type KeptName,
} from "@/shared/app";

const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/** The file for a kept name in today's documents folder. */
export function keptFile(name: KeptName): File {
  return SCHEME.test(name) ? new File(name) : new File(Paths.document, name);
}

/** The uri to open a kept name with, resolved now. */
export function keptUri(name: KeptName | null): string | null {
  if (!name) return null;
  if (SCHEME.test(name)) return name;
  try {
    return keptFile(name).uri;
  } catch {
    return null;
  }
}

/** True when the kept file is on the phone. A value with a scheme other than file: is taken as present. */
export function keptExists(name: KeptName | null): boolean {
  if (!name) return false;
  if (SCHEME.test(name) && !name.startsWith("file:")) return true;
  try {
    return keptFile(name).exists;
  } catch {
    return false;
  }
}

/** The kept uri when its file is on the phone, else null. */
export function presentUri(name: KeptName | null): string | null {
  return keptExists(name) ? keptUri(name) : null;
}
