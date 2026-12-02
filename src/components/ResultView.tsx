import { levelById } from "../game/content";
import { Stars } from "./icons";

export function ResultView({
  id,
  stars,
  correct,
  total,
  canNext,
  canShelf,
  onMap,
  onReplay,
  onNext,
  onShelf,
}: {
  id: string;
  stars: 1 | 2 | 3;
  correct?: number;
  total?: number;
  canNext: boolean;
  canShelf: boolean;
  onMap: () => void;
  onReplay: () => void;
  onNext: () => void;
  onShelf: () => void;
}) {
  const level = levelById(id);
  const bossBlocked = Boolean(level?.boss && stars < 2);
  const headline = bossBlocked ? "再練一次" : "過關";
  const detail = bossBlocked
    ? "章節考要兩顆星，下一章才會打開。"
    : stars === 3
      ? "三顆星。這一關的要求都完成了。"
      : stars === 2
        ? "兩顆星。可以往下，也可以再練一次。"
        : "一顆星。下一關可以打開。想再練也可以。";

  return (
    <section className="page stack" style={{ minHeight: "100dvh", justifyContent: "center" }}>
      <p className="kicker">{level?.boss ? "章節考" : "這一關"}</p>
      <h1 style={{ margin: 0, fontSize: "2rem" }}>{headline}</h1>
      <p style={{ margin: 0, fontWeight: 800 }}>{level?.title}</p>
      <Stars count={stars} large />
      <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.5 }}>{detail}</p>
      {typeof correct === "number" && typeof total === "number" ? (
        <p style={{ margin: 0, fontWeight: 900 }}>答對 {correct} / {total}</p>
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
        再練一次
      </button>
    </section>
  );
}
