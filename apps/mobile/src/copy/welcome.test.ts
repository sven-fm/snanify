import { PROOF_IS_PLACEHOLDER, showProof, WELCOME } from "~/copy/welcome";

describe("the welcome's proof", () => {
  it("shows in development builds", () => {
    expect(showProof(true)).toBe(true);
  });

  it("stays out of a store build while the figures are placeholders", () => {
    expect(showProof(false)).toBe(!PROOF_IS_PLACEHOLDER);
  });

  it("says free forever in both editions", () => {
    expect(WELCOME.en.seal).toBe("Free forever");
    expect(WELCOME.hi.seal).toBe("हमेशा मुफ़्त");
  });
});
