const { withMainActivity } = require("expo/config-plugins");
const { mergeContents } = require("@expo/config-plugins/build/utils/generateCode");

/* The navigation bar's icons follow the app's day or night, chosen in the app or by the
   phone. React Native's edge-to-edge sets them once, as the activity is made; the activity
   takes theme changes itself (uiMode is in its configChanges), so this sets them again on
   each change, after AppCompat has applied the app's own choice. */
module.exports = function withNavigationBarFollowsScheme(config) {
  return withMainActivity(config, (c) => {
    c.modResults.contents = mergeContents({
      tag: "snanify-navigation-bar",
      src: c.modResults.contents,
      newSrc: [
        "  override fun onConfigurationChanged(newConfig: android.content.res.Configuration) {",
        "    super.onConfigurationChanged(newConfig)",
        "    val night = (resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) ==",
        "      android.content.res.Configuration.UI_MODE_NIGHT_YES",
        "    androidx.core.view.WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightNavigationBars = !night",
        "  }",
      ].join("\n"),
      anchor: /class MainActivity : ReactActivity\(\) \{/,
      offset: 1,
      comment: "//",
    }).contents;
    return c;
  });
};
