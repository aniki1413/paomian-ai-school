import { describe, expect, it } from "vitest";
import { resultCopy } from "./feedback";
import {
  BUDDY_CHEER,
  cheerFor,
  cheerLines,
  nextStreak,
  resultDetail,
  streakLabel,
} from "./cheer";
import type { BuddyId } from "./types";

const BUDDIES: BuddyId[] = ["dad", "mom", "lizhang", "ligan", "ohru", "idee", "goose"];

describe("cheer lines", () => {
  it("gives every buddy two right lines and two wrong lines", () => {
    for (const buddy of BUDDIES) {
      expect(BUDDY_CHEER[buddy].right).toHaveLength(2);
      expect(BUDDY_CHEER[buddy].wrong).toHaveLength(2);
      expect(cheerFor({ kind: "right", buddy, questionIndex: 0, attempt: 0 })).toBe(BUDDY_CHEER[buddy].right[0]);
      expect(cheerFor({ kind: "right", buddy, questionIndex: 2, attempt: 0 })).toBe(BUDDY_CHEER[buddy].right[1]);
      expect(cheerFor({ kind: "wrong", buddy, questionIndex: 2, attempt: 4 })).toBe(BUDDY_CHEER[buddy].wrong[1]);
    }
  });

  it("keeps every prompt in one seven-question stretch different from the next, and a four-question quiz unique", () => {
    for (const buddy of BUDDIES) {
      for (const kind of ["right", "wrong"] as const) {
        for (const attempt of [0, 1, 3]) {
          const lines = Array.from({ length: 7 }, (_, questionIndex) => cheerFor({ kind, buddy, questionIndex, attempt }));
          for (let index = 0; index < lines.length - 1; index += 1) expect(lines[index]).not.toBe(lines[index + 1]);
          expect(new Set(lines.slice(0, 4)).size).toBe(4);
          expect(lines[0]).not.toBe(lines[2]);
        }
      }
    }
  });

  it("never repeats the same sentence on two questions in a row", () => {
    for (const buddy of BUDDIES) {
      for (const kind of ["right", "wrong"] as const) {
        for (const attempt of [0, 1, 2, 5, 9]) {
          for (let questionIndex = 0; questionIndex < 16; questionIndex += 1) {
            const current = cheerFor({ kind, buddy, questionIndex, attempt });
            const next = cheerFor({ kind, buddy, questionIndex: questionIndex + 1, attempt });
            expect(current).not.toBe(next);
          }
        }
      }
    }
  });

  it("keeps every rotating line within 24 characters", () => {
    for (const line of cheerLines()) {
      expect([...line].length).toBeLessThanOrEqual(24);
    }
  });

  it("counts a streak up and clears it on a miss", () => {
    expect(nextStreak(0, true)).toBe(1);
    expect(nextStreak(2, true)).toBe(3);
    expect(nextStreak(3, false)).toBe(0);
    expect(streakLabel(2)).toBe("");
    expect(streakLabel(3)).toBe("連對 3 題 🔥");
    expect(streakLabel(9)).toBe("連對 9+ 題 🔥");
    expect(streakLabel(12)).toBe("連對 9+ 題 🔥");
  });

  it("starts result copy on the sentence the game already uses", () => {
    for (const stars of [1, 2, 3] as const) {
      expect(resultDetail(stars, false, 0)).toBe(resultCopy({ stars }).detail);
      expect(resultDetail(stars, false, 3)).toBe(resultCopy({ stars }).detail);
    }
    expect(resultDetail(1, true, 0)).toBe(resultCopy({ stars: 1, boss: true }).detail);
    expect(resultDetail(1, true, 2)).toBe("章節考要兩顆星，下一章才會打開。");
    expect(resultDetail(3, false, 1)).toBe("全對！今晚可以教爸爸媽媽。");
    expect(resultDetail(2, false, 2)).toBe("很穩！再練一次就能拿滿。");
  });
});
