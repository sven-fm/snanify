import * as Haptics from "expo-haptics";
import { breathTouch } from "~/sitting/Breath";
import { pauseRiver, resumeRiver, riverLevel, startRiver, stopRiver } from "~/sitting/riverSound";
import { holdTouch } from "~/sitting/useSitting";
import { useSettings } from "~/store/settings";

const mockPlay = jest.fn();
const mockPause = jest.fn();
const mockRelease = jest.fn();
const made: { volume: number; loop: boolean }[] = [];
const mockCreateAudioPlayer = jest.fn(() => {
  const p = { volume: 1, loop: false, play: mockPlay, pause: mockPause, release: mockRelease };
  made.push(p);
  return p;
});

jest.mock("expo-audio", () => ({
  createAudioPlayer: (...a: unknown[]) => (mockCreateAudioPlayer as jest.Mock)(...a),
  setAudioModeAsync: () => Promise.resolve(),
}));

const settle = () => new Promise((r) => setImmediate(r));
const { Soft, Light, Medium } = Haptics.ImpactFeedbackStyle;

beforeEach(() => {
  stopRiver();
  jest.clearAllMocks();
  made.length = 0;
  useSettings.setState({ sound: true });
});

describe("the river under the sitting", () => {
  it("plays the water's bed on a loop at the level of the day's flow", async () => {
    startRiver("ganga-haridwar", "spate");
    await settle();
    expect(mockCreateAudioPlayer).toHaveBeenCalledTimes(1);
    expect(made[0]).toMatchObject({ loop: true, volume: riverLevel("spate") });
    expect(mockPlay).toHaveBeenCalledTimes(1);
  });

  it("is fuller in spate than when slack, and usual with no band", () => {
    expect(riverLevel("spate")).toBeGreaterThan(riverLevel("usual"));
    expect(riverLevel("usual")).toBeGreaterThan(riverLevel("slack"));
    expect(riverLevel(null)).toBe(riverLevel("usual"));
  });

  it("stays silent when the person has turned the sound off", async () => {
    useSettings.setState({ sound: false });
    startRiver("yamuna-mathura", "usual");
    await settle();
    expect(mockCreateAudioPlayer).not.toHaveBeenCalled();
  });

  it("pauses and resumes with the clock, and hands the player back at the end", async () => {
    startRiver("kaveri-talakaveri", null);
    await settle();
    pauseRiver();
    expect(mockPause).toHaveBeenCalledTimes(1);
    resumeRiver();
    expect(mockPlay).toHaveBeenCalledTimes(2);
    stopRiver();
    expect(mockRelease).toHaveBeenCalledTimes(1);
    resumeRiver();
    expect(mockPlay).toHaveBeenCalledTimes(2);
  });
});

describe("what the hand feels", () => {
  it("ticks every second of the hold, firmer as the ink fills", () => {
    expect([1, 3, 4, 7, 8, 10].map(holdTouch)).toEqual([Soft, Soft, Light, Light, Medium, Medium]);
  });

  it("gives the breath a shape: a tick on each second in, the top, then two fading ticks out", () => {
    expect([0, 1, 2, 3].map(breathTouch)).toEqual([Soft, Soft, Light, Light]);
    expect([4, 5, 6, 7, 8, 9].map(breathTouch)).toEqual([Medium, null, Light, null, Soft, null]);
    expect(breathTouch(10)).toBe(Soft);
  });
});
