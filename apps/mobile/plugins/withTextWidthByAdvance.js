const { withAndroidStyles, AndroidConfig } = require("expo/config-plugins");

/* Every text view measures its lines by the glyphs' advances, as React Native's own
   measurement does. An app that targets Android 15 or later gets useBoundsForWidth on each
   TextView, which measures a line by its ink instead; Devanagari ink runs past the advance
   (the loop of ी), so "अभी साझा कीजिए" took 341.97 px of ink in a box React Native measured
   at 341. The first layout kept one line, but any rebuild (a font size change) broke the
   label onto a second line, clipped inside its press, until the app was closed. Latin ink
   stays inside its advances, so English never showed it. */
const { assignStylesValue, getAppThemeGroup } = AndroidConfig.Styles;
const STYLE = { name: "SnanifyTextView", parent: "@android:style/Widget.TextView" };

module.exports = function withTextWidthByAdvance(config) {
  return withAndroidStyles(config, (c) => {
    let xml = c.modResults;
    xml = assignStylesValue(xml, { add: true, parent: getAppThemeGroup(), name: "android:textViewStyle", value: `@style/${STYLE.name}` });
    xml = assignStylesValue(xml, { add: true, parent: STYLE, name: "android:useBoundsForWidth", value: "false", targetApi: "35" });
    c.modResults = xml;
    return c;
  });
};
