import { afterSnanWords } from "~/copy/reminders";

describe("afterSnanWords", () => {
  const base = { daily: true, fixed: false, time: "5:41 AM", river: "Ganga" };

  it("names tomorrow's time while the daily reminder is on", () => {
    expect(afterSnanWords("en", base)).toEqual({
      title: "Tomorrow at 5:41 AM.",
      line: "A reminder each morning at Brahma muhurat, 5:41 AM where you are.",
      row: "Every morning, 5:41 AM",
    });
    expect(afterSnanWords("en", { ...base, fixed: true }).line).toBe("A reminder each morning at 5:41 AM.");
  });

  it("says a Hindi time once, with its own time-of-day word", () => {
    const w = afterSnanWords("hi", { ...base, time: "सुबह 5:41" });
    expect(w).toEqual({
      title: "कल सुबह 5:41 पर।",
      line: "हर सुबह ब्रह्म मुहूर्त पर एक रिमाइंडर, आपके यहाँ सुबह 5:41 पर।",
      row: "रोज़ सुबह 5:41",
    });
    expect(afterSnanWords("hi", { ...base, fixed: true, time: "शाम 7:30" }).title).toBe("कल शाम 7:30 पर।");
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
  const base = { daily: true, fixed: false, time: "6:12 AM", river: "Ganga", before: true };

  it("names the hour and says the snan comes next", () => {
    expect(afterSnanWords("en", base)).toEqual({
      title: "Every morning at 6:12 AM.",
      line: "A reminder each morning at Brahma muhurat, 6:12 AM where you are. Your first snan begins next.",
      row: "Every morning, 6:12 AM",
    });
  });

  it("speaks Hindi", () => {
    expect(afterSnanWords("hi", { ...base, time: "सुबह 6:12" }).title).toBe("रोज़ सुबह 6:12 पर।");
  });
});
