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
  testMatch: ["<rootDir>/src/**/*.test.ts", "<rootDir>/src/**/*.test.tsx"],
};
