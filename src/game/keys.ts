const STAR_WORD = { 1: "一", 2: "兩", 3: "三" } as const;

export function isTypingTarget(tag: string | null | undefined) {
  return tag === "INPUT" || tag === "TEXTAREA";
}

/** 焦點在這些控制上時，Enter 與空白鍵留給瀏覽器。 */
export function isInteractiveTarget(tag: string | null | undefined) {
  return tag === "BUTTON" || tag === "A" || tag === "SUMMARY" || tag === "SELECT";
}

/** 小考：未作答時 1–4 選項，作答後 n 前進。焦點在按鈕上時 Enter 不攔截。 */
export function quizKeyAction(input: {
  key: string;
  picked: boolean;
  choiceCount: number;
  typing: boolean;
  interactive?: boolean;
}) {
  if (input.typing) return null;
  if (!input.picked && /^[1-4]$/.test(input.key)) {
    const index = Number(input.key) - 1;
    return index < input.choiceCount ? ({ type: "choice", index } as const) : null;
  }
  if (!input.picked) return null;
  if (input.key === "n" || input.key === "N") return { type: "next" } as const;
  if (input.key === "Enter" && !input.interactive) return { type: "next" } as const;
  return null;
}

/** 動畫課：左一句、右一句、空白鍵暫停。 */
export function sceneKeyAction(input: { key: string; typing: boolean }) {
  if (input.typing) return null;
  if (input.key === "ArrowLeft") return "prev" as const;
  if (input.key === "ArrowRight") return "next" as const;
  if (input.key === " ") return "pause" as const;
  return null;
}

export function resultStatus(input: { stars: 1 | 2 | 3; correct?: number; blocked?: boolean }) {
  const head = input.blocked ? "再練一次" : "過關";
  const score = typeof input.correct === "number" ? `，答對 ${input.correct} 題` : "";
  return `${head}，${STAR_WORD[input.stars]}顆星${score}`;
}
