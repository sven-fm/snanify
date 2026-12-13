const preset = require("jest-expo/jest-preset");

/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  // The website's shared code lives outside this app; its own `@/` imports resolve there too.
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/../../src/$1",
    "^~/(.*)$": "<rootDir>/src/$1",
  },
  // Shared files sit outside this app, so their transpiled helpers resolve from here too.
  moduleDirectories: ["node_modules", "<rootDir>/node_modules"],
  resolver: "<rootDir>/jest.resolver.js",
  setupFiles: ["<rootDir>/jest.setup.js"],
  // Skia ships ES modules; it is compiled like the rest of React Native.
  transformIgnorePatterns: preset.transformIgnorePatterns.map((p) =>
    p.startsWith("/node_modules/(?!(") ? p.replace("/node_modules/(?!(", "/node_modules/(?!(@shopify/react-native-skia|") : p,
  ),
  // The sky is computed for real in the screen tests; a full parallel run needs the room.
  testTimeout: 20000,
  testMatch: ["<rootDir>/src/**/*.test.ts", "<rootDir>/src/**/*.test.tsx"],
};
