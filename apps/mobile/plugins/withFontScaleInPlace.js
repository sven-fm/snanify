const { withAndroidManifest } = require("expo/config-plugins");

/* A change of the phone's font size or display size reaches the app in place. Without
   fontScale and density in the activity's configChanges, Android destroys and remakes
   the activity on either change while React keeps running: the app fell back to the Snan
   tab, a press on the Muhurat tab then threw "The imperative router is unavailable before
   the first render has finished", and the Hindi Share label kept its old wrap until a cold
   start. Handled in place, React Native sends the new dimensions and font scale, and every
   Text measures again. iOS keeps its app through a type size change. */
const KEEP = ["fontScale", "density"];

module.exports = function withFontScaleInPlace(config) {
  return withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application?.[0];
    const main = app?.activity?.find((a) => a.$["android:name"] === ".MainActivity");
    if (main) {
      const have = (main.$["android:configChanges"] ?? "").split("|").filter(Boolean);
      main.$["android:configChanges"] = [...have, ...KEEP.filter((k) => !have.includes(k))].join("|");
    }
    return c;
  });
};
