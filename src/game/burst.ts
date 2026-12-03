/** 答對固定 8 片。過關時 1 星不炸，2 星 14 片，3 星 22 片。 */
export function burstCount(input: { kind: "right" | "clear"; stars?: number }) {
  if (input.kind === "right") return 8;
  if (input.stars === 3) return 22;
  if (input.stars === 2) return 14;
  return 0;
}

export const BURST_GLYPHS = ["⭐", "✨", "🌟", "🎉", "💛"] as const;

/** 角度與距離都由序號決定，測試與截圖才不會每次不同。 */
export function burstPiece(index: number) {
  const turns = index * 137.5;
  const dist = 48 + (index % 4) * 14;
  const radians = (turns * Math.PI) / 180;
  return {
    glyph: BURST_GLYPHS[index % BURST_GLYPHS.length],
    dx: Math.cos(radians) * dist,
    dy: Math.sin(radians) * dist,
    rot: turns,
  };
}
