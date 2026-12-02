export function starClassName(filled: boolean, large = false) {
  return ["star", large ? "lg" : "", filled ? "filled" : ""].filter(Boolean).join(" ");
}

export function answerVerdict(correct: boolean) {
  return correct ? { text: "答對了！", mark: "✓" } : { text: "答錯了", mark: "✗" };
}

/** 選過以後：正解綠色、點錯的紅色，沒選到的才變淡。 */
export function choiceFeedbackClass(pickedId: string | null, choiceId: string, correct: boolean) {
  if (!pickedId) return "";
  if (correct) return "choice-right";
  if (choiceId === pickedId) return "choice-wrong";
  return "choice-dim";
}

export const ALL_WRONG_PASS_NOTE =
  "題目都答錯了，還是寫過關。普通關做完就有一顆星，下一關會打開。星星少，代表可以再練一次。";

export const MAP_BEST_STAR_NOTE =
  "地圖上記的是這一關拿過最高的星星。再練如果比較少，不會把星星拿掉。";

export function resultCopy(input: {
  stars: 1 | 2 | 3;
  boss?: boolean;
  correct?: number;
  total?: number;
}) {
  const bossBlocked = Boolean(input.boss && input.stars < 2);
  const headline = bossBlocked ? "再練一次" : "過關";
  const allWrong =
    typeof input.correct === "number" && typeof input.total === "number" && input.total > 0 && input.correct === 0;
  if (allWrong && !bossBlocked) {
    return { headline, detail: ALL_WRONG_PASS_NOTE };
  }
  if (bossBlocked) {
    return {
      headline,
      detail: allWrong
        ? "題目都答錯了。章節考要兩顆星，下一章才會打開。"
        : "章節考要兩顆星，下一章才會打開。",
    };
  }
  if (input.stars === 3) return { headline, detail: "三顆星。這一關的要求都完成了。" };
  if (input.stars === 2) return { headline, detail: "兩顆星。可以往下，也可以再練一次。" };
  return { headline, detail: "一顆星。下一關可以打開。想再練也可以。" };
}
