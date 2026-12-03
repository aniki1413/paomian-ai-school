import { useState } from "react";
import { buddyById, characterSrc } from "../game/content";
import type { PersonaCard } from "../game/types";
import { useFocusHeading } from "../lib/focus";
import { ChatPanel } from "./ChatPanel";
import { BackIcon } from "./icons";

export function Bookshelf({ works, onBack }: { works: PersonaCard[]; onBack: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const heading = useFocusHeading();
  const card = works.find((item) => item.id === openId) ?? null;

  return (
    <section className="page stack">
      <header className="topbar">
        <button type="button" className="btn-ghost icon-btn" onClick={card ? () => setOpenId(null) : onBack} aria-label={card ? "回到書架" : "回到地圖"}>
          <BackIcon />
        </button>
        <div>
          <p className="kicker">成果書架</p>
          <h1 ref={heading} tabIndex={-1} style={{ fontSize: "1.5rem" }}>
            {card ? card.name : "自己做的機器人"}
          </h1>
        </div>
      </header>
      {card ? (
        <div className="stack">
          <div className="row">
            <img src={characterSrc(buddyById(card.buddyId).img)} alt="" style={{ width: "4.5rem", height: "4.5rem", objectFit: "contain" }} />
            <div>
              <p className="name-script" style={{ margin: 0, fontSize: "2rem" }}>
                {card.name}
              </p>
              <p style={{ margin: 0, fontWeight: 800 }}>
                {card.tone} · {card.bio}
              </p>
            </div>
          </div>
          <ChatPanel card={card} />
        </div>
      ) : works.length === 0 ? (
        <div className="sticker" style={{ padding: "1rem" }}>
          <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.5 }}>還沒有發佈的機器人。做完第二章，它就會出現在這裡。</p>
        </div>
      ) : (
        works.map((work) => {
          const buddy = buddyById(work.buddyId);
          return (
            <button key={work.id} type="button" className="choice" onClick={() => setOpenId(work.id)}>
              <span className="row">
                <img src={characterSrc(buddy.img)} alt="" style={{ width: "3rem", height: "3rem", objectFit: "contain" }} />
                <span>
                  <span className="name-script" style={{ fontSize: "1.6rem" }}>
                    {work.name}
                  </span>
                  <span className="muted" style={{ display: "block", fontWeight: 800 }}>
                    {work.rules.length} 則規則 · 點開就能聊
                  </span>
                </span>
              </span>
            </button>
          );
        })
      )}
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        只留在這台裝置。沒有分享，也沒有匯出。
      </p>
    </section>
  );
}
