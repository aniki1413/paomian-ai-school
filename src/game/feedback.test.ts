import { describe, expect, it } from "vitest";
import {
  ALL_WRONG_PASS_NOTE,
  MAP_BEST_STAR_NOTE,
  answerVerdict,
  choiceFeedbackClass,
  resultCopy,
  starClassName,
} from "./feedback";

describe("large stars follow the real count", () => {
  it("only fills the stars that were earned, including the large ones", () => {
    expect(starClassName(true, true)).toBe("star lg filled");
    expect(starClassName(false, true)).toBe("star lg");
    expect(starClassName(true, false)).toBe("star filled");
    expect(starClassName(false, false)).toBe("star");
    const classes = [0, 1, 2].map((index) => starClassName(index < 1, true));
    expect(classes.filter((name) => name.includes("filled"))).toHaveLength(1);
  });
});

describe("quiz answer feedback", () => {
  it("says 答對了 with a check, or 答錯了 with a cross", () => {
    expect(answerVerdict(true)).toEqual({ text: "答對了！", mark: "✓" });
    expect(answerVerdict(false)).toEqual({ text: "答錯了", mark: "✗" });
  });

  it("paints the right choice green, the wrong pick red, and fades the rest", () => {
    expect(choiceFeedbackClass(null, "a", true)).toBe("");
    expect(choiceFeedbackClass("b", "a", true)).toBe("choice-right");
    expect(choiceFeedbackClass("b", "b", false)).toBe("choice-wrong");
    expect(choiceFeedbackClass("b", "c", false)).toBe("choice-dim");
  });
});

describe("result and map notes", () => {
  it("explains that all wrong on a normal level still passes", () => {
    const copy = resultCopy({ stars: 1, boss: false, correct: 0, total: 4 });
    expect(copy.headline).toBe("過關");
    expect(copy.detail).toBe(ALL_WRONG_PASS_NOTE);
  });

  it("keeps the best-score note for the map", () => {
    expect(MAP_BEST_STAR_NOTE).toContain("最高");
    expect(MAP_BEST_STAR_NOTE).toContain("不會把星星拿掉");
  });
});
