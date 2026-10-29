import { useDevice } from "~/store/device";
import { onOpen } from "~/track/lifecycle";
import { useQueue } from "~/track/track";

let mockN = 0;
jest.mock("expo-crypto", () => ({
  randomUUID: () => `00000000-0000-4000-8000-${String(++mockN).padStart(12, "0")}`,
}));

const fetchMock = jest.fn();
const names = () => useQueue.getState().events.map((e) => e.name);

beforeEach(() => {
  fetchMock.mockReset().mockRejectedValue(new Error("offline"));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  useQueue.setState({ events: [] });
  useDevice.setState({
    id: "11111111-1111-4111-8111-111111111111",
    consent: null,
    consentRequired: null,
    installRef: undefined,
    installRefRead: false,
    fired: [],
    sessions: [],
  });
});

describe("onOpen", () => {
  it("queues first_open once, however many times the app opens that day", async () => {
    await onOpen(new Date("2026-10-28T06:00:00Z"));
    await onOpen(new Date("2026-10-28T07:00:00Z"));
    expect(names()).toEqual(["first_open"]);
    expect(useDevice.getState().installRefRead).toBe(true);
  });

  it("queues second_session on the second distinct day, once", async () => {
    await onOpen(new Date("2026-10-28T06:00:00Z"));
    await onOpen(new Date("2026-10-29T06:00:00Z"));
    await onOpen(new Date("2026-10-29T08:00:00Z"));
    await onOpen(new Date("2026-10-30T06:00:00Z"));
    expect(names()).toEqual(["first_open", "second_session"]);
  });

  it("sends on open, and keeps the events when the phone is offline", async () => {
    await onOpen(new Date("2026-10-28T06:00:00Z"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(names()).toEqual(["first_open"]);
  });
});

describe("onOpen sends the device", () => {
  it("posts the device on an open with no events waiting", async () => {
    useDevice.setState({ fired: ["first_open"], sessions: ["2026-10-28"], consentRequired: true });
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ consentRequired: true }) });
    await onOpen(new Date("2026-10-28T09:00:00Z"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).events).toEqual([]);
  });
});
