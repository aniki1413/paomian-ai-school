import type { Choice, Question } from "./quizzes";

export type Rng = () => number;

export function shuffle<T>(items: T[], rng: Rng = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 回傳 n 題各自的正解位置 0..3。規則：同位置最多連 2 題；n>=3 時至少用到 3 種位置；單一位置不超過 ceil(n/2) 題。 */
export function planPositions(n: number, rng: Rng = Math.random): number[] {
  for (let t = 0; t < 200; t += 1) {
    const p = Array.from({ length: n }, () => Math.floor(rng() * 4));
    const counts = [0, 0, 0, 0];
    p.forEach((x) => (counts[x] += 1));
    const runOk = p.every((x, i) => i < 2 || !(x === p[i - 1] && x === p[i - 2]));
    if (runOk && new Set(p).size >= Math.min(3, n) && Math.max(...counts) <= Math.ceil(n / 2)) return p;
  }
  return Array.from({ length: n }, (_, i) => (i * 3 + 1) % 4);
}

/** 把正解放到 pos，其餘三個隨機排在其他位置。 */
export function placeCorrect(choices: Choice[], pos: number, rng: Rng = Math.random): Choice[] {
  const correct = choices.find((c) => c.correct);
  if (!correct) throw new Error("question has no correct choice");
  const rest = shuffle(
    choices.filter((c) => c !== correct),
    rng,
  );
  rest.splice(Math.min(pos, rest.length), 0, correct);
  return rest;
}

/** 一次小考：題目順序也洗牌，再依 planPositions 排好每題的選項。 */
export function arrangeQuiz(questions: Question[], rng: Rng = Math.random): Question[] {
  const order = shuffle(questions, rng);
  const pos = planPositions(order.length, rng);
  return order.map((q, i) => ({ ...q, choices: placeCorrect(q.choices, pos[i], rng) }));
}
