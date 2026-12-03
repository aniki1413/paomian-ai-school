import { describe, expect, it } from "vitest";
import { emptySave, loadSave, writeSave } from "./save";
import type { PersonaCard, SaveV1 } from "./types";
import { removeWork, restoreWork } from "./works";

function card(id: string, name = id): PersonaCard {
  return {
    id,
    name,
    buddyId: "dad",
    greeting: "你好",
    tone: "溫柔",
    bio: "幫手",
    rules: [{ id: `${id}-r`, hear: "你好", say: "嗨" }],
    fallback: "還不會",
    createdAt: 1,
  };
}

function shelf(...ids: string[]): SaveV1 {
  return { ...emptySave(), works: ids.map((id, index) => card(id, ["甲", "乙", "丙"][index] ?? id)) };
}

describe("bookshelf works", () => {
  it("removeWork removes by id and keeps the order", () => {
    const save = shelf("a", "b", "c");
    const result = removeWork(save, "b");
    expect(result.index).toBe(1);
    expect(result.removed?.id).toBe("b");
    expect(result.removed?.name).toBe("乙");
    expect(result.save.works.map((work) => work.id)).toEqual(["a", "c"]);
    expect(save.works.map((work) => work.id)).toEqual(["a", "b", "c"]);
  });

  it("removeWork with an unknown id changes nothing", () => {
    const save = shelf("a", "b");
    const result = removeWork(save, "missing");
    expect(result.removed).toBeNull();
    expect(result.index).toBe(-1);
    expect(result.save).toBe(save);
  });

  it("restoreWork puts the card back at its old index", () => {
    const save = shelf("a", "b", "c");
    const removed = removeWork(save, "b");
    expect(removed.removed).not.toBeNull();
    const restored = restoreWork(removed.save, removed.removed as PersonaCard, removed.index);
    expect(restored.works.map((work) => work.id)).toEqual(["a", "b", "c"]);
    expect(restored.works[1]?.name).toBe("乙");
  });

  it("restoreWork does not duplicate an existing id", () => {
    const save = shelf("a", "b");
    expect(restoreWork(save, save.works[0] as PersonaCard, 1)).toBe(save);
    expect(save.works).toHaveLength(2);
  });

  it("a deleted robot stays deleted after writeSave and loadSave", () => {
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
    const save = shelf("a", "b");
    const removed = removeWork(save, "a");
    writeSave(removed.save);
    expect(loadSave().works.map((work) => work.id)).toEqual(["b"]);
  });
});
