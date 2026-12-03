import { useState } from "react";
import { chatProgressLabel, completeRules, EMPTY_CHAT, makeId, repeatsEarlierHear, workshopReady, type ChatStats, type MatchVia } from "../game/bot";
import { BUDDIES, characterSrc } from "../game/content";
import { RULE_EXAMPLES } from "../game/examples";
import { styleRuleReply } from "../game/tone";
import type { DraftBot, Level, Tone } from "../game/types";
import { useFocusHeading } from "../lib/focus";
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
  onFinish: (chat: ChatStats) => void;
}) {
  const [chat, setChat] = useState<ChatStats>(EMPTY_CHAT);
  const heading = useFocusHeading();
  const ready = workshopReady(level.id as "b1" | "b2" | "b3" | "b4" | "b5", draft, chat);
  const doneLabel =
    level.id === "b4" ? "完成試聊" : level.id === "b5" ? "發佈到成果書架" : level.id === "b3" ? "五則規則寫好了" : level.id === "b2" ? "個性寫好了" : "名字取好了";

  return (
    <section className="page stack">
      <header className="topbar">
        <button type="button" className="btn-ghost icon-btn" onClick={onBack} aria-label="回到地圖">
          <BackIcon />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="kicker">{level.boss ? "工坊 · 章節考" : "工坊"}</p>
          <h1 ref={heading} tabIndex={-1} style={{ fontSize: "1.35rem" }}>
            {level.title}
          </h1>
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
          onSent={(via) => {
            setChat((current) => addChat(current, via));
            if (!draft.chatted) onDraft({ ...draft, chatted: true });
          }}
        />
      ) : null}
      {level.id === "b5" ? <StepPublish draft={draft} /> : null}
      <div className="dock">
        <button type="button" className="btn-main btn-block" disabled={!ready} onClick={() => onFinish(chat)}>
          {doneLabel}
        </button>
        {ready ? null : <p className="muted" style={{ fontWeight: 800 }}>{hint(level.id, chat)}</p>}
      </div>
    </section>
  );
}

function addChat(current: ChatStats, via: MatchVia): ChatStats {
  return {
    sent: current.sent + 1,
    rules: current.rules + (via === "rule" ? 1 : 0),
    fallbacks: current.fallbacks + (via === "fallback" ? 1 : 0),
  };
}

function hint(id: string, chat: ChatStats) {
  if (id === "b1") return "寫下名字、選一位家人當外觀，再寫一句招呼語。";
  if (id === "b2") return "選一種語氣，再寫一句自我介紹。";
  if (id === "b3") return "重複的、太短的，或跟「聽到」一樣的，都不算進這五則。";
  if (id === "b4") return chatProgressLabel(chat);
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
  const sample = completeRules(draft)[0];
  const hear = sample?.hear ?? "下雨";
  const say = sample?.say ?? "記得帶傘";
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
      <div className="stack">
        <p style={{ margin: 0, fontWeight: 900 }}>同一句話，三種說法</p>
        <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
          {hear} → {say}
        </p>
        <div className="tone-preview-row">
          {TONES.map((tone) => (
            <button
              key={tone}
              type="button"
              className={draft.tone === tone ? "tone-card on" : "tone-card"}
              aria-pressed={draft.tone === tone}
              onClick={() => onDraft({ ...draft, tone })}
            >
              <span className="tone-badge" data-tone={tone}>
                {tone}
              </span>
              <p style={{ margin: "0.35rem 0 0" }}>{styleRuleReply(tone, say, 0)}</p>
            </button>
          ))}
        </div>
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
        語氣會改變它說話的樣子。你寫的規則內容不會變。
      </p>
    </div>
  );
}

function StepRules({ draft, onDraft }: { draft: DraftBot; onDraft: (draft: DraftBot) => void }) {
  const done = completeRules(draft).length;
  return (
    <div className="stack">
      <p className="notice">聽到哪些字，就回答哪一句。想放好幾個關鍵字，中間用「、」分開。每一則下面都有一個小例子可以參考。</p>
      <p style={{ margin: 0, fontWeight: 900 }}>已寫好 {done} / 5 則（重複的不算）</p>
      {draft.rules.map((rule, index) => {
        const example = RULE_EXAMPLES[index % RULE_EXAMPLES.length];
        return (
        <div key={rule.id} className="sticker rule-row" style={{ padding: "0.75rem" }}>
          <p style={{ margin: 0, fontWeight: 900 }}>
            第 {index + 1} 則 <span aria-hidden="true">{example.icon}</span>
          </p>
          <label className="field">
            如果聽到
            <input
              aria-label={`第${index + 1}則聽到`}
              value={rule.hear}
              maxLength={24}
              placeholder={example.hear}
              onChange={(event) => updateRule(draft, onDraft, index, event.target.value, rule.say)}
            />
          </label>
          <label className="field">
            就回答
            <input
              aria-label={`第${index + 1}則回答`}
              value={rule.say}
              maxLength={40}
              placeholder={example.say}
              onChange={(event) => updateRule(draft, onDraft, index, rule.hear, event.target.value)}
            />
          </label>
          {repeatsEarlierHear(draft.rules, index) ? (
            <p className="rule-warn">這則跟前面重複了，聊天時會先用第一則。</p>
          ) : null}
        </div>
        );
      })}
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
  onSent: (via: MatchVia) => void;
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
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        換一種語氣，同一句話會變喔（可以回上一關試試）。
      </p>
      <ChatPanel
        card={{
          name: draft.name || "機器人",
          greeting: draft.greeting,
          tone: draft.tone ?? undefined,
          bio: draft.bio,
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
