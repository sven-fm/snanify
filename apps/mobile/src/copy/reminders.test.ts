import { afterSnanWords } from "~/copy/reminders";

describe("afterSnanWords", () => {
  const base = { daily: true, fixed: false, time: "05:41", river: "Ganga" };

  it("names tomorrow's time while the daily reminder is on", () => {
    expect(afterSnanWords("en", base)).toEqual({
      title: "Tomorrow at 05:41.",
      line: "A reminder each morning at Brahma muhurat, 05:41 where you are.",
      row: "Every morning, 05:41",
    });
    expect(afterSnanWords("en", { ...base, fixed: true }).line).toBe("A reminder each morning at 05:41.");
  });

  it("speaks of the river's days when the daily reminder is off", () => {
    const w = afterSnanWords("en", { ...base, daily: false });
    expect(w.title).toBe("On your river's festivals.");
    expect(w.line).toBe("A reminder at Brahma muhurat on the Ganga's festival days.");
    expect(afterSnanWords("hi", { ...base, daily: false, river: "गंगा" }).line).toBe("गंगा के पर्वों पर ब्रह्म मुहूर्त में एक रिमाइंडर।");
  });

  it("drops the time when there is none to give", () => {
    for (const lang of ["en", "hi"] as const) {
      const w = afterSnanWords(lang, { ...base, time: null });
      expect(Object.values(w).some((s) => s.includes("{") || /\s[.।]/.test(s) || /at \.|पर।$/.test(s))).toBe(false);
    }
    expect(afterSnanWords("en", { ...base, time: null })).toEqual({
      title: "Every morning.",
      line: "A reminder each morning at Brahma muhurat.",
      row: "Every morning",
    });
  });
});

describe("afterSnanWords before the first snan", () => {
  const base = { daily: true, fixed: false, time: "06:12", river: "Ganga", before: true };

  it("names the hour and says the snan comes next", () => {
    expect(afterSnanWords("en", base)).toEqual({
      title: "Every morning at 06:12.",
      line: "A reminder each morning at Brahma muhurat, 06:12 where you are. Your first snan begins next.",
      row: "Every morning, 06:12",
    });
  });

  it("speaks Hindi", () => {
    expect(afterSnanWords("hi", base).title).toBe("हर सुबह 06:12 पर।");
  });
});
