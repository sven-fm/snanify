import { router } from "expo-router";
import { prayersFor, RIVERS, setupContent, type GhatId } from "@/shared/app";
import { ONBOARDING } from "~/copy/onboarding";
import { t, useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { useProfile } from "~/store/profile";
import { Frame } from "~/ui/Onboarding";

export default function WaterScreen() {
  const lang = useLang();
  const copy = t(ONBOARDING, lang);
  const water = useProfile((s) => s.water);
  const prayerId = useProfile((s) => s.prayerId);
  const update = useProfile((s) => s.update);

  const choose = (id: GhatId) => {
    // A prayer kept from another water stays only when this water offers it too.
    const keeps = prayerId !== null && prayersFor(id).some((p) => p.id === prayerId);
    update({ water: id, prayerId: keeps ? prayerId : null });
  };

  return (
    <Frame
      title={setupContent[lang].water.label}
      press={<Press label={copy.next} disabled={!water} onPress={() => router.push("/onboarding/sheet")} />}
    >
      {RIVERS.map((r) => (
        <Press
          key={r.slug}
          variant="choice"
          chosen={water === r.slug}
          label={`${r.river[lang]}, ${r.city[lang]}`}
          onPress={() => choose(r.slug as GhatId)}
        />
      ))}
    </Frame>
  );
}
