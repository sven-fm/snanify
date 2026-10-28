// The stores persist to AsyncStorage and mint ids with expo-crypto; neither has a native side under Jest.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-crypto", () => ({ randomUUID: () => "00000000-0000-4000-8000-000000000000" }));



// Skia: a suite that runs under Skia's own environment (`@jest-environment
// @shopify/react-native-skia/jestEnv.js`) draws for real on CanvasKit, as Skia's own
// jestSetup does; every other suite gets an inert stand-in, because the native module
// has no side under Jest. The environment sets CanvasKit after this file runs, so the
// choice is made when the module is first required.
jest.mock("@shopify/react-native-skia/lib/module/Platform", () => ({
  Platform: { OS: "web", PixelRatio: 1, resolveAsset: (m) => m, View: () => null },
}));
jest.mock("@shopify/react-native-skia", () =>
  global.CanvasKit ? require("@shopify/react-native-skia/lib/module/mock").Mock(global.CanvasKit) : { Skia: {} },
);
