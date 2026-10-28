import { Eczar_700Bold, Eczar_800ExtraBold } from "@expo-google-fonts/eczar";
import {
  MartelSans_400Regular,
  MartelSans_700Bold,
  MartelSans_800ExtraBold,
} from "@expo-google-fonts/martel-sans";

/** The family names to set in a style. Eczar for display, Martel Sans for text. */
export const FONTS = {
  display: "Eczar_800ExtraBold",
  displayBold: "Eczar_700Bold",
  text: "MartelSans_400Regular",
  textBold: "MartelSans_700Bold",
  textHeavy: "MartelSans_800ExtraBold",
} as const;

/** The files behind those names, for useFonts in the root layout. */
export const FONT_FILES = {
  Eczar_800ExtraBold,
  Eczar_700Bold,
  MartelSans_400Regular,
  MartelSans_700Bold,
  MartelSans_800ExtraBold,
};
