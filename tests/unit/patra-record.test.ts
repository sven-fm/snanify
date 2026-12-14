import { describe, expect, it } from "vitest";
import { riverSlice, seedDay, seedFigure, skySlice } from "@/lib/patra-record";
import type { WaterState } from "@/lib/riverdata";
import type { SkyReading } from "@/lib/sky";
import type { Sitting } from "@/db/schema";
import { patraView, printableRecord } from "@/lib/patra-view";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PatraSheet } from "@/components/SankalpPatra";
import { PatraGuest } from "@/components/patra/PatraGuest";
import { patraPageContent } from "@/content/patra-page";
import { downloadResponse, wantsDownload } from "@/lib/patra-download";

/* A water in the modelled arm: the flood model published a figure for today. */
function modelled(over: Record<string, unknown> = {}): WaterState {
  return {
    slug: "godavari-nashik",
    gauge: {
      slug: "godavari-nashik",
      ghat: [19.9975, 73.7898],
      elevationM: 584,
      cell: [19.925, 73.875],
      cellOffsetKm: 11.2,
    },
    discharge: {
      kind: "modelled",
      cumecs: 103.2349999,
      modelledFor: "2026-09-08",
      ageDays: 0,
      stale: false,
      percentile: { value: 73.6, capped: null, band: "full" },
      trend: "rising",
      deltaPct: 12,
      normal: { p10: 20, median: 82.4712, p90: 300 },
      series: [],
      month: [],
      ...(over.discharge as object),
    },
    sky: { kind: "observed", sunrise: "2026-09-08T06:20", sunset: "2026-09-08T18:44" },
    windows: [],
    current: null,
    next: null,
  } as unknown as WaterState;
}

/** The same water when the feed was quiet and the median stands in. */
function normal(): WaterState {
  return {
    ...modelled(),
    discharge: {
      kind: "normal",
      cumecs: 82.4712,
      normal: { p10: 20, median: 82.4712, p90: 300 },
      forDate: "2026-09-08",
    },
  } as unknown as WaterState;
}

const sky = {
  tithi: { name: { en: "Dwadashi", hi: "द्वादशी" }, paksha: "krishna", index: 27 },
  nakshatra: { nakshatra: { name: { en: "Pushya", hi: "पुष्य" } }, pada: 2, boundary: "settled" },
  phase: { name: "waning-crescent", illumination: 0.134 },
} as unknown as SkyReading;

describe("riverSlice", () => {
  it("keeps the figure at two decimals, which is what the sheet prints", () => {
    /* The seed is computed from the printed figure, so if the slice kept the
       raw float the reader could never reproduce the hash. */
    expect(riverSlice(modelled()).cumecs).toBe(103.23);
    expect(riverSlice(modelled()).median).toBe(82.47);
  });

  it("carries the provenance the sheet has to print", () => {
    const slice = riverSlice(modelled());
    expect(slice.kind).toBe("modelled");
    expect(slice.modelledFor).toBe("2026-09-08");
    expect(slice.percentile).toBe(74);
    expect(slice.band).toBe("full");
    expect(slice.source).toContain("Copernicus");
    expect(slice.cell).toEqual([19.925, 73.875]);
  });

  it("says so when it is standing on the seasonal median rather than a model day", () => {
    const slice = riverSlice(normal());
    expect(slice.kind).toBe("normal");
    expect(slice.modelledFor).toBeNull();
    expect(slice.percentile).toBeNull();
    expect(slice.median).toBe(82.47);
  });

  it("never invents a percentile for a figure nobody modelled", () => {
    expect(riverSlice(normal()).percentile).toBeNull();
  });
});

describe("skySlice", () => {
  it("composes what the sheet prints from the reading", () => {
    const slice = skySlice(sky, modelled());
    expect(slice.tithi).toBe("Dwadashi");
    expect(slice.paksha).toBe("krishna");
    expect(slice.nakshatra).toBe("Pushya");
    expect(slice.nakshatraPada).toBe(2);
    expect(slice.moonPct).toBe(13);
    expect(slice.sunrise).toBe("2026-09-08T06:20");
  });
});

describe("what the seed stands on", () => {
  it("hashes the figure the sheet shows, whichever arm it came from", () => {
    expect(seedFigure(riverSlice(modelled()))).toBe(103.23);
    expect(seedFigure(riverSlice(normal()))).toBe(82.47);
  });

  it("keys to the model day when there is one", () => {
    expect(seedDay(riverSlice(modelled()), "2026-09-07")).toBe("2026-09-08");
  });

  it("keys to the morning's own date when the feed was quiet", () => {
    /* Otherwise a sheet standing on the median would have no day in its seed
       and every such sheet for one water would hash alike. */
    expect(seedDay(riverSlice(normal()), "2026-09-07")).toBe("2026-09-07");
  });
});

function sittingRow(over: Partial<Sitting> = {}): Sitting {
  return {
    id: "abc",
    userId: "u1",
    waterSlug: "ganga",
    keptAt: new Date("2026-09-08T00:42:00Z"),
    keptTz: "America/Toronto",
    keptOn: "2026-09-07",
    locale: "en",
    river: riverSlice(modelled()),
    sky: skySlice(sky, modelled()),
    seed: "0".repeat(64),
    names: [{ name: "Rekha Sharma" }],
    prayerId: null,
    portraitKey: null,
    sankalpText: "",
    imageKey: null,
    distanceKm: null,
    morningNo: null,
    imageVersion: null,
    isPublic: true,
    createdAt: new Date("2026-09-08T00:42:00Z"),
    ...over,
  } as Sitting;
}

describe("the morning number on the view", () => {
  it("reaches the view, and is null for rows minted before it existed", () => {
    expect(patraView(sittingRow({ morningNo: 7 })).morning).toBe(7);
    expect(patraView(sittingRow({ morningNo: null })).morning).toBeNull();
  });
});

describe("the HTML sheet: the owner's copy and the guest's page", () => {
  const SANKALP = "May my mother walk without pain this winter";
  const row = () =>
    sittingRow({
      sankalpText: SANKALP,
      names: [{ name: "Rekha Sharma" }, { name: "Anil Sharma" }],
      morningNo: 7,
      distanceKm: 11650,
    });
  const html = (node: React.ReactElement) => renderToStaticMarkup(node);

  it("carries the sankalp on the owner's copy, from printableRecord", () => {
    const record = printableRecord(row());
    expect(record.sankalp).toBe(SANKALP);
    const out = html(React.createElement(PatraSheet, { data: record }));
    expect(out).toContain(SANKALP);
    expect(out).toContain("data-sankalp");
    for (const name of ["Rekha Sharma", "Anil Sharma"]) expect(out).toContain(name);
    expect(out).toContain("Sankalp Patra");
    expect(out).toContain("7th");
    expect(out).toContain("IST");
    expect(out).toContain("snanify.com");
  });

  it("sets the sankalp under the sheet, outside it, inside what prints", () => {
    const out = html(React.createElement(PatraSheet, { data: printableRecord(row()) }));
    const sheetEnd = out.indexOf("</article>");
    expect(out.indexOf("data-sankalp")).toBeGreaterThan(sheetEnd);
    expect(out.indexOf(SANKALP)).toBeGreaterThan(sheetEnd);
    expect(out.indexOf("data-patra-print")).toBeLessThan(sheetEnd);
    expect(out).toContain("It stays with you.");
  });

  it("centres the photograph in its mount, as the image does", () => {
    const out = html(
      React.createElement(PatraSheet, {
        data: { ...patraView(row()), portraitUrl: "https://example.com/p.jpg" },
      }),
    );
    const img = out.match(/<img src="https:\/\/example.com\/p.jpg"[^>]*>/)![0];
    expect(img).toContain("object-cover");
    expect(img).toContain("object-position:50% 50%");
    /* The pad is the same on every side: left equals top, and the width is the
       mount's less two pads (288 tall, 240 wide, 12 pad, in 1080ths). */
    const cq = (k: string) => img.match(new RegExp(`${k}:([\\d.]+)cqw`))![1];
    expect(cq("left")).toBe(cq("top"));
    expect(Number(cq("width"))).toBeCloseTo(((240 - 24) / 1080) * 100, 3);
    expect(Number(cq("height"))).toBeCloseTo(((288 - 24) / 1080) * 100, 3);
  });

  it("never carries the sankalp for a guest of the same sitting", () => {
    const sitting = row();
    const sheet = html(React.createElement(PatraSheet, { data: patraView(sitting) }));
    expect(sheet).not.toContain(SANKALP);
    expect(sheet).not.toContain("data-sankalp");
  });

  it("carries the Devanagari faces on the sheet itself, for English pages too", () => {
    const out = html(React.createElement(PatraSheet, { data: printableRecord(row()) }));
    expect(out).toContain("font-var-font-eczar-deva");
    expect(out).toContain("font-var-font-martel-deva");
  });

  it("names the sankalp for a screen reader in text, not an ignored aria-label", () => {
    const out = html(React.createElement(PatraSheet, { data: printableRecord(row()) }));
    expect(out).toMatch(/<span class="sr-only">Your sankalp: <\/span>/);
    expect(out).not.toMatch(/data-sankalp[^>]*aria-label/);
  });

  it("gives the guest one press, and it starts their own snan", () => {
    const guest = html(
      React.createElement(PatraGuest, {
        lang: "en",
        t: patraPageContent.en,
        imageSrc: "/p/abc/image",
        alt: "Rekha Sharma, Ganga",
        line: "Rekha Sharma kept a sankalp with the Ganga.",
      }),
    );
    expect(guest.match(/class="press[ "]/g) ?? []).toHaveLength(1);
    expect(guest).toMatch(/class="press[^"]*" href="\/"/);
    expect(guest).not.toContain("press-share");
  });

  it("drops the register, the gotra and the giver from both", () => {
    const sitting = row();
    for (const data of [printableRecord(sitting), patraView(sitting)]) {
      const out = html(React.createElement(PatraSheet, { data }));
      for (const gone of ["Gotra", "Given by", "Kept in the name of", "Find this sheet at", "Water and ghat"]) {
        expect(out).not.toContain(gone);
      }
    }
  });

  it("keeps the print paper at #faf6ea", () => {
    const out = html(React.createElement(PatraSheet, { data: printableRecord(row()) }));
    expect(out).toContain("#faf6ea");
  });
});

describe("saving the image", () => {
  it("asks for the file only on ?download=1", () => {
    expect(wantsDownload(new Request("https://www.snanify.com/p/abc/image?download=1"))).toBe(true);
    expect(wantsDownload(new Request("https://www.snanify.com/p/abc/image"))).toBe(false);
  });

  it("hands the PNG over as an attachment, private for a private sheet", async () => {
    const res = downloadResponse(new Uint8Array([137, 80, 78, 71]), true);
    expect(res.headers.get("content-disposition")).toBe('attachment; filename="sankalp-patra.png"');
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(new Uint8Array([137, 80, 78, 71]));
    expect(downloadResponse(new Uint8Array([1]), false).headers.get("cache-control")).toContain("public");
  });
});
