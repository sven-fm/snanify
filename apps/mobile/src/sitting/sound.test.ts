import { cuesFor, prepareSound, resetSoundForTests, ring } from "~/sitting/sound";
import { useSettings } from "~/store/settings";

const mockPlay = jest.fn();
const mockSeekTo = jest.fn(() => Promise.resolve());
const mockSetAudioModeAsync = jest.fn(() => Promise.resolve());
const mockCreateAudioPlayer = jest.fn(() => ({ volume: 1, play: mockPlay, seekTo: mockSeekTo }));

jest.mock("expo-audio", () => ({
  createAudioPlayer: (...a: unknown[]) => (mockCreateAudioPlayer as jest.Mock)(...a),
  setAudioModeAsync: (...a: unknown[]) => (mockSetAudioModeAsync as jest.Mock)(...a),
}));

const settle = () => new Promise((r) => setImmediate(r));

beforeEach(() => {
  resetSoundForTests();
  jest.clearAllMocks();
  useSettings.setState({ sound: true });
});

describe("cuesFor", () => {
  it("rings the bell as the reading begins", () => {
    expect(cuesFor("ready", "reading")).toEqual([{ tone: "bell", after: 0 }]);
  });

  it("rings the bell as the sankalp fills, then opens the stillness softly", () => {
    expect(cuesFor("hold", "stillness").map((c) => c.tone)).toEqual(["bell", "soft"]);
    expect(cuesFor("hold", "stillness")[0].after).toBe(0);
  });

  it("closes the stillness softly, then rings the bell for the mark", () => {
    expect(cuesFor("stillness", "mark").map((c) => c.tone)).toEqual(["soft", "bell"]);
    expect(cuesFor("stillness", "mark")[0].after).toBe(0);
  });

  it("keeps the breath, the turn into the sankalp and the end quiet", () => {
    expect(cuesFor("reading", "breath")).toEqual([]);
    expect(cuesFor("breath", "hold")).toEqual([]);
    expect(cuesFor("mark", "done")).toEqual([]);
  });
});

describe("ring", () => {
  it("sets an ambient session that mixes with other audio and keeps the silent switch", () => {
    prepareSound();
    expect(mockSetAudioModeAsync).toHaveBeenCalledWith(
      expect.objectContaining({ playsInSilentMode: false, interruptionMode: "mixWithOthers" }),
    );
    expect(mockCreateAudioPlayer).toHaveBeenCalledTimes(2);
  });

  it("plays the tone from its start", async () => {
    ring("bell");
    await settle();
    expect(mockSeekTo).toHaveBeenCalledWith(0);
    expect(mockPlay).toHaveBeenCalledTimes(1);
  });

  it("stays silent with the sound off", async () => {
    useSettings.setState({ sound: false });
    ring("bell");
    await settle();
    expect(mockPlay).not.toHaveBeenCalled();
  });

  it("fails quietly when the player cannot be made", async () => {
    mockCreateAudioPlayer.mockImplementation(() => {
      throw new Error("no native module");
    });
    expect(() => ring("soft")).not.toThrow();
    await settle();
    expect(mockPlay).not.toHaveBeenCalled();
  });
});
