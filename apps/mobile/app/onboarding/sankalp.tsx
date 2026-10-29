import { router } from "expo-router";
import { useState } from "react";
import { LIMITS, setupContent } from "@/shared/app";
import { ONBOARDING } from "~/copy/onboarding";
import { SNAN } from "~/copy/snan";
import { t, useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { saveEdit, useSetupMode, useSheet } from "~/setup/sheet";
import { cleanSankalp, useProfile } from "~/store/profile";
import { trackOnce } from "~/track/track";
import { Field, Frame, Small } from "~/ui/Onboarding";

/** Which line is chosen: one of the three examples, or the person's own words. */
type Choice = number | "own" | null;

export default function SankalpScreen() {
  const lang = useLang();
  const mode = useSetupMode();
  const copy = t(ONBOARDING, lang);
  const setup = setupContent[lang].sankalp;
  const update = useProfile((s) => s.update);
  const kept = useSheet((s) => s.sankalp);
  // An edit opens on the words already kept: one of the examples, or the person's own.
  const keptExample = (setup.examples as readonly string[]).indexOf(kept);
  // Held here until Begin: the store's sankalp completes setup, which leaves first open.
  const [choice, setChoice] = useState<Choice>(kept ? (keptExample >= 0 ? keptExample : "own") : null);
  const [own, setOwn] = useState(kept && keptExample < 0 ? kept : "");

  const sankalp = cleanSankalp(choice === "own" ? own : choice !== null ? setup.examples[choice] : "");

  const begin = () => {
    update({ sankalp });
    const water = useProfile.getState().water;
    trackOnce("setup_done", water ? { water } : undefined);
    // The guard opens the app on the next render; the sitting goes on top of the Snan tab.
    setTimeout(() => router.push("/sitting"), 0);
  };

  const save = () => {
    if (saveEdit(sankalp)) router.dismissTo("/");
  };

  return (
    <Frame
      step="sankalp"
      title={copy.sankalp.title}
      hint={setup.hint}
      press={
        mode === "edit" ? (
          <Press label={SNAN[lang].save} disabled={!sankalp} onPress={save} />
        ) : (
          <Press label={copy.sankalp.begin} disabled={!sankalp} onPress={begin} />
        )
      }
    >
      {setup.examples.map((line, i) => (
        <Press key={line} variant="choice" chosen={choice === i} label={line} onPress={() => setChoice(i)} />
      ))}
      <Press variant="choice" chosen={choice === "own"} label={copy.sankalp.writeOwn} onPress={() => setChoice("own")} />
      {choice === "own" ? (
        <>
          <Field
            autoFocus
            value={own}
            onChangeText={setOwn}
            placeholder={setup.placeholder}
            maxLength={LIMITS.sankalpChars}
            multiline
            accessibilityLabel={setup.label}
            style={{ minHeight: 96, textAlignVertical: "top" }}
          />
          <Small>{setup.remaining.replace("{n}", String(LIMITS.sankalpChars - own.length))}</Small>
        </>
      ) : null}
    </Frame>
  );
}
