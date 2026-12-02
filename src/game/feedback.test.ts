import { describe, expect, it } from "vitest";
import {
  MAP_BEST_STAR_NOTE,
  answerVerdict,
  choiceFeedbackClass,
  lowerThanBestNote,
  resultCopy,
  starClassName,
} from "./feedback";

describe("large stars follow the real count", () => {
  it("only fills the stars that were earned, including the large ones", () => {
    expect(starClassName(true, true)).toBe("star lg filled");
    expect(starClassName(false, true)).toBe("star lg");
    expect(starClassName(false, true)).not.toContain("filled");
    expect(starClassName(true, false)).toBe("star filled");
    expect(starClassName(false, false)).toBe("star");
    const classes = [0, 1, 2].map((index) => starClassName(index < 1, true));
    expect(classes.filter((name) => name.includes("filled"))).toHaveLength(1);
  });
});

describe("quiz answer feedback", () => {
  it("puts the verdict on its own line and keeps the spoken sentence", () => {
    expect(answerVerdict(true)).toEqual({
      headline: "答對了！",
      detail: "",
      spoken: "答對了！",
      mark: "✓",
    });
    expect(answerVerdict(false)).toEqual({
      headline: "答錯了",
      detail: "看看正確的答案。",
      spoken: "答錯了，看看正確的答案。",
      mark: "✕",
    });
  });

  it("paints the right choice green, the wrong pick red, and fades the rest", () => {
    expect(choiceFeedbackClass(null, "a", true)).toBe("");
    expect(choiceFeedbackClass("b", "a", true)).toBe("choice-right");
    expect(choiceFeedbackClass("b", "b", false)).toBe("choice-wrong");
    expect(choiceFeedbackClass("b", "c", false)).toBe("choice-dim");
  });
});

describe("result and map notes", () => {
  it("calls a one-star finish 先過關, including when every answer is wrong", () => {
    const copy = resultCopy({ stars: 1, boss: false });
    expect(copy.headline).toBe("先過關");
    expect(copy.detail).toBe("先過關。想再看懂一點，可以重看動畫。");
    expect(resultCopy({ stars: 1, boss: true }).headline).toBe("再練一次");
  });

  it("explains when this try is lower than the saved best", () => {
    expect(lowerThanBestNote(1, 3)).toBe("這一次是一顆星。地圖會幫你留下最高的一次（三顆星）。");
    expect(lowerThanBestNote(3, 3)).toBe("");
  });

  it("keeps the best-score note for the map", () => {
    expect(MAP_BEST_STAR_NOTE).toContain("最高");
    expect(MAP_BEST_STAR_NOTE).toContain("不會把星星拿掉");
  });
});
