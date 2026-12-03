import { parentSummary, starMarks } from "../game/parent";
import type { SaveV1 } from "../game/types";
import { useFocusHeading } from "../lib/focus";
import { BackIcon } from "./icons";

export function ParentView({ save, onBack }: { save: SaveV1; onBack: () => void }) {
  const summary = parentSummary(save);
  const heading = useFocusHeading();
  return (
    <section className="page stack parent-page">
      <header className="topbar no-print">
        <button type="button" className="btn-ghost icon-btn" onClick={onBack} aria-label="回到地圖">
          <BackIcon />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="kicker">陪讀</p>
          <h1 ref={heading} tabIndex={-1} style={{ fontSize: "1.55rem" }}>
            給爸爸媽媽看
          </h1>
        </div>
      </header>
      <article className="sticker" style={{ padding: "0.9rem" }}>
        <p className="kicker">總覽</p>
        <p style={{ margin: "0.3rem 0 0", fontWeight: 900, lineHeight: 1.6 }}>
          星星 {summary.stars}/{summary.maxStars}
          <br />
          總分 {summary.points}
          <br />
          徽章 {summary.badges}/{summary.badgeMax}
          <br />
          作品 {summary.works} 個
          <br />
          連續玩 {summary.streakDays} 天
        </p>
      </article>
      <article className="sticker" style={{ padding: "0.9rem" }}>
        <p className="kicker">八堂課</p>
        <ul className="parent-list">
          {summary.lessons.map((lesson) => (
            <li key={lesson.id} className="parent-lesson">
              第 {lesson.index} 課{"\u3000"}
              {lesson.title}
              {"\u3000"}
              {lesson.played ? (
                <>
                  {starMarks(lesson.stars)}
                  {"\u3000"}最高 {lesson.points} 分{"\u3000"}重點：{lesson.point}
                </>
              ) : (
                "還沒玩"
              )}
            </li>
          ))}
        </ul>
      </article>
      <article className="sticker" style={{ padding: "0.9rem" }}>
        <p className="kicker">今晚可以這樣聊</p>
        <ul className="parent-list">
          {summary.talks.map((talk) => (
            <li key={talk.id} className="parent-talk">
              {talk.ask}
            </li>
          ))}
        </ul>
      </article>
      <button type="button" className="btn-main btn-block no-print" onClick={() => window.print()}>
        列印這一頁
      </button>
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        iPhone：按分享鍵，選「加入主畫面」。
      </p>
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        版權 2026 泡麵勲
      </p>
    </section>
  );
}
