import { describe, expect, it } from "vitest";
import { emptySave } from "./save";
import type { SaveV1 } from "./types";
import { parentSummary, starMarks } from "./parent";

function withStars(stars: Record<string, number>, points = 80): SaveV1 {
  const save = emptySave();
  for (const [id, count] of Object.entries(stars)) save.levels[id] = { stars: count, points };
  return save;
}

describe("parent summary", () => {
  it("says every lesson is still unplayed on a new save", () => {
    const summary = parentSummary(emptySave());
    expect(summary.stars).toBe(0);
    expect(summary.points).toBe(0);
    expect(summary.badges).toBe(0);
    expect(summary.works).toBe(0);
    expect(summary.streakDays).toBe(0);
    expect(summary.lessons).toHaveLength(8);
    expect(summary.talks).toHaveLength(8);
    expect(summary.lessons.every((lesson) => !lesson.played)).toBe(true);
  });

  it("keeps unplayed lessons empty and shows a lesson that has stars", () => {
    const summary = parentSummary(withStars({ a1: 2, a3: 1 }));
    const first = summary.lessons[0];
    expect(first.played).toBe(true);
    expect(first.stars).toBe(2);
    expect(starMarks(first.stars)).toBe("★★☆");
    expect(summary.lessons[1].played).toBe(false);
    expect(summary.lessons[2].points).toBe(80);
    expect(summary.talks.map((talk) => talk.id)).toEqual(["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"]);
  });

  it("counts a full save", () => {
    const ids = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "b1", "b2", "b3", "b4", "b5"];
    const save = withStars(Object.fromEntries(ids.map((id) => [id, 3])), 100);
    save.works = [
      {
        id: "bot",
        name: "小",
        buddyId: "dad",
        greeting: "",
        tone: "溫柔",
        bio: "",
        rules: [],
        fallback: "",
        createdAt: 1,
      },
    ];
    const summary = parentSummary(save);
    expect(summary.stars).toBe(39);
    expect(summary.badges).toBe(8);
    expect(summary.works).toBe(1);
    expect(summary.lessons.every((lesson) => lesson.played && lesson.stars === 3)).toBe(true);
  });
});
