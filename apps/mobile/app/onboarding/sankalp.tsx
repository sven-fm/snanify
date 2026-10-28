import { router } from "expo-router";
import { useState } from "react";
import { LIMITS, setupContent } from "@/shared/app";
import { ONBOARDING } from "~/copy/onboarding";
import { t, useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { cleanSankalp, useProfile } from "~/store/profile";
import { Field, Frame, Small } from "~/ui/Onboarding";

/** Which line is chosen: one of the three examples, or the person's own words. */
type Choice = number | "own" | null;

export default function SankalpScreen() {
  const lang = useLang();
  const copy = t(ONBOARDING, lang);
  const setup = setupContent[lang].sankalp;
  const update = useProfile((s) => s.update);
  // Held here until Begin: the store's sankalp completes setup, which leaves first open.
  const [choice, setChoice] = useState<Choice>(null);
  const [own, setOwn] = useState("");

  const sankalp = cleanSankalp(choice === "own" ? own : choice !== null ? setup.examples[choice] : "");

  const begin = () => {
    update({ sankalp });
    // Task 10 builds the sitting; from then Begin goes straight into it. For now, the Snan tab.
    router.replace("/");
  };

  return (
    <Frame
      title={copy.sankalp.title}
      hint={setup.hint}
      press={<Press label={copy.sankalp.begin} disabled={!sankalp} onPress={begin} />}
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
