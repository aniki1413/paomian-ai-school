export function starClassName(filled: boolean, large = false) {
  return ["star", large ? "lg" : "", filled ? "filled" : ""].filter(Boolean).join(" ");
}

/** 大字只放判定。補充句另起一行，讀屏仍唸整句。 */
export function answerVerdict(correct: boolean) {
  if (correct) {
    return { headline: "答對了！", detail: "", spoken: "答對了！", mark: "✓" };
  }
  return {
    headline: "答錯了",
    detail: "看看正確的答案。",
    spoken: "答錯了，看看正確的答案。",
    mark: "✕",
  };
}

/** 選過以後：正解綠色、點錯的紅色，沒選到的才變淡。 */
export function choiceFeedbackClass(pickedId: string | null, choiceId: string, correct: boolean) {
  if (!pickedId) return "";
  if (correct) return "choice-right";
  if (choiceId === pickedId) return "choice-wrong";
  return "choice-dim";
}

export const MAP_BEST_STAR_NOTE =
  "地圖上記的是這一關拿過最高的星星。再練如果比較少，不會把星星拿掉。";

const STAR_WORD: Record<1 | 2 | 3, string> = { 1: "一", 2: "兩", 3: "三" };

/** 這一次比存檔少時，告訴孩子地圖留的是最高的一次。 */
export function lowerThanBestNote(attempt: 1 | 2 | 3, best: number) {
  if (attempt >= best) return "";
  const kept = best === 1 || best === 2 || best === 3 ? STAR_WORD[best] : String(best);
  return `這一次是${STAR_WORD[attempt]}顆星。地圖會幫你留下最高的一次（${kept}顆星）。`;
}

export function resultCopy(input: {
  stars: 1 | 2 | 3;
  boss?: boolean;
}) {
  const bossBlocked = Boolean(input.boss && input.stars < 2);
  if (bossBlocked) {
    return { headline: "再練一次", detail: "章節考要兩顆星，下一章才會打開。" };
  }
  if (input.stars === 1) {
    return { headline: "先過關", detail: "先過關。想再看懂一點，可以重看動畫。" };
  }
  if (input.stars === 3) return { headline: "過關", detail: "三顆星。這一關的要求都完成了。" };
  return { headline: "過關", detail: "兩顆星。可以往下，也可以再練一次。" };
}
