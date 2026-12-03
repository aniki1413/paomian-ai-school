import { useEffect, useState } from "react";
import { burstPiece } from "../game/burst";
import { prefersReducedMotion } from "../lib/motion";

/** 減少動態時不畫碎片。約 1.2 秒後自己卸下，連按返回也不會留下。 */
export function Burst({ count }: { count: number }) {
  const [alive, setAlive] = useState(count > 0);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(() => setAlive(false), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  if (!alive || reduced || count <= 0) return null;

  return (
    <span className="burst" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const piece = burstPiece(index);
        return (
          <span
            key={index}
            className="burst-piece"
            style={{
              ["--dx" as string]: `${piece.dx.toFixed(2)}px`,
              ["--dy" as string]: `${piece.dy.toFixed(2)}px`,
              ["--rot" as string]: `${piece.rot}deg`,
            }}
          >
            {piece.glyph}
          </span>
        );
      })}
    </span>
  );
}
