import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { starClassName } from "../game/feedback";
import { ResultView } from "./ResultView";

function htmlFor(stars: 1 | 2 | 3) {
  return renderToStaticMarkup(
    createElement(ResultView, {
      id: "a1",
      stars,
      correct: stars,
      total: 4,
      bestStars: 3,
      canNext: false,
      canShelf: false,
      points: 180,
      bestPoints: 460,
      onMap: () => {},
      onReplay: () => {},
      onQuizOnly: () => {},
      onNext: () => {},
      onShelf: () => {},
    }),
  );
}

describe("result star marks", () => {
  it("keeps an empty large star free of the filled class", () => {
    expect(starClassName(false, true)).not.toContain("filled");
  });

  it("fills exactly the stars that were earned", () => {
    for (const stars of [1, 2, 3] as const) {
      const filled = htmlFor(stars).match(/class="star lg filled"/g) ?? [];
      expect(filled).toHaveLength(stars);
    }
  });

  it("offers the animation replay before a quiz-only retry", () => {
    const html = htmlFor(1);
    expect(html.indexOf("重看動畫＋小考")).toBeGreaterThan(-1);
    expect(html.indexOf("重看動畫＋小考")).toBeLessThan(html.indexOf("只重考小考"));
    expect(html).toContain("先過關。想再看懂一點，可以重看動畫。");
    expect(html).toContain("本次 180 分 · 最高 460 分");
  });
});
