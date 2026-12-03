import { render, screen } from "@testing-library/react-native";
import { Spark, sparkPoints } from "~/rivers/Spark";

describe("sparkPoints", () => {
  it("runs oldest to newest left to right, higher flow higher up", () => {
    const pts = sparkPoints([{ cumecs: 10 }, { cumecs: 30 }, { cumecs: 20 }], 100, 50);
    expect(pts.map((p) => p.x)).toEqual([5, 50, 95]);
    expect(pts[1].y).toBe(5);
    expect(pts[0].y).toBe(45);
    expect(pts[2].y).toBe(25);
  });

  it("runs a flat series through the middle", () => {
    expect(sparkPoints([{ cumecs: 7 }, { cumecs: 7 }], 100, 50).map((p) => p.y)).toEqual([25, 25]);
  });
});

describe("Spark", () => {
  it("labels its first and last dates", async () => {
    await render(
      <Spark
        series={[
          { date: "2026-10-19", cumecs: 40 },
          { date: "2026-10-29", cumecs: 48 },
        ]}
      />,
    );
    expect(screen.getByText("19 Oct")).toBeTruthy();
    expect(screen.getByText("29 Oct")).toBeTruthy();
  });

  it("draws nothing for fewer than two days", async () => {
    await render(<Spark series={[{ date: "2026-10-29", cumecs: 48 }]} />);
    expect(screen.queryByText("29 Oct")).toBeNull();
  });
});
