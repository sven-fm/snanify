import { Eczar_400Regular, Eczar_700Bold, Eczar_800ExtraBold } from "@expo-google-fonts/eczar";
import { MartelSans_400Regular, MartelSans_700Bold, MartelSans_800ExtraBold } from "@expo-google-fonts/martel-sans";
import type { GhatId } from "@/shared/app";

/* The files the sheet is drawn from: the two families under the names the
   painter asks for, and the six ghat plates (public/waters, copied in). */

export const PATRA_FONTS = {
  Eczar: [Eczar_400Regular, Eczar_700Bold, Eczar_800ExtraBold],
  "Martel Sans": [MartelSans_400Regular, MartelSans_700Bold, MartelSans_800ExtraBold],
};

export const GHAT_PLATES: Record<GhatId, number> = {
  "ganga-haridwar": require("../../assets/ghats/ganga-haridwar.webp"),
  "triveni-prayagraj": require("../../assets/ghats/triveni-prayagraj.webp"),
  "yamuna-mathura": require("../../assets/ghats/yamuna-mathura.webp"),
  "godavari-nashik": require("../../assets/ghats/godavari-nashik.webp"),
  "shipra-ujjain": require("../../assets/ghats/shipra-ujjain.webp"),
  "kaveri-talakaveri": require("../../assets/ghats/kaveri-talakaveri.webp"),
};
