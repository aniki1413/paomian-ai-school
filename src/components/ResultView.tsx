import { useEffect, useState } from "react";
import { resultStatus } from "../game/keys";
import { badgeById } from "../game/badges";
import { burstCount } from "../game/burst";
import { resultDetail } from "../game/cheer";
import { buddyById, characterSrc, levelById } from "../game/content";
import { lowerThanBestNote, resultCopy } from "../game/feedback";
import type { SfxName } from "../game/sfx";
import type { BuddyId } from "../game/types";
import { buzz, playSfx } from "../lib/audio";
import { useFocusHeading } from "../lib/focus";
import { Burst } from "./Burst";
import { Stars } from "./icons";
import { Spoken } from "./Spoken";

const STAR_CUE: SfxName[] = ["star1", "star2", "star3"];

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
  muted = false,
  haptics = true,
  attempt = 0,
  buddyId = "dad",
  badges = [],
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
  muted?: boolean;
  haptics?: boolean;
  attempt?: number;
  buddyId?: BuddyId;
  badges?: string[];
}) {
  const level = levelById(id);
  const copy = resultCopy({ stars, boss: level?.boss });
  const detail = resultDetail(stars, level?.boss, attempt);
  const buddy = buddyById(buddyId);
  const kept = lowerThanBestNote(stars, bestStars);
  const heading = useFocusHeading();
  const blocked = Boolean(level?.boss && stars < 2);
  const summary = resultStatus({ stars, correct, blocked });
  const [burst, setBurst] = useState(0);
  const [badgeBurst, setBadgeBurst] = useState(false);

  useEffect(() => {
    const timers: number[] = [];
    for (let index = 0; index < stars; index += 1) {
      const cue = STAR_CUE[index];
      timers.push(
        window.setTimeout(() => {
          playSfx(cue, { muted });
        }, index * 260),
      );
    }
    if (stars >= 2) {
      timers.push(
        window.setTimeout(() => {
          playSfx("clear", { muted });
          buzz("clear", haptics);
          setBurst(burstCount({ kind: "clear", stars }));
        }, stars * 260),
      );
    }
    if (badges.length > 0) {
      timers.push(
        window.setTimeout(() => {
          playSfx("badge", { muted });
          buzz("badge", haptics);
          setBadgeBurst(true);
        }, stars * 260 + (stars >= 2 ? 200 : 0)),
      );
    }
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [stars, muted, haptics, badges]);

  return (
    <section className="page stack" style={{ minHeight: "100dvh", justifyContent: "center" }}>
      <p className="kicker">{level?.boss ? "章節考" : "這一關"}</p>
      <div className="result-buddy">
        <img src={characterSrc(buddy.img)} alt="" />
        <p style={{ margin: 0, fontWeight: 800 }}>
          <Spoken who={buddy.id} text={buddy.line} />
        </p>
      </div>
      <h1 ref={heading} tabIndex={-1} style={{ margin: 0, fontSize: "2rem" }}>
        {copy.headline}
      </h1>
      <p className="sr-only" role="status">
        {summary}
      </p>
      <p style={{ margin: 0, fontWeight: 800 }}>{level?.title}</p>
      <div className="result-stars">
        <Stars count={stars} large pop />
        {burst > 0 ? <Burst count={burst} /> : null}
        {badgeBurst ? <Burst count={10} /> : null}
      </div>
      {badges.map((id) => {
        const badge = badgeById(id);
        if (!badge) return null;
        return (
          <p key={id} className="badge-new" style={{ margin: 0, fontWeight: 900 }}>
            新徽章：{badge.emoji} {badge.name}
          </p>
        );
      })}
      <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.5 }}>{detail}</p>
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
