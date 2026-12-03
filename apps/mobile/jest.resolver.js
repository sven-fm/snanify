// Reanimated and worklets resolve their web builds under Jest (their own resolver), on top
// of React Native's preset resolver, which lets Jest mock react-native subpaths.
const reanimated = require("react-native-reanimated/jest/resolver");
const reactNative = require("@react-native/jest-preset/jest/resolver");

/** @type {import('jest-resolve').SyncResolver} */
module.exports = (request, options) =>
  reanimated(request, {
    ...options,
    defaultResolver: (req, opts) => reactNative(req, { ...opts, defaultResolver: options.defaultResolver }),
  });
