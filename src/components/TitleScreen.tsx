import { BUDDIES, MAX_STARS, characterSrc } from "../game/content";
import { sumStars } from "../game/save";
import type { SaveV1 } from "../game/types";
import { useFocusHeading } from "../lib/focus";

export function TitleScreen({ save, onStart }: { save: SaveV1; onStart: () => void }) {
  const stars = sumStars(save);
  const heading = useFocusHeading();
  return (
    <section className="page stack" style={{ minHeight: "100dvh" }}>
      <p className="kicker">泡麵家族 · 請爸爸媽媽陪著讀</p>
      <h1 ref={heading} tabIndex={-1} className="title-hero">
        泡麵家
        <br />
        AI 小學堂
      </h1>
      <p style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, lineHeight: 1.55 }}>
        先看 AI 從哪裡來、哪裡會講錯，再用自己寫的規則，做一個只會照規則說話的機器人。
      </p>
      <div className="cover-grid" aria-label="泡麵家族">
        {BUDDIES.map((buddy) => (
          <figure key={buddy.id} className="cover-card" style={{ margin: 0 }}>
            <img src={characterSrc(buddy.img)} alt="" />
            <figcaption className="name-script">{buddy.name}</figcaption>
            <span className="muted" style={{ fontSize: "0.78rem", fontWeight: 800 }}>
              {buddy.role}
            </span>
          </figure>
        ))}
      </div>
      <button type="button" className="btn-main btn-block" onClick={onStart}>
        {stars > 0 ? "繼續闖關" : "開始闖關"}
      </button>
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        星星 {stars}/{MAX_STARS}
        {save.works.length ? ` · 作品 ${save.works.length}` : ""}
      </p>
      <p className="muted" style={{ margin: 0, lineHeight: 1.5, fontWeight: 700 }}>
        給大約 8 到 12 歲。沒有注音，完全免費。進度只留在這台裝置，不收集個人資料。
      </p>
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        版權 2026 泡麵勲
      </p>
    </section>
  );
}
