/* The four steps of setting up the sheet, in the order the screens come. */

export type SetupStep = "place" | "water" | "sheet" | "sankalp";

/** The steps in the order the screens come. */
export const SETUP_STEPS: readonly SetupStep[] = ["place", "water", "sheet", "sankalp"];
