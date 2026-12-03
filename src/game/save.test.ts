import { describe, expect, it } from "vitest";
import { levelById } from "./content";
import { chapterOpen, emptySave, levelOpen, loadSave, passedGate, sumPoints, writeSave, SAVE_KEY } from "./save";
import type { Level, SaveV1 } from "./types";

function level(id: string): Level {
  const found = levelById(id);
  if (!found) throw new Error(id);
  return found;
}

function withStars(stars: Record<string, number>): SaveV1 {
  const save = emptySave();
  for (const [id, count] of Object.entries(stars)) {
    save.levels[id] = { stars: count, points: 0 };
  }
  return save;
}

const early = ["a1", "a2", "a3", "a4", "a5", "a6", "a7"];

describe("unlock rules", () => {
  it("opens the first level and keeps the next one shut", () => {
    expect(levelOpen(emptySave(), level("a1"))).toBe(true);
    expect(levelOpen(emptySave(), level("a2"))).toBe(false);
    expect(chapterOpen(emptySave(), "a")).toBe(true);
    expect(chapterOpen(emptySave(), "b")).toBe(false);
  });

  it("lets one star open the next normal level", () => {
    const save = withStars({ a1: 1 });
    expect(levelOpen(save, level("a2"))).toBe(true);
    expect(levelOpen(save, level("a3"))).toBe(false);
  });

  it("keeps chapter two shut until the chapter exam has two stars", () => {
    const base = Object.fromEntries(early.map((id) => [id, 1]));
    expect(levelOpen(withStars(base), level("a8"))).toBe(true);
    expect(passedGate(level("a8"), 1)).toBe(false);
    expect(passedGate(level("a8"), 2)).toBe(true);
    expect(chapterOpen(withStars({ ...base, a8: 1 }), "b")).toBe(false);
    expect(levelOpen(withStars({ ...base, a8: 1 }), level("b1"))).toBe(false);
    expect(chapterOpen(withStars({ ...base, a8: 2 }), "b")).toBe(true);
    expect(levelOpen(withStars({ ...base, a8: 2 }), level("b1"))).toBe(true);
  });

  it("still requires every earlier level, not only the exam", () => {
    const base = Object.fromEntries(early.map((id) => [id, 1]));
    delete base.a3;
    expect(chapterOpen(withStars({ ...base, a8: 3 }), "b")).toBe(false);
  });

  it("opens the next workshop after one star, and the workshop exam needs two", () => {
    const base = Object.fromEntries([...early, "a8"].map((id) => [id, id === "a8" ? 2 : 1]));
    expect(levelOpen(withStars(base), level("b2"))).toBe(false);
    expect(levelOpen(withStars({ ...base, b1: 1 }), level("b2"))).toBe(true);
    expect(passedGate(level("b5"), 1)).toBe(false);
    expect(passedGate(level("b5"), 2)).toBe(true);
    expect(passedGate(level("b1"), 1)).toBe(true);
  });

  it("adds level points into the map total", () => {
    const save = withStars({ a1: 3, a2: 1 });
    save.levels.a1.points = 400;
    save.levels.a2.points = 120;
    expect(sumPoints(save)).toBe(520);
  });

  it("round-trips stars, mute and works", () => {
    const memory = new Map<string, string>();
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => memory.get(key) ?? null,
        setItem: (key: string, value: string) => memory.set(key, value),
        removeItem: (key: string) => memory.delete(key),
        clear: () => memory.clear(),
        key: (index: number) => [...memory.keys()][index] ?? null,
        get length() {
          return memory.size;
        },
      },
    });
    const save = withStars({ a1: 3 });
    save.muted = true;
    save.works = [
      {
        id: "bot-1",
        name: "點心幫手",
        buddyId: "ligan",
        greeting: "你好",
        tone: "溫柔",
        bio: "只照規則",
        rules: [{ id: "r1", hear: "肚子餓", say: "先洗手" }],
        fallback: "我還不會",
        createdAt: 10,
      },
    ];
    writeSave(save);
    const loaded = loadSave();
    expect(loaded.muted).toBe(true);
    expect(loaded.levels.a1.stars).toBe(3);
    expect(loaded.works[0]?.name).toBe("點心幫手");
    expect(loaded.works[0]?.rules[0]?.say).toBe("先洗手");
  });

  it("turns haptics on for an old save and keeps a later choice", () => {
    const memory = new Map<string, string>();
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => memory.get(key) ?? null,
        setItem: (key: string, value: string) => memory.set(key, value),
        removeItem: (key: string) => memory.delete(key),
        clear: () => memory.clear(),
        key: (index: number) => [...memory.keys()][index] ?? null,
        get length() {
          return memory.size;
        },
      },
    });
    memory.set(SAVE_KEY, JSON.stringify({ version: 1, buddy: "mom", muted: false, levels: { a1: { stars: 1, points: 10 } }, works: [] }));
    const loaded = loadSave();
    expect(loaded.haptics).toBe(true);
    expect(loaded.levels.a1.stars).toBe(1);
    writeSave(loaded);
    expect(loadSave().haptics).toBe(true);
    writeSave({ ...loaded, haptics: false });
    expect(loadSave().haptics).toBe(false);
    writeSave({ ...loaded, haptics: true });
    expect(loadSave().haptics).toBe(true);
    expect(loadSave().streak).toBeUndefined();
    writeSave({ ...loaded, streak: { last: "2026-12-03", days: 4 } });
    expect(loadSave().streak).toEqual({ last: "2026-12-03", days: 4 });
  });
});
