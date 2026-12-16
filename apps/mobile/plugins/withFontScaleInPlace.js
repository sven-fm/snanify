const { withAndroidManifest, withMainApplication } = require("expo/config-plugins");
const { mergeContents } = require("@expo/config-plugins/build/utils/generateCode");

/* A change of the phone's font size or display size reaches the app in place. Without
   fontScale and density in the activity's configChanges, Android destroys and remakes
   the activity on either change while React keeps running: the app fell back to the Snan
   tab, a press on the Muhurat tab then threw "The imperative router is unavailable before
   the first render has finished", and the Hindi Share label kept its old wrap until a cold
   start. iOS keeps its app through a type size change.

   Handled in place, the change must still reach the JS. React Native sends the font scale
   only when the app comes back to the front (DeviceInfoModule.onHostResume), so a change
   made with the app in view (the Quick Settings font tile, a split screen) showed only
   after the app had gone to the background and back. The application sends
   "didUpdateDimensions" itself when the font scale or the density changes, and every
   Text sizes again at once. */
const KEEP = ["fontScale", "density"];

const SEND = [
  "    val font = newConfig.fontScale",
  "    val density = newConfig.densityDpi",
  "    val context = reactHost.currentReactContext",
  "    if (context != null && context.hasActiveReactInstance() && (font != sentFontScale || density != sentDensity)) {",
  "      com.facebook.react.uimanager.DisplayMetricsHolder.initDisplayMetrics(context)",
  "      val screen = com.facebook.react.uimanager.DisplayMetricsHolder.getScreenDisplayMetrics()",
  "      val window = android.util.DisplayMetrics().apply { setTo(context.resources.displayMetrics) }",
  "      // Edge to edge: the window is the whole screen, as React Native's own event says it.",
  "      window.widthPixels = screen.widthPixels",
  "      window.heightPixels = screen.heightPixels",
  "      fun pixels(m: android.util.DisplayMetrics) = com.facebook.react.bridge.Arguments.createMap().apply {",
  '        putInt("width", m.widthPixels)',
  '        putInt("height", m.heightPixels)',
  '        putDouble("scale", m.density.toDouble())',
  '        putDouble("fontScale", font.toDouble())',
  '        putDouble("densityDpi", m.densityDpi.toDouble())',
  "      }",
  '      context.emitDeviceEvent("didUpdateDimensions", com.facebook.react.bridge.Arguments.createMap().apply {',
  '        putMap("windowPhysicalPixels", pixels(window))',
  '        putMap("screenPhysicalPixels", pixels(screen))',
  "      })",
  "    }",
  "    sentFontScale = font",
  "    sentDensity = density",
].join("\n");

module.exports = function withFontScaleInPlace(config) {
  config = withMainApplication(config, (c) => {
    let src = mergeContents({
      tag: "snanify-font-scale-fields",
      src: c.modResults.contents,
      newSrc: "  private var sentFontScale = 0f\n  private var sentDensity = 0",
      anchor: /class MainApplication : Application\(\), ReactApplication \{/,
      offset: 1,
      comment: "//",
    }).contents;
    src = mergeContents({
      tag: "snanify-font-scale-send",
      src,
      newSrc: SEND,
      anchor: /ApplicationLifecycleDispatcher\.onConfigurationChanged\(this, newConfig\)/,
      offset: 1,
      comment: "//",
    }).contents;
    c.modResults.contents = src;
    return c;
  });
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
