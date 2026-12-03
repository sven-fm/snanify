import { BATCH, consentFor, deviceBlock, EVENTS_URL, flush, track, trackOnce, useQueue } from "~/track/track";
import { isSecondSession, useDevice } from "~/store/device";

let mockN = 0;
jest.mock("expo-crypto", () => ({
  randomUUID: () => `00000000-0000-4000-8000-${String(++mockN).padStart(12, "0")}`,
}));

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const fetchMock = jest.fn();
const ok = (consentRequired: boolean) => ({ ok: true, json: async () => ({ consentRequired }) });
const sent = (call: number) => JSON.parse(fetchMock.mock.calls[call][1].body);

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  useQueue.setState({ events: [] });
  useDevice.setState({
    id: "11111111-1111-4111-8111-111111111111",
    consent: null,
    consentRequired: null,
    installRef: undefined,
    fired: [],
    sessions: [],
  });
});

describe("the queue", () => {
  it("gives each event its id when it is queued", () => {
    track("snan_started", { water: "ganga" });
    const [e] = useQueue.getState().events;
    expect(e.id).toMatch(UUID);
    expect(e.name).toBe("snan_started");
    expect(e.props).toEqual({ water: "ganga" });
    expect(Number.isNaN(Date.parse(e.at))).toBe(false);
  });

  it("keeps events through a failed flush and sends the same ids on the next", async () => {
    track("first_open");
    track("snan_done", { morning: 1 });
    const queued = useQueue.getState().events.map((e) => e.id);

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    await flush();
    expect(useQueue.getState().events).toHaveLength(2);

    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });
    await flush();
    expect(useQueue.getState().events).toHaveLength(2);

    fetchMock.mockResolvedValueOnce(ok(true));
    await flush();
    expect(useQueue.getState().events).toHaveLength(0);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(sent(2).events.map((e: { id: string }) => e.id)).toEqual(queued);
    expect(fetchMock.mock.calls[2][0]).toBe(EVENTS_URL);
  });

  it("sends a 51-event queue as 50 then 1, oldest first", async () => {
    for (let i = 0; i < BATCH + 1; i++) track("share_pressed", { i });
    const all = useQueue.getState().events.map((e) => e.id);
    fetchMock.mockResolvedValue(ok(false));
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sent(0).events).toHaveLength(50);
    expect(sent(1).events).toHaveLength(1);
    expect(sent(1).events[0].id).toBe(all[50]);
    expect(useQueue.getState().events).toHaveLength(0);
  });

  it("stops at the first failed batch and keeps the rest", async () => {
    for (let i = 0; i < BATCH + 1; i++) track("share_pressed", { i });
    fetchMock.mockResolvedValueOnce(ok(false)).mockRejectedValueOnce(new Error("offline"));
    await flush();
    expect(useQueue.getState().events).toHaveLength(1);
  });

  it("runs one flush at a time, so a batch is never sent twice", async () => {
    track("first_open");
    fetchMock.mockResolvedValue(ok(true));
    await Promise.all([flush(), flush()]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("posts nothing when there is nothing to send, and nothing before the device has an id", async () => {
    await flush();
    useDevice.setState({ id: "" });
    track("first_open");
    await flush();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(useQueue.getState().events).toHaveLength(1);
  });
});

describe("once per install", () => {
  it("queues a once-event a single time", () => {
    trackOnce("first_open");
    trackOnce("first_open");
    expect(useQueue.getState().events.filter((e) => e.name === "first_open")).toHaveLength(1);
  });
});

describe("the device block and consent", () => {
  it("says denied while consent is unset and the intake asked for it", async () => {
    useDevice.setState({ consentRequired: true });
    expect(deviceBlock().consent).toBe("denied");
    track("first_open");
    fetchMock.mockResolvedValue(ok(true));
    await flush();
    expect(sent(0).device.consent).toBe("denied");
  });

  it("says denied before the intake has answered even once", () => {
    expect(consentFor()).toBe("denied");
  });

  it("says not-required once the intake says so, and the answer once given", () => {
    useDevice.setState({ consentRequired: false });
    expect(consentFor()).toBe("not-required");
    useDevice.setState({ consentRequired: true, consent: "granted" });
    expect(consentFor()).toBe("granted");
    useDevice.setState({ consent: "denied" });
    expect(consentFor()).toBe("denied");
  });

  it("learns consentRequired from the answer", async () => {
    track("first_open");
    fetchMock.mockResolvedValue(ok(true));
    await flush();
    expect(useDevice.getState().consentRequired).toBe(true);
  });

  it("carries the fields the intake validates, each a non-empty string", () => {
    useDevice.setState({ installRef: "utm_source=google-play&utm_medium=organic" });
    const d = deviceBlock();
    for (const k of ["platform", "model", "osVersion", "appVersion", "locale", "lang", "timeZone"] as const) {
      expect(typeof d[k]).toBe("string");
      expect(d[k].length).toBeGreaterThan(0);
      expect(d[k].length).toBeLessThanOrEqual(100);
    }
    expect(d.installRef).toBe("utm_source=google-play&utm_medium=organic");
    expect(d.id).toMatch(UUID);
  });

  it("leaves installRef out when there is none", () => {
    expect("installRef" in deviceBlock()).toBe(false);
  });
});

describe("the second session", () => {
  it("is exactly two distinct days", () => {
    expect(isSecondSession(["2026-10-28"])).toBe(false);
    expect(isSecondSession(["2026-10-28", "2026-10-29"])).toBe(true);
    expect(isSecondSession(["2026-10-28", "2026-10-29", "2026-10-30"])).toBe(false);
  });
});

describe("a refused post", () => {
  it("drops a batch the intake rejects with 400 and sends the next", async () => {
    for (let i = 0; i < BATCH + 1; i++) track("share_pressed", { i });
    const last = useQueue.getState().events[BATCH].id;
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    fetchMock.mockResolvedValueOnce({ ok: false, status: 400 }).mockResolvedValueOnce(ok(true));
    await flush();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sent(1).events.map((e: { id: string }) => e.id)).toEqual([last]);
    expect(useQueue.getState().events).toHaveLength(0);
  });

  it.each([429, 500, 503])("keeps the batch on a %i", async (status) => {
    track("first_open");
    fetchMock.mockResolvedValueOnce({ ok: false, status });
    await flush();
    expect(useQueue.getState().events).toHaveLength(1);
  });
});

describe("the device record follows what the intake learns", () => {
  it("resends the device once when a denied post learns consent is not required", async () => {
    track("first_open");
    fetchMock.mockResolvedValue(ok(false));
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sent(0).device.consent).toBe("denied");
    expect(sent(0).events).toHaveLength(1);
    expect(sent(1).device.consent).toBe("not-required");
    expect(sent(1).events).toHaveLength(0);
  });

  it("does not resend when consent is required", async () => {
    track("first_open");
    fetchMock.mockResolvedValue(ok(true));
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("the queue and its hydration", () => {
  it("keeps an event pushed around rehydrate alongside the stored ones", async () => {
    const AsyncStorage = require("@react-native-async-storage/async-storage");
    const stored = { id: "22222222-2222-4222-8222-222222222222", name: "snan_done", at: "2026-10-28T06:00:00.000Z" };
    await AsyncStorage.setItem("snanify.track", JSON.stringify({ state: { events: [stored] }, version: 1 }));
    track("first_open");
    await new Promise((r) => setTimeout(r, 0));
    await AsyncStorage.setItem("snanify.track", JSON.stringify({ state: { events: [stored] }, version: 1 }));
    await useQueue.persist.rehydrate();
    const names = useQueue.getState().events.map((e) => e.name);
    expect(names).toEqual(["snan_done", "first_open"]);
  });
});
