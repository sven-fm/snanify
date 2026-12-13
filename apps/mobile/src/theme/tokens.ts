import { useColorScheme } from "react-native";
import { GAUGE_FILLS, NIGHT_RIVER, PALETTE } from "@/shared/app";

export type Scheme = "light" | "dark";

export type Tokens = {
  paper: string;
  paper2: string;
  paper3: string;
  ink: string;
  ink2: string;
  sindoor: string;
  marigold: string;
  haldi: string;
  teal: string;
  maroon: string;
  rule: string;
  wall: string;
  /** Ink on marigold: the day ink in both schemes, as --on-marigold on the site. */
  onMarigold: string;
  gauge: readonly string[];
  nightRiver: typeof NIGHT_RIVER;
};

/** The palette for one scheme, every colour from the site's own PALETTE. */
export function tokens(scheme: Scheme): Tokens {
  const p = scheme === "dark" ? PALETTE.night : PALETTE.day;
  return {
    ...p,
    onMarigold: PALETTE.day.ink,
    gauge: scheme === "dark" ? GAUGE_FILLS.night : GAUGE_FILLS.day,
    nightRiver: NIGHT_RIVER,
  };
}

const LIGHT = tokens("light");
const DARK = tokens("dark");

/** The tokens for the app's scheme: the phone's own, or day or night as chosen in Settings. */
export function useTokens(): Tokens {
  return useColorScheme() === "dark" ? DARK : LIGHT;
}
