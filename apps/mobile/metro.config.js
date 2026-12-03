// The app reads the website's shared code from ../../src through the `@/` alias in
// tsconfig.json. Metro watches that folder and the root's node_modules, and resolves
// packages from the app's own node_modules first, then the root's (astronomy-engine and
// the like). Metro only resolves files inside the folders it watches.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

config.watchFolders = [
  ...(config.watchFolders ?? []),
  path.join(repoRoot, "src"),
  path.join(repoRoot, "node_modules"),
];
config.resolver.nodeModulesPaths = [
  path.join(projectRoot, "node_modules"),
  path.join(repoRoot, "node_modules"),
];

module.exports = config;
