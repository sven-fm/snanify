/* Writes expo-router's typed routes (.expo/types/router.d.ts) and expo-env.d.ts
   without a dev server, as `expo start` does on its first run, so a clean
   checkout type-checks its routes in CI. Run: npm run typed-routes. */

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const types = path.join(root, ".expo", "types");
const out = path.join(types, "router.d.ts");

// expo-router reads its app folder from here when the module loads; Metro compiles this away in the app.
process.env.EXPO_ROUTER_APP_ROOT = path.join(root, "app");

const expo = path.dirname(require.resolve("expo/package.json", { paths: [root] }));
const cli = path.dirname(require.resolve("@expo/cli/package.json", { paths: [expo] }));
const typedRoutes = require(require.resolve("@expo/router-server/build/typed-routes", { paths: [cli] }));

fs.mkdirSync(types, { recursive: true });
if (fs.existsSync(out)) fs.rmSync(out);
const config = require(path.join(root, "app.json")).expo;
// The generator waits a second before it writes; the check runs once it has.
typedRoutes.regenerateDeclarations(types, config.extra?.router ?? {});

const env = path.join(root, "expo-env.d.ts");
if (!fs.existsSync(env)) {
  fs.writeFileSync(env, '/// <reference types="expo/types" />\n\n// NOTE: This file should not be edited and should be in your git ignore');
}

process.on("beforeExit", () => {
  if (!fs.existsSync(out)) {
    console.error("typed-routes: no router.d.ts was written");
    process.exit(1);
  }
  console.log("typed-routes: wrote .expo/types/router.d.ts");
});
