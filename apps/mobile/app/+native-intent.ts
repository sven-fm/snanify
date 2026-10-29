import { appPathFor } from "~/link/open";

/* Expo Router asks this file where a link from outside the app should go. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  return appPathFor(path);
}
