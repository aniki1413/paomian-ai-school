import { describe, expect, it } from "vitest";
import { burstCount, burstPiece } from "./burst";

describe("burst counts", () => {
  it("uses a fixed table for a right answer and a clear", () => {
    expect(burstCount({ kind: "right" })).toBe(8);
    expect(burstCount({ kind: "right", stars: 1 })).toBe(8);
    expect(burstCount({ kind: "clear", stars: 1 })).toBe(0);
    expect(burstCount({ kind: "clear", stars: 2 })).toBe(14);
    expect(burstCount({ kind: "clear", stars: 3 })).toBe(22);
  });

  it("places pieces on a stable spiral", () => {
    const first = burstPiece(0);
    const next = burstPiece(1);
    expect(first.glyph).toBe("⭐");
    expect(first.rot).toBe(0);
    expect(next.rot).toBe(137.5);
    expect(Math.hypot(next.dx, next.dy)).toBeCloseTo(48 + 14, 5);
    expect(burstPiece(1).glyph).toBe("✨");
    expect(burstPiece(5).glyph).toBe("⭐");
  });
});
