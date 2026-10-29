import { useDevice } from "~/store/device";
import { consentDue } from "~/track/consent";

describe("consentDue", () => {
  const set = (consentRequired: boolean | null, consent: "granted" | "denied" | null) =>
    useDevice.setState({ consentRequired, consent });

  it("is due only when the intake asks and the person has not answered", () => {
    set(true, null);
    expect(consentDue()).toBe(true);
    set(true, "granted");
    expect(consentDue()).toBe(false);
    set(true, "denied");
    expect(consentDue()).toBe(false);
    set(false, null);
    expect(consentDue()).toBe(false);
    set(null, null);
    expect(consentDue()).toBe(false);
  });
});
