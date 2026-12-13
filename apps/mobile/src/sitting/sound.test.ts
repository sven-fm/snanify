import { AUDIO_MODE, cuesFor, prepareSound, releaseSound, resetSoundForTests, ring } from "~/sitting/sound";
import { useSettings } from "~/store/settings";

const mockPlay = jest.fn();
const mockSeekTo = jest.fn(() => Promise.resolve());
const mockSetAudioModeAsync = jest.fn(() => Promise.resolve());
const mockRelease = jest.fn();
const mockCreateAudioPlayer = jest.fn(() => ({ volume: 1, play: mockPlay, seekTo: mockSeekTo, release: mockRelease }));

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
      expect.objectContaining({ playsInSilentMode: false, interruptionMode: "mixWithOthers", shouldPlayInBackground: false }),
    );
    expect(mockCreateAudioPlayer).toHaveBeenCalledTimes(2);
  });

  it("asks Android for no audio focus, so the person's music plays on", () => {
    // expo-audio maps "mixWithOthers" to no focus request on Android; "duckOthers" would lower it.
    expect(AUDIO_MODE.interruptionMode).toBe("mixWithOthers");
    expect(AUDIO_MODE.playsInSilentMode).toBe(false);
  });

  it("rings a fresh tone at once, and from its start every time after", async () => {
    ring("bell");
    await settle();
    expect(mockSeekTo).not.toHaveBeenCalled();
    expect(mockPlay).toHaveBeenCalledTimes(1);
    ring("bell");
    await settle();
    expect(mockSeekTo).toHaveBeenCalledWith(0);
    expect(mockPlay).toHaveBeenCalledTimes(2);
  });

  it("waits for the session before the first strike", async () => {
    let setMode: () => void = () => {};
    mockSetAudioModeAsync.mockImplementationOnce(() => new Promise<void>((r) => (setMode = r)));
    ring("bell");
    await settle();
    expect(mockPlay).not.toHaveBeenCalled();
    setMode();
    await settle();
    expect(mockPlay).toHaveBeenCalledTimes(1);
  });

  it("rings even when the session cannot be set", async () => {
    mockSetAudioModeAsync.mockImplementationOnce(() => Promise.reject(new Error("no session")));
    ring("soft");
    await settle();
    expect(mockPlay).toHaveBeenCalledTimes(1);
  });

  it("stays silent with the sound off", async () => {
    useSettings.setState({ sound: false });
    ring("bell");
    await settle();
    expect(mockPlay).not.toHaveBeenCalled();
  });

  it("fails quietly when the player cannot be made", async () => {
    mockCreateAudioPlayer.mockImplementationOnce(() => {
      throw new Error("no native module");
    });
    mockCreateAudioPlayer.mockImplementationOnce(() => {
      throw new Error("no native module");
    });
    expect(() => ring("soft")).not.toThrow();
    await settle();
    expect(mockPlay).not.toHaveBeenCalled();
  });
});

describe("releaseSound", () => {
  it("hands both players back, and the next sitting loads them again", async () => {
    prepareSound();
    releaseSound();
    expect(mockRelease).toHaveBeenCalledTimes(2);
    ring("bell");
    await settle();
    expect(mockCreateAudioPlayer).toHaveBeenCalledTimes(4);
    expect(mockPlay).toHaveBeenCalledTimes(1);
  });

  it("drops a strike still waiting for the session when the sitting closes", async () => {
    let setMode: () => void = () => {};
    mockSetAudioModeAsync.mockImplementationOnce(() => new Promise<void>((r) => (setMode = r)));
    ring("bell");
    releaseSound();
    setMode();
    await settle();
    expect(mockPlay).not.toHaveBeenCalled();
  });

  it("is safe with nothing loaded", () => {
    expect(() => releaseSound()).not.toThrow();
    expect(mockRelease).not.toHaveBeenCalled();
  });
});
