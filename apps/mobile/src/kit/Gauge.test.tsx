import { render, screen } from "@testing-library/react-native";
import { Gauge } from "~/kit/Gauge";

const mockLang = jest.fn(() => "en");
jest.mock("~/i18n/lang", () => ({ ...jest.requireActual("~/i18n/lang"), useLang: () => mockLang() }));

beforeEach(() => mockLang.mockReturnValue("en"));

describe("Gauge", () => {
  it("puts today's dot at the percentile and says the state in words", async () => {
    await render(<Gauge percentile={86} />);
    expect(screen.getByTestId("gauge-dot")).toHaveStyle({ left: "86%" });
    expect(screen.getByLabelText("Running full, 86th percentile")).toBeTruthy();
  });

  it("calls a river at the 95th percentile in spate", async () => {
    await render(<Gauge percentile={95} />);
    expect(screen.getByLabelText("In spate, 95th percentile")).toBeTruthy();
  });

  it("says the state and the bare percentile in Hindi", async () => {
    mockLang.mockReturnValue("hi");
    await render(<Gauge percentile={4} />);
    expect(screen.getByLabelText("पतली धार, प्रतिशतक 4")).toBeTruthy();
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
    expect(screen.queryByText("Thin")).toBeNull();
  });
});
