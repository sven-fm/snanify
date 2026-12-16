import { skyClock, type SkyClock } from "@/shared/app";
import { useLang } from "~/i18n/lang";
import { phoneZone } from "~/sitting/useSitting";
import { useProfile } from "./profile";

/** The clock the sky is said on: the chosen city's where the phone keeps another, else the phone's own. */
export function useSkyClock(now: Date): SkyClock {
  const place = useProfile((s) => s.place);
  const lang = useLang();
  return skyClock(place, phoneZone(), now, lang);
}
