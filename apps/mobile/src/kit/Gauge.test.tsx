import { render, screen } from "@testing-library/react-native";
import { Gauge } from "~/kit/Gauge";

const mockLang = jest.fn(() => "en");
jest.mock("~/i18n/lang", () => ({ ...jest.requireActual("~/i18n/lang"), useLang: () => mockLang() }));

beforeEach(() => mockLang.mockReturnValue("en"));

describe("Gauge", () => {
  it("puts today's dot at the percentile and says the state in words", async () => {
    await render(<Gauge percentile={86} />);
    expect(screen.getByTestId("gauge-dot")).toHaveStyle({ left: "86%" });
    expect(screen.getByLabelText("High today, higher than on 86% of days this time of year")).toBeTruthy();
  });

  it("calls a river at the 95th percentile very high", async () => {
    await render(<Gauge percentile={95} />);
    expect(screen.getByLabelText("Very high today, higher than on 95% of days this time of year")).toBeTruthy();
  });

  it("says the state and the rank in Hindi, the larger share for a low river", async () => {
    mockLang.mockReturnValue("hi");
    await render(<Gauge percentile={4} />);
    expect(screen.getByLabelText("आज पानी बहुत कम, साल के इस समय के 96% दिनों से कम")).toBeTruthy();
  });

  it("draws no dot and claims nothing about today on a quiet feed", async () => {
    await render(<Gauge percentile={null} />);
    expect(screen.queryByTestId("gauge-dot")).toBeNull();
    expect(screen.getByLabelText("Usual for the season")).toBeTruthy();
  });

  it("keeps the dot where it is when paused", async () => {
    await render(<Gauge percentile={30} paused />);
    expect(screen.getByTestId("gauge-dot")).toHaveStyle({ left: "30%" });
  });

  it("drops the words under the strip when compact", async () => {
    await render(<Gauge percentile={50} compact />);
    expect(screen.queryByText("Very low")).toBeNull();
  });
});
