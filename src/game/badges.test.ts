import { describe, expect, it } from "vitest";
import { MAX_STARS } from "./content";
import { emptySave } from "./save";
import type { PersonaCard, SaveV1 } from "./types";
import { earnedBadges, newBadges } from "./badges";

function withStars(stars: Record<string, number>, extra: Partial<SaveV1> = {}): SaveV1 {
  const save = emptySave();
  for (const [id, count] of Object.entries(stars)) save.levels[id] = { stars: count, points: 0 };
  return { ...save, ...extra, levels: save.levels };
}

const card = { id: "bot", name: "小", buddyId: "dad", greeting: "", tone: "溫柔", bio: "", rules: [], fallback: "", createdAt: 1 } as PersonaCard;

describe("badges come from the save", () => {
  it("checks each of the eight rules", () => {
    expect(earnedBadges(emptySave())).toEqual([]);
    expect(earnedBadges(withStars({ a1: 1 }))).toEqual(["first-step"]);
    expect(earnedBadges(withStars({ a2: 3 }))).toEqual(["first-step", "three-stars"]);
    expect(earnedBadges(withStars({ a1: 3, a2: 3, a3: 3, a4: 3, a5: 3 }))).toContain("perfect-5");
    expect(earnedBadges(withStars(Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"].map((id) => [id, 1]))))).toContain(
      "all-lessons",
    );
    expect(earnedBadges(withStars({ a8: 2 }))).toContain("boss");
    expect(earnedBadges(withStars({ a8: 1 }))).not.toContain("boss");
    expect(earnedBadges(withStars({ b3: 1 }))).toContain("maker");
    expect(earnedBadges(withStars({}, { works: [card] }))).toContain("published");
    const full = withStars(
      Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "b1", "b2", "b3", "b4", "b5"].map((id) => [id, 3])),
    );
    expect(earnedBadges(full)).toContain("full");
    expect(Object.values(full.levels).reduce((sum, level) => sum + level.stars, 0)).toBe(MAX_STARS);
  });

  it("deleting every robot keeps the published badge", () => {
    const published = withStars({ b5: 3 }, { works: [card] });
    expect(earnedBadges(published)).toContain("published");
    const deleted = withStars({ b5: 3 }, { works: [] });
    expect(earnedBadges(deleted)).toContain("published");
    expect(earnedBadges(withStars({}, { works: [] }))).not.toContain("published");
  });

  it("returns only the badges that are new", () => {
    const before = emptySave();
    const after = withStars({ a1: 3 });
    expect(newBadges(before, after)).toEqual(["first-step", "three-stars"]);
    expect(newBadges(after, withStars({ a1: 3, a2: 1 }))).toEqual([]);
  });
});
