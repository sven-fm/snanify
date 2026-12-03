import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { LIMITS, prayersFor, setupContent } from "@/shared/app";
import { ONBOARDING } from "~/copy/onboarding";
import { t, useLang } from "~/i18n/lang";
import { Press } from "~/kit/Press";
import { Specimen } from "~/patra/Specimen";
import { cropPortrait } from "~/photo/portrait";
import { photoChanged, releasePhoto, setupHref, useSetupMode, useSheet } from "~/setup/sheet";
import { keptUri } from "~/store/kept";
import { cleanNames } from "~/store/profile";
import { useTokens } from "~/theme/tokens";
import { Field, Frame, Label, QuietLink, Small } from "~/ui/Onboarding";

export default function SheetScreen() {
  const lang = useLang();
  const k = useTokens();
  const copy = t(ONBOARDING, lang);
  const setup = setupContent[lang];
  const mode = useSetupMode();
  const water = useSheet((s) => s.water);
  const place = useSheet((s) => s.place);
  const prayerId = useSheet((s) => s.prayerId);
  const photoUri = useSheet((s) => s.photoUri);
  const saved = useSheet((s) => s.names);
  const update = useSheet((s) => s.update);
  // The fields hold what is typed, empty ones included; the store gets the cleaned list on Next.
  const [names, setNames] = useState<string[]>(saved.length ? saved : [""]);
  const [cutting, setCutting] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  const prayers = water ? prayersFor(water) : [];
  const ready = prayerId !== null && cleanNames(names).length > 0;

  const setName = (i: number, value: string) => setNames((all) => all.map((n, j) => (j === i ? value : n)));

  const choosePhoto = async () => {
    setPhotoFailed(false);
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 1 });
      if (picked.canceled || !picked.assets[0]) return;
      setCutting(true);
      const kept = await cropPortrait(picked.assets[0].uri);
      releasePhoto(mode, photoUri);
      update({ photoUri: kept });
      photoChanged(mode);
    } catch {
      setPhotoFailed(true);
    } finally {
      setCutting(false);
    }
  };

  const removePhoto = () => {
    releasePhoto(mode, photoUri);
    update({ photoUri: null });
    photoChanged(mode);
  };

  const next = () => {
    update({ names: cleanNames(names) });
    router.push(setupHref(mode, "sankalp"));
  };

  return (
    <Frame step="sheet" title={copy.sheet.title} hint={copy.sheet.hint} press={<Press label={copy.next} disabled={!ready} onPress={next} />}>
      <View style={styles.namesRow}>
        {water ? (
          <View style={[styles.specimen, { borderColor: k.ink }]}>
            <Specimen water={water} names={cleanNames(names)} prayerId={prayerId} photoUri={photoUri} place={place} width={SPECIMEN_W} />
          </View>
        ) : null}
        <View style={styles.namesCol}>
          <Label>{setup.names.label}</Label>
          {names.map((name, i) => (
            <Field
              key={i}
              value={name}
              onChangeText={(v) => setName(i, v)}
              placeholder={i === 0 ? copy.sheet.yourName : copy.sheet.name}
              maxLength={LIMITS.nameChars}
              autoCapitalize="words"
              autoCorrect={false}
              accessibilityLabel={i === 0 ? copy.sheet.yourName : `${copy.sheet.name} ${i + 1}`}
            />
          ))}
          {names.length < LIMITS.maxNames ? (
            <QuietLink label={setup.names.add} onPress={() => setNames((all) => [...all, ""])} />
          ) : null}
        </View>
      </View>

      <Label>{setup.prayer.label}</Label>
      {prayers.map((p) => (
        <Press
          key={p.id}
          variant="choice"
          chosen={prayerId === p.id}
          label={`${p.title[lang]}\n${p.devanagari[0]}`}
          onPress={() => update({ prayerId: p.id })}
        />
      ))}

      <Label>{setup.portrait.label}</Label>
      {photoUri ? (
        <View style={styles.photoRow}>
          <Image source={{ uri: keptUri(photoUri) ?? undefined }} style={[styles.photo, { borderColor: k.ink }]} />
          <View>
            <QuietLink label={setup.portrait.change} disabled={cutting} onPress={choosePhoto} />
            <QuietLink label={setup.portrait.remove} disabled={cutting} onPress={removePhoto} />
          </View>
        </View>
      ) : (
        <QuietLink label={copy.sheet.addPhoto} disabled={cutting} onPress={choosePhoto} />
      )}
      {photoFailed ? <Small>{copy.sheet.photoFailed}</Small> : null}
    </Frame>
  );
}

/** The live sheet beside the names: a 9:16 card this wide. */
const SPECIMEN_W = 104;

const styles = StyleSheet.create({
  namesRow: { flexDirection: "row", gap: 14, alignItems: "flex-start", marginBottom: 8 },
  specimen: { borderWidth: 1.5, marginTop: 6 },
  namesCol: { flex: 1, gap: 8 },
  photoRow: { flexDirection: "row", gap: 16, alignItems: "center" },
  photo: { width: 96, height: 120, borderWidth: 2 },
});
