import { useState } from "react";
import { BUDDIES, CHAPTERS, MAX_STARS, characterSrc, levelsIn } from "../game/content";
import { MAP_BEST_STAR_NOTE } from "../game/feedback";
import { chapterOpen, levelOpen, sumPoints, sumStars } from "../game/save";
import type { BuddyId, SaveV1 } from "../game/types";
import { hapticsSupported, playSfx } from "../lib/audio";
import { BackIcon, LockIcon, Stars, VolumeIcon } from "./icons";

export function MapScreen({
  save,
  onBuddy,
  onToggleMute,
  onToggleHaptics,
  onReset,
  onBack,
  onPlay,
  onShelf,
}: {
  save: SaveV1;
  onBuddy: (id: BuddyId) => void;
  onToggleMute: () => void;
  onToggleHaptics: () => void;
  onReset: () => void;
  onBack: () => void;
  onPlay: (id: string) => void;
  onShelf: () => void;
}) {
  const [armReset, setArmReset] = useState(false);
  const buddy = BUDDIES.find((item) => item.id === save.buddy) ?? BUDDIES[0];
  const canVibrate = hapticsSupported();
  const hapticsOn = save.haptics !== false;
  return (
    <section className="page stack">
      <header className="topbar">
        <button type="button" className="btn-ghost icon-btn" onClick={onBack} aria-label="回到封面">
          <BackIcon />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="kicker">闖關地圖</p>
          <h1 style={{ fontSize: "1.6rem" }}>AI 小學堂</h1>
        </div>
        <button type="button" className="btn-ghost icon-btn" onClick={onToggleMute} aria-label={save.muted ? "打開聲音" : "關掉聲音"}>
          <VolumeIcon muted={save.muted} />
        </button>
      </header>

      <div className="sticker row" style={{ padding: "0.7rem" }}>
        <img src={characterSrc(buddy.img)} alt="" style={{ width: "4.2rem", height: "4.2rem", objectFit: "contain" }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="kicker" style={{ letterSpacing: "0.08em" }}>
            學伴 · {buddy.role}
          </p>
          <p className="name-script" style={{ margin: 0, fontSize: "2rem" }}>
            {buddy.name}
          </p>
          <p style={{ margin: 0, fontWeight: 800 }}>{buddy.line}</p>
        </div>
        <p style={{ margin: 0, fontWeight: 900, textAlign: "right" }}>
          星星 {sumStars(save)}/{MAX_STARS}
          <br />
          總分 {sumPoints(save)}
        </p>
      </div>
      <p className="muted" style={{ margin: 0, fontWeight: 800, lineHeight: 1.45 }}>
        {MAP_BEST_STAR_NOTE}
      </p>

      <div className="buddy-grid">
        {BUDDIES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === save.buddy ? "buddy-pick on" : "buddy-pick"}
            aria-pressed={item.id === save.buddy}
            onClick={() => {
              playSfx("tap", { muted: save.muted });
              onBuddy(item.id);
            }}
          >
            <img src={characterSrc(item.img)} alt="" />
            <span className="name-script">{item.name}</span>
          </button>
        ))}
      </div>

      {CHAPTERS.map((chapter) => {
        const open = chapterOpen(save, chapter.id);
        const levels = levelsIn(chapter.id);
        const cleared = levels.filter((level) => (save.levels[level.id]?.stars ?? 0) > 0).length;
        return (
          <article key={chapter.id} className="sticker" style={{ padding: "0.9rem", opacity: open ? 1 : 0.72 }}>
            <p className="kicker">
              {chapter.index} {open ? "" : "尚未解鎖"}
            </p>
            <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
              <h2 style={{ margin: 0, fontSize: "1.45rem" }}>{chapter.title}</h2>
              <p style={{ margin: 0, fontWeight: 900 }}>
                關卡 {cleared}/{levels.length}
              </p>
            </div>
            <p className="muted" style={{ margin: "0.15rem 0 0.7rem", fontWeight: 800 }}>
              {chapter.subtitle}
            </p>
            <div className="level-grid">
              {levels.map((level) => {
                const unlocked = levelOpen(save, level);
                const stars = save.levels[level.id]?.stars ?? 0;
                return (
                  <button
                    key={level.id}
                    type="button"
                    className="choice"
                    disabled={!unlocked}
                    data-stars={stars}
                    aria-label={level.title}
                    onClick={() => onPlay(level.id)}
                  >
                    <span className="level-line">
                      <span className="level-name">
                        {level.title}
                        {level.boss ? " · 章節考" : ""}
                      </span>
                      {unlocked ? null : <LockIcon />}
                    </span>
                    <span style={{ display: "inline-flex", marginTop: "0.35rem" }}>
                      <Stars count={stars} />
                    </span>
                  </button>
                );
              })}
            </div>
            {open || !chapter.unlockHint ? null : (
              <p className="muted" style={{ fontWeight: 800 }}>
                {chapter.unlockHint}
              </p>
            )}
          </article>
        );
      })}

      <article className="sticker" style={{ padding: "0.9rem" }}>
        <p className="kicker">成果書架</p>
        <h2 style={{ margin: "0.15rem 0" }}>自己做的機器人</h2>
        <p className="muted" style={{ margin: "0 0 0.7rem", fontWeight: 800 }}>
          只留在這台裝置。不能分享，也不能匯出。
        </p>
        <button type="button" className="btn-main btn-block" onClick={onShelf}>
          打開書架{save.works.length ? ` · ${save.works.length}` : ""}
        </button>
      </article>

      <article className="sticker settings-card" style={{ padding: "0.9rem" }}>
        <p className="kicker">設定</p>
        <h2 style={{ margin: "0.15rem 0 0.7rem", fontSize: "1.35rem" }}>聲音與裝置</h2>
        <div className="stack">
          <button type="button" className="btn-ghost btn-block" aria-pressed={!save.muted} onClick={onToggleMute}>
            聲音與音效　{save.muted ? "關" : "開"}
          </button>
          <button
            type="button"
            className="btn-ghost btn-block"
            aria-pressed={hapticsOn}
            disabled={!canVibrate}
            onClick={onToggleHaptics}
          >
            震動回饋　{hapticsOn ? "開" : "關"}
          </button>
          {canVibrate ? null : (
            <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
              這台裝置不支援震動
            </p>
          )}
        </div>
      </article>

      <div className="row" style={{ justifyContent: "space-between" }}>
        <p className="muted" style={{ margin: 0, fontSize: "0.85rem", fontWeight: 700 }}>
          版權 2026 泡麵勲
        </p>
        {armReset ? (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              onReset();
              setArmReset(false);
            }}
          >
            確定重設
          </button>
        ) : (
          <button type="button" className="btn-ghost" onClick={() => setArmReset(true)}>
            重設進度
          </button>
        )}
      </div>
    </section>
  );
}
