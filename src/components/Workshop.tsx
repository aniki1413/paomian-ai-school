import { useState } from "react";
import { completeRules, makeId, repeatsEarlierHear, workshopReady } from "../game/bot";
import { BUDDIES, characterSrc } from "../game/content";
import type { DraftBot, Level, Tone } from "../game/types";
import { ChatPanel } from "./ChatPanel";
import { BackIcon, VolumeIcon } from "./icons";

const TONES: Tone[] = ["溫柔", "正經", "搞笑"];

export function Workshop({
  level,
  draft,
  muted,
  onToggleMute,
  onBack,
  onDraft,
  onFinish,
}: {
  level: Level;
  draft: DraftBot;
  muted: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  onDraft: (draft: DraftBot) => void;
  onFinish: (chattedNow: boolean) => void;
}) {
  const [chattedNow, setChattedNow] = useState(false);
  const ready = workshopReady(level.id as "b1" | "b2" | "b3" | "b4" | "b5", draft, chattedNow);
  const doneLabel =
    level.id === "b4" ? "完成試聊" : level.id === "b5" ? "發佈到成果書架" : level.id === "b3" ? "五則規則寫好了" : level.id === "b2" ? "個性寫好了" : "名字取好了";

  return (
    <section className="page stack">
      <header className="topbar">
        <button type="button" className="btn-ghost icon-btn" onClick={onBack} aria-label="回到地圖">
          <BackIcon />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="kicker">{level.boss ? "工坊 · 章節考" : "工坊"} · 沒有配音</p>
          <h1 style={{ fontSize: "1.35rem" }}>{level.title}</h1>
        </div>
        <button type="button" className="btn-ghost icon-btn" onClick={onToggleMute} aria-label={muted ? "打開聲音" : "關掉聲音"}>
          <VolumeIcon muted={muted} />
        </button>
      </header>
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        {level.blurb}
      </p>
      {level.id === "b1" ? <StepName draft={draft} onDraft={onDraft} /> : null}
      {level.id === "b2" ? <StepPersona draft={draft} onDraft={onDraft} /> : null}
      {level.id === "b3" ? <StepRules draft={draft} onDraft={onDraft} /> : null}
      {level.id === "b4" ? (
        <StepChat
          draft={draft}
          onDraft={onDraft}
          onSent={() => {
            setChattedNow(true);
            if (!draft.chatted) onDraft({ ...draft, chatted: true });
          }}
        />
      ) : null}
      {level.id === "b5" ? <StepPublish draft={draft} /> : null}
      <div className="dock">
        <button type="button" className="btn-main btn-block" disabled={!ready} onClick={() => onFinish(chattedNow)}>
          {doneLabel}
        </button>
        {ready ? null : <p className="muted" style={{ fontWeight: 800 }}>{hint(level.id, chattedNow)}</p>}
      </div>
    </section>
  );
}

function hint(id: string, chattedNow: boolean) {
  if (id === "b1") return "寫下名字、選一位家人當外觀，再寫一句招呼語。";
  if (id === "b2") return "選一種語氣，再寫一句自我介紹。";
  if (id === "b3") return "要寫滿五則，每一則都要有「聽到」和「回答」。";
  if (id === "b4") return chattedNow ? "再確認後備句。" : "先真的送出一句話，看看它怎麼回。";
  return "名字、個性、五則規則和試聊都完成，才能發佈。";
}

function StepName({ draft, onDraft }: { draft: DraftBot; onDraft: (draft: DraftBot) => void }) {
  return (
    <div className="stack">
      <p className="notice">取一個角色名字就好。不要填真實姓名、電話、住址或學校。</p>
      <label className="field">
        機器人的名字
        <input
          aria-label="機器人的名字"
          value={draft.name}
          maxLength={12}
          placeholder="例如：點心幫手"
          onChange={(event) => onDraft({ ...draft, name: event.target.value })}
        />
      </label>
      <p style={{ margin: 0, fontWeight: 900 }}>選外觀</p>
      <div className="buddy-grid">
        {BUDDIES.map((buddy) => (
          <button
            key={buddy.id}
            type="button"
            className={draft.buddyId === buddy.id ? "buddy-pick on" : "buddy-pick"}
            aria-label={buddy.name}
            aria-pressed={draft.buddyId === buddy.id}
            onClick={() => onDraft({ ...draft, buddyId: buddy.id })}
          >
            <img src={characterSrc(buddy.img)} alt="" />
            <span className="name-script">{buddy.name}</span>
          </button>
        ))}
      </div>
      <label className="field">
        招呼語
        <textarea
          aria-label="招呼語"
          value={draft.greeting}
          maxLength={40}
          placeholder="例如：我是點心幫手。"
          onChange={(event) => onDraft({ ...draft, greeting: event.target.value })}
        />
      </label>
    </div>
  );
}

function StepPersona({ draft, onDraft }: { draft: DraftBot; onDraft: (draft: DraftBot) => void }) {
  return (
    <div className="stack">
      <p style={{ margin: 0, fontWeight: 900 }}>語氣</p>
      <div className="tone-row">
        {TONES.map((tone) => (
          <button
            key={tone}
            type="button"
            className={draft.tone === tone ? "choice choice-good" : "choice"}
            aria-pressed={draft.tone === tone}
            onClick={() => onDraft({ ...draft, tone })}
          >
            {tone}
          </button>
        ))}
      </div>
      <label className="field">
        自我介紹
        <textarea
          aria-label="自我介紹"
          value={draft.bio}
          maxLength={40}
          placeholder="例如：我只照規則回答。"
          onChange={(event) => onDraft({ ...draft, bio: event.target.value })}
        />
      </label>
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        語氣只寫在卡片上。回答時它仍然只會說規則裡的話。
      </p>
    </div>
  );
}

function StepRules({ draft, onDraft }: { draft: DraftBot; onDraft: (draft: DraftBot) => void }) {
  const done = completeRules(draft).length;
  return (
    <div className="stack">
      <p className="notice">如果聽到這些字，就回答這句話。例如：聽到「肚子餓」，回答「先洗手再吃餅乾」。</p>
      <p style={{ margin: 0, fontWeight: 900 }}>
        已寫好 {done} / 5 則
      </p>
      {draft.rules.map((rule, index) => (
        <div key={rule.id} className="sticker rule-row" style={{ padding: "0.75rem" }}>
          <p style={{ margin: 0, fontWeight: 900 }}>第 {index + 1} 則</p>
          <label className="field">
            如果聽到
            <input
              aria-label={`第${index + 1}則聽到`}
              value={rule.hear}
              maxLength={24}
              placeholder="例如：肚子餓"
              onChange={(event) => updateRule(draft, onDraft, index, event.target.value, rule.say)}
            />
          </label>
          <label className="field">
            就回答
            <input
              aria-label={`第${index + 1}則回答`}
              value={rule.say}
              maxLength={40}
              placeholder="例如：先洗手再吃餅乾"
              onChange={(event) => updateRule(draft, onDraft, index, rule.hear, event.target.value)}
            />
          </label>
          {repeatsEarlierHear(draft.rules, index) ? (
            <p className="rule-warn">這則跟前面重複了，聊天時會先用第一則。</p>
          ) : null}
        </div>
      ))}
      {draft.rules.length < 8 ? (
        <button
          type="button"
          className="btn-ghost btn-block"
          onClick={() => onDraft({ ...draft, rules: [...draft.rules, { id: makeId("rule"), hear: "", say: "" }] })}
        >
          再加一則
        </button>
      ) : null}
    </div>
  );
}

function updateRule(draft: DraftBot, onDraft: (draft: DraftBot) => void, index: number, hear: string, say: string) {
  const rules = draft.rules.map((rule, ruleIndex) => (ruleIndex === index ? { ...rule, hear, say } : rule));
  onDraft({ ...draft, rules });
}

function StepChat({
  draft,
  onDraft,
  onSent,
}: {
  draft: DraftBot;
  onDraft: (draft: DraftBot) => void;
  onSent: () => void;
}) {
  return (
    <div className="stack">
      <label className="field">
        找不到規則時的後備句
        <textarea
          aria-label="後備句"
          value={draft.fallback}
          maxLength={40}
          onChange={(event) => onDraft({ ...draft, fallback: event.target.value })}
        />
      </label>
      <ChatPanel
        card={{
          name: draft.name || "機器人",
          greeting: draft.greeting,
          rules: draft.rules,
          fallback: draft.fallback,
        }}
        onSent={onSent}
      />
    </div>
  );
}

function StepPublish({ draft }: { draft: DraftBot }) {
  const buddy = BUDDIES.find((item) => item.id === draft.buddyId);
  return (
    <div className="stack">
      <div className="sticker" style={{ padding: "0.9rem" }}>
        <div className="row">
          {buddy ? <img src={characterSrc(buddy.img)} alt="" style={{ width: "4.5rem", height: "4.5rem", objectFit: "contain" }} /> : null}
          <div>
            <p className="name-script" style={{ margin: 0, fontSize: "2rem" }}>
              {draft.name || "還沒有名字"}
            </p>
            <p style={{ margin: 0, fontWeight: 800 }}>{draft.tone ? `${draft.tone} · ${draft.bio}` : "個性還沒寫"}</p>
          </div>
        </div>
        <p style={{ fontWeight: 800 }}>招呼語：{draft.greeting || "還沒有"}</p>
        <p style={{ fontWeight: 800 }}>規則 {completeRules(draft).length} 則 · {draft.chatted ? "已經試聊過" : "還沒試聊"}</p>
      </div>
      <div className="notice">
        <p style={{ margin: "0 0 0.35rem" }}>發佈前記得四句約定：</p>
        <p style={{ margin: 0 }}>它是工具。答案要再查。秘密不進對話。爸爸媽媽陪著用。</p>
      </div>
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        發佈後只留在這台裝置的成果書架。不能分享，也不能匯出。
      </p>
    </div>
  );
}
