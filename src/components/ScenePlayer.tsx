import { useEffect, useState } from "react";
import { buddyById, characterSrc } from "../game/content";
import { isTypingTarget, sceneKeyAction } from "../game/keys";
import { portraitFile } from "../game/portrait";
import type { Beat } from "../game/episodes";
import { shouldPlayVoice, voiceUrl } from "../game/voice";
import type { BuddyId } from "../game/types";
import { useFocusHeading } from "../lib/focus";
import { BackIcon, VolumeIcon } from "./icons";
import { Spoken } from "./Spoken";

const SPEAKER_NAME: Record<string, string> = {
  narrator: "旁白",
  box: "小盒子",
};

export function ScenePlayer({
  title,
  beats,
  muted,
  onToggleMute,
  onBack,
  onDone,
  doneLabel,
}: {
  title: string;
  beats: Beat[];
  muted: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  onDone: () => void;
  doneLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const heading = useFocusHeading();
  const [paused, setPaused] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const beat = beats[index];
  const last = index >= beats.length - 1;
  const seconds = Math.round(beats.reduce((sum, item) => sum + item.durationMs, 0) / 1000);

  useEffect(() => {
    const src = voiceUrl(beat.audio ?? "");
    if (!shouldPlayVoice(beat, muted) || !src) return;
    const audio = new Audio(src);
    void audio.play().catch(() => {});
    return () => {
      audio.pause();
    };
  }, [beat, muted]);

  useEffect(() => {
    if (!autoplay || paused || last) return;
    const timer = window.setTimeout(() => {
      setIndex((value) => Math.min(beats.length - 1, value + 1));
    }, beat.durationMs);
    return () => window.clearTimeout(timer);
  }, [autoplay, paused, last, beat.durationMs, beats.length, index]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const action = sceneKeyAction({ key: event.key, typing: isTypingTarget(target?.tagName) });
      if (!action) return;
      event.preventDefault();
      if (action === "pause") setPaused((value) => !value);
      if (action === "prev") setIndex((value) => Math.max(0, value - 1));
      if (action === "next" && !last) setIndex((value) => Math.min(beats.length - 1, value + 1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last, beats.length]);

  const speakerName =
    beat.speaker === "narrator" || beat.speaker === "box"
      ? SPEAKER_NAME[beat.speaker]
      : buddyById(beat.speaker as BuddyId).name;

  return (
    <section className="page stack" data-voice={shouldPlayVoice(beat, muted) ? "on" : "off"}>
      <header className="topbar">
        <button type="button" className="btn-ghost icon-btn" onClick={onBack} aria-label="回到地圖">
          <BackIcon />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="kicker">動畫課 · 約 {seconds} 秒</p>
          <h1 ref={heading} tabIndex={-1} className="screen-title">
            {title}
          </h1>
        </div>
        <button
          type="button"
          className="btn-ghost icon-btn"
          onClick={onToggleMute}
          aria-label={muted ? "打開聲音" : "關掉聲音"}
        >
          <VolumeIcon muted={muted} />
        </button>
      </header>

      <div
        className="stage"
        style={{ background: beat.bg }}
        data-speaker={beat.speaker}
        data-emotion={beat.emotion}
        data-audio={beat.audio ?? ""}
        data-paused={paused ? "true" : "false"}
      >
        <Portrait beat={beat} index={index} />
      </div>

      <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={beats.length} aria-valuenow={index + 1}>
        <span style={{ width: `${((index + 1) / beats.length) * 100}%` }} />
      </div>
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        第 {index + 1} / {beats.length} 句
        {paused ? " · 已暫停" : autoplay ? " · 自動播放" : " · 點一下換下一句"}
      </p>

      <div className="sticker" style={{ padding: "0.9rem 1rem" }} aria-live="polite">
        <p
          className={beat.speaker === "narrator" || beat.speaker === "box" ? undefined : "name-script"}
          style={{
            margin: 0,
            fontSize: beat.speaker === "narrator" || beat.speaker === "box" ? "1.25rem" : "1.85rem",
            fontWeight: 900,
            color: "var(--color-maroon)",
          }}
        >
          {speakerName}
        </p>
        <p style={{ margin: "0.35rem 0 0", fontSize: "1.12rem", fontWeight: 800, lineHeight: 1.55 }}>
          <Spoken who={beat.speaker} text={beat.text} />
        </p>
      </div>

      <div className="stack">
        <button
          type="button"
          className="btn-ghost btn-block"
          aria-pressed={autoplay}
          onClick={() => setAutoplay((value) => !value)}
        >
          {autoplay ? "關閉自動播放" : "打開自動播放"}
        </button>
        <div className="control-row">
          <button type="button" className="btn-ghost" onClick={() => setPaused((value) => !value)}>
            {paused ? "繼續" : "暫停"}
          </button>
          <button
            type="button"
            className="btn-ghost"
            disabled={index === 0}
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
          >
            上一句
          </button>
          {last ? (
            <button type="button" className="btn-main" onClick={onDone}>
              {doneLabel}
            </button>
          ) : (
            <button type="button" className="btn-main" onClick={() => setIndex((value) => value + 1)}>
              下一句
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Portrait({ beat, index }: { beat: Beat; index: number }) {
  if (beat.speaker === "narrator") {
    return (
      <div className="narrator-scene" key={index} data-narrator-art="family">
        <p className="narrator-bubble">旁白</p>
        <div className="narrator-cast">
          <img src={characterSrc("dad.png")} alt="泡麵" />
          <div className="glow-box glow-box-sm">小盒子</div>
          <img src={characterSrc("ligan.png")} alt="里幹事" />
        </div>
      </div>
    );
  }
  if (beat.speaker === "box") {
    return (
      <div className="glow-box" key={index}>
        小盒子
      </div>
    );
  }
  const buddy = buddyById(beat.speaker);
  const file = portraitFile(beat.speaker, beat.emotion, buddy.img);
  return (
    <div className="sway" key={index}>
      <img className={`portrait emo-${beat.emotion}`} src={characterSrc(file)} alt={buddy.name} />
    </div>
  );
}
