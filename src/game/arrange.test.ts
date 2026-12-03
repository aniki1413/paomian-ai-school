import { describe, expect, it } from "vitest";
import { arrangeQuiz, placeCorrect, type Rng } from "./arrange";
import { QUIZZES, type Choice, type Question } from "./quizzes";

function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function correctIndex(choices: Choice[]) {
  return choices.findIndex((choice) => choice.correct);
}

function positionsOk(positions: number[]) {
  const counts = [0, 0, 0, 0];
  positions.forEach((pos) => {
    counts[pos] += 1;
  });
  const noTriple = positions.every((pos, index) => index < 2 || !(pos === positions[index - 1] && pos === positions[index - 2]));
  const variety = new Set(positions).size >= Math.min(3, positions.length);
  const cap = Math.max(...counts) <= Math.ceil(positions.length / 2);
  return noTriple && variety && cap;
}

describe("arrange quiz answers", () => {
  const lessons = Object.entries(QUIZZES);

  it("keeps a bounded spread for every lesson and seed", () => {
    for (const [, questions] of lessons) {
      for (let seed = 1; seed <= 500; seed += 1) {
        const arranged = arrangeQuiz(questions, mulberry32(seed));
        const positions = arranged.map((question) => correctIndex(question.choices));
        expect(positions.every((pos) => pos >= 0 && pos <= 3)).toBe(true);
        expect(positionsOk(positions)).toBe(true);
      }
    }
  });

  it("spreads the correct slot across seeds, including question one", () => {
    const bins = [0, 0, 0, 0];
    const first = [0, 0, 0, 0];
    let total = 0;
    for (const [, questions] of lessons) {
      for (let seed = 1; seed <= 500; seed += 1) {
        const arranged = arrangeQuiz(questions, mulberry32(seed));
        const positions = arranged.map((question) => correctIndex(question.choices));
        positions.forEach((pos) => {
          bins[pos] += 1;
          total += 1;
        });
        first[positions[0]] += 1;
      }
    }
    for (const count of bins) {
      const ratio = count / total;
      expect(ratio).toBeGreaterThanOrEqual(0.2);
      expect(ratio).toBeLessThanOrEqual(0.3);
    }
    const firstTotal = first.reduce((sum, count) => sum + count, 0);
    for (const count of first) {
      const ratio = count / firstTotal;
      expect(ratio).toBeGreaterThanOrEqual(0.15);
      expect(ratio).toBeLessThanOrEqual(0.35);
    }
  });

  it("keeps prompts, explanations, and choice ids", () => {
    for (const [, questions] of lessons) {
      const before = questions.map((question) => ({
        prompt: question.prompt,
        explain: question.explain,
        ids: question.choices.map((choice) => choice.id).sort().join(""),
      }));
      const arranged = arrangeQuiz(questions, mulberry32(7));
      expect(arranged.map((question) => question.prompt).sort()).toEqual(before.map((question) => question.prompt).sort());
      for (const question of arranged) {
        const source = questions.find((item) => item.prompt === question.prompt);
        expect(source?.explain).toBe(question.explain);
        expect(question.choices.map((choice) => choice.id).sort().join("")).toBe(
          source?.choices.map((choice) => choice.id).sort().join(""),
        );
        expect(question.choices.filter((choice) => choice.correct)).toHaveLength(1);
      }
    }
  });

  it("does not leave every correct answer in slot 0", () => {
    const rigged: Question[] = [0, 1, 2, 3].map((index) => ({
      prompt: `題${index}`,
      explain: `說明${index}`,
      choices: [
        { id: "a", label: "對", correct: true },
        { id: "b", label: "錯一" },
        { id: "c", label: "錯二" },
        { id: "d", label: "錯三" },
      ],
    }));
    const arranged = arrangeQuiz(rigged, mulberry32(3));
    const positions = arranged.map((question) => correctIndex(question.choices));
    expect(positions.every((pos) => pos === 0)).toBe(false);
  });

  it("requires four unique choices and one correct answer in the bank", () => {
    const questions = Object.values(QUIZZES).flat();
    expect(questions.length).toBeGreaterThanOrEqual(35);
    for (const question of questions) {
      expect(question.choices).toHaveLength(4);
      expect(question.choices.filter((choice) => choice.correct)).toHaveLength(1);
      expect(new Set(question.choices.map((choice) => choice.id)).size).toBe(4);
    }
  });

  it("grades the choice that was placed in slot 2, not the slot number", () => {
    const placed = placeCorrect(QUIZZES.a1[0].choices, 2, () => 0);
    expect(placed[2].correct).toBe(true);
    expect(placed.filter((choice) => choice.correct)).toHaveLength(1);
    const pickedRight = Boolean(placed.find((choice) => choice.id === placed[2].id)?.correct);
    expect(pickedRight).toBe(true);
    for (const index of [0, 1, 3]) {
      expect(Boolean(placed[index].correct)).toBe(false);
    }
  });
});
