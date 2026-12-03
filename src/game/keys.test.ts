import { describe, expect, it } from "vitest";
import { isTypingTarget, quizKeyAction, resultStatus, sceneKeyAction } from "./keys";

describe("keyboard actions", () => {
  it("maps quiz number keys and the next key, except while typing", () => {
    expect(quizKeyAction({ key: "2", picked: false, choiceCount: 4, typing: false })).toEqual({ type: "choice", index: 1 });
    expect(quizKeyAction({ key: "4", picked: false, choiceCount: 3, typing: false })).toBeNull();
    expect(quizKeyAction({ key: "2", picked: true, choiceCount: 4, typing: false })).toBeNull();
    expect(quizKeyAction({ key: "Enter", picked: true, choiceCount: 4, typing: false })).toEqual({ type: "next" });
    expect(quizKeyAction({ key: "Enter", picked: true, choiceCount: 4, typing: false, interactive: true })).toBeNull();
    expect(quizKeyAction({ key: "n", picked: true, choiceCount: 4, typing: false, interactive: true })).toEqual({ type: "next" });
    expect(quizKeyAction({ key: "1", picked: false, choiceCount: 4, typing: true })).toBeNull();
    expect(isTypingTarget("INPUT")).toBe(true);
    expect(isTypingTarget("BUTTON")).toBe(false);
  });

  it("maps scene arrows and the space bar", () => {
    expect(sceneKeyAction({ key: "ArrowLeft", typing: false })).toBe("prev");
    expect(sceneKeyAction({ key: "ArrowRight", typing: false })).toBe("next");
    expect(sceneKeyAction({ key: " ", typing: false })).toBe("pause");
    expect(sceneKeyAction({ key: "ArrowRight", typing: true })).toBeNull();
  });

  it("reads a short result summary", () => {
    expect(resultStatus({ stars: 2, correct: 3 })).toBe("過關，兩顆星，答對 3 題");
    expect(resultStatus({ stars: 1, blocked: true })).toBe("再練一次，一顆星");
    expect(resultStatus({ stars: 3 })).toBe("過關，三顆星");
  });
});
