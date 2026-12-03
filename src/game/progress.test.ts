import { describe, expect, it } from "vitest";
import { emptySave } from "./save";
import { newlyUnlocked, nextLevelToPlay } from "./progress";
import type { SaveV1 } from "./types";

function withStars(stars: Record<string, number>): SaveV1 {
  const save = emptySave();
  for (const [id, count] of Object.entries(stars)) save.levels[id] = { stars: count, points: 0 };
  return save;
}

const lessons = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "b1", "b2", "b3", "b4", "b5"];

describe("next level", () => {
  it("points a new save at the first lesson", () => {
    expect(nextLevelToPlay(emptySave())).toBe("a1");
  });

  it("moves on once the current lesson has a star", () => {
    expect(nextLevelToPlay(withStars({ a1: 1 }))).toBe("a2");
  });

  it("stays on a chapter exam that only has one star", () => {
    const stars = Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "a7"].map((id) => [id, 1]));
    expect(nextLevelToPlay(withStars({ ...stars, a8: 1 }))).toBe("a8");
  });

  it("returns to the earliest level that is not a full three stars", () => {
    const stars = Object.fromEntries(lessons.map((id) => [id, id === "a3" ? 2 : 3]));
    expect(nextLevelToPlay(withStars(stars))).toBe("a3");
  });

  it("has nothing left when every level is a full three stars", () => {
    expect(nextLevelToPlay(withStars(Object.fromEntries(lessons.map((id) => [id, 3]))))).toBeNull();
  });
});

describe("newly unlocked levels", () => {
  it("opens the next lesson the first time a1 is cleared", () => {
    expect(newlyUnlocked(emptySave(), withStars({ a1: 1 }))).toEqual(["a2"]);
  });

  it("opens chapter two only after the exam has two stars", () => {
    const early = Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "a7"].map((id) => [id, 1]));
    const before = withStars(early);
    expect(newlyUnlocked(before, withStars({ ...early, a8: 2 }))).toEqual(["b1"]);
    expect(newlyUnlocked(before, withStars({ ...early, a8: 1 }))).toEqual([]);
  });
});
