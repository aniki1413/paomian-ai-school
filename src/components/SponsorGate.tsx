import { useEffect, useState } from "react";
import { sponsorAd, sponsorLink, type SponsorAd } from "../game/sponsor";
import { characterSrc } from "../game/content";
import { ConfirmDialog } from "./ConfirmDialog";

export function SponsorGate({ ad, onDone }: { ad: SponsorAd; onDone: () => void }) {
  const [phase, setPhase] = useState<"offer" | "play">("offer");
  const [askLink, setAskLink] = useState(false);
  const [copied, setCopied] = useState(false);
  const link = sponsorLink();

  async function copyLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const input = document.createElement("textarea");
      input.value = link;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
  }

  useEffect(() => {
    if (phase !== "offer") return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onDone();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, onDone]);

  return (
    <>
    <div className={askLink ? "overlay overlay-solid" : "overlay"} role="presentation">
      {phase === "offer" ? (
        <div className="sticker dialog" role="dialog" aria-modal="true" aria-labelledby="sponsor-offer-title">
          <div className="row" style={{ alignItems: "flex-end" }}>
            <img src={characterSrc("dad.png")} alt="" style={{ width: "5.5rem", height: "6.2rem", objectFit: "contain" }} />
            <div>
              <p className="name-script" style={{ margin: 0, fontSize: "2rem", color: "var(--color-maroon)" }}>
                泡麵
              </p>
              <p id="sponsor-offer-title" style={{ margin: 0, fontWeight: 800, lineHeight: 1.45 }}>
                把拔有一則小通知，想看的話再按。不看也沒關係，闖關進度不會少。
              </p>
            </div>
          </div>
          <p className="muted" style={{ fontWeight: 800 }}>
            這是{ad.sponsor}提供的內容，主要寫給爸爸媽媽看。
          </p>
          <div className="stack">
            <button type="button" className="btn-main btn-block" onClick={() => setPhase("play")}>
              泡麵把拔自肥廣告時間
            </button>
            <button type="button" className="btn-ghost btn-block" onClick={onDone}>
              下次再說
            </button>
          </div>
        </div>
      ) : (
        <Player
          ad={ad}
          onDone={onDone}
          onAsk={() => {
            setCopied(false);
            setAskLink(true);
          }}
        />
      )}
    </div>
    {askLink && link ? (
      <ConfirmDialog
        title="即將離開遊戲"
        body="你即將前往外部網站（泡麵的 Facebook 粉絲專頁）。小朋友請先問過爸爸媽媽喔！"
        confirmLabel="確定前往"
        cancelLabel="留在遊戲"
        onCancel={() => setAskLink(false)}
        onConfirm={() => {
          const opened = window.open(link, "_blank", "noopener,noreferrer");
          if (opened) setAskLink(false);
        }}
        extra={
          <button type="button" className="btn-ghost btn-block" onClick={() => void copyLink()}>
            {copied ? "已複製" : "複製網址"}
          </button>
        }
      />
    ) : null}
    </>
  );
}

function Player({ ad, onDone, onAsk }: { ad: SponsorAd; onDone: () => void; onAsk: () => void }) {
  const [left, setLeft] = useState(ad.seconds);
  const ready = left <= 0;

  useEffect(() => {
    if (left <= 0) return;
    const timer = window.setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);

  return (
    <div className="sticker dialog" role="dialog" aria-modal="true" aria-labelledby="sponsor-play-title">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="notice" style={{ padding: "0.15rem 0.55rem" }}>
          贊助內容
        </span>
        <button type="button" className="btn-ghost icon-btn" onClick={onDone} aria-label="先跳過">
          ✕
        </button>
      </div>
      <p className="muted" style={{ margin: "0.4rem 0", fontWeight: 900 }} aria-live="polite">
        {ready ? "可以繼續了" : `還有 ${left} 秒`}
      </p>
      <p className="name-script" style={{ margin: 0, fontSize: "1.7rem", color: "var(--color-maroon)" }}>
        泡麵 · {ad.sponsor}
      </p>
      <h2 id="sponsor-play-title" style={{ margin: "0.2rem 0 0.4rem", fontSize: "1.35rem" }}>
        {ad.title}
      </h2>
      <img src={characterSrc("dad.png")} alt="" style={{ width: "6rem", height: "6rem", objectFit: "contain" }} />
      <p style={{ fontWeight: 800, lineHeight: 1.55 }}>{ad.body}</p>
      <p className="notice">{ad.notice}</p>
      <div className="stack" style={{ marginTop: "0.8rem" }}>
        {ready ? (
          <button type="button" className="btn-ghost btn-block" onClick={onAsk}>
            {sponsorAd.linkLabel}
          </button>
        ) : (
          <p className="muted" style={{ margin: 0, fontWeight: 800, textAlign: "center" }}>
            倒數還沒完，也可以按 ✕ 先跳過。
          </p>
        )}
        {ready ? (
          <button type="button" className="btn-main btn-block" onClick={onDone}>
            繼續遊戲
          </button>
        ) : null}
      </div>
    </div>
  );
}
