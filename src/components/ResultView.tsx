import { levelById } from "../game/content";
import { lowerThanBestNote, resultCopy } from "../game/feedback";
import { Stars } from "./icons";

export function ResultView({
  id,
  stars,
  correct,
  total,
  bestStars,
  canNext,
  canShelf,
  points,
  bestPoints,
  onMap,
  onReplay,
  onQuizOnly,
  onNext,
  onShelf,
}: {
  id: string;
  stars: 1 | 2 | 3;
  correct?: number;
  total?: number;
  bestStars: number;
  canNext: boolean;
  canShelf: boolean;
  points?: number;
  bestPoints?: number;
  onMap: () => void;
  onReplay: () => void;
  onQuizOnly?: () => void;
  onNext: () => void;
  onShelf: () => void;
}) {
  const level = levelById(id);
  const copy = resultCopy({ stars, boss: level?.boss });
  const kept = lowerThanBestNote(stars, bestStars);

  return (
    <section className="page stack" style={{ minHeight: "100dvh", justifyContent: "center" }}>
      <p className="kicker">{level?.boss ? "章節考" : "這一關"}</p>
      <h1 style={{ margin: 0, fontSize: "2rem" }}>{copy.headline}</h1>
      <p style={{ margin: 0, fontWeight: 800 }}>{level?.title}</p>
      <Stars count={stars} large />
      <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.5 }}>{copy.detail}</p>
      {kept ? <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.5 }}>{kept}</p> : null}
      {typeof correct === "number" && typeof total === "number" ? (
        <p style={{ margin: 0, fontWeight: 900 }}>答對 {correct} / {total}</p>
      ) : null}
      {typeof points === "number" && typeof bestPoints === "number" ? (
        <p style={{ margin: 0, fontWeight: 900 }}>本次 {points} 分 · 最高 {bestPoints} 分</p>
      ) : null}
      <button type="button" className="btn-main btn-block" onClick={onMap}>
        回到地圖
      </button>
      {canNext ? (
        <button type="button" className="btn-ghost btn-block" onClick={onNext}>
          下一關
        </button>
      ) : null}
      {canShelf ? (
        <button type="button" className="btn-ghost btn-block" onClick={onShelf}>
          打開成果書架
        </button>
      ) : null}
      <button type="button" className="btn-ghost btn-block" onClick={onReplay}>
        {onQuizOnly ? "重看動畫＋小考" : "再練一次"}
      </button>
      {onQuizOnly ? (
        <button type="button" className="btn-ghost btn-block" onClick={onQuizOnly}>
          只重考小考
        </button>
      ) : null}
    </section>
  );
}
