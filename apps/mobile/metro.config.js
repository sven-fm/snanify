// The app reads the website's shared code from ../../src through the `@/` alias in
// tsconfig.json. Metro watches that folder and the root's node_modules, and resolves
// packages from the app's own node_modules first, then the root's (astronomy-engine and
// the like). Metro only resolves files inside the folders it watches.
const fs = require("fs");
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// The root's node_modules exists on a developer's machine, never on EAS Build, which
// installs only the app's own packages; Metro refuses to start on a missing folder.
const rootModules = path.join(repoRoot, "node_modules");

config.watchFolders = [
  ...(config.watchFolders ?? []),
  path.join(repoRoot, "src"),
  ...(fs.existsSync(rootModules) ? [rootModules] : []),
];
config.resolver.nodeModulesPaths = [
  path.join(projectRoot, "node_modules"),
  path.join(repoRoot, "node_modules"),
];

module.exports = config;
