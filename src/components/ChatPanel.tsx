import { useState } from "react";
import { replyLabel, replyTo } from "../game/bot";
import type { PersonaCard } from "../game/types";

type Line = {
  from: "user" | "bot";
  text: string;
  note?: string;
};

export function ChatPanel({
  card,
  onSent,
}: {
  card: Pick<PersonaCard, "rules" | "fallback" | "greeting" | "name">;
  onSent?: () => void;
}) {
  const [text, setText] = useState("");
  const [lines, setLines] = useState<Line[]>(
    card.greeting.trim()
      ? [{ from: "bot", text: card.greeting.trim(), note: "這是你寫的招呼語" }]
      : [],
  );

  function send() {
    const input = text.trim();
    if (!input) return;
    const match = replyTo(card, input);
    setLines((current) => [
      ...current,
      { from: "user", text: input },
      { from: "bot", text: match.text, note: replyLabel(match.via) },
    ]);
    setText("");
    onSent?.();
  }

  return (
    <div className="stack">
      <p className="notice">這是依照你寫的規則說話。它不會編規則以外的答案。</p>
      <div className="stack" aria-live="polite">
        {lines.map((line, index) => (
          <div key={`${line.from}-${index}`} className={`bubble ${line.from}`}>
            <strong className={line.from === "bot" ? "name-script" : undefined}>
              {line.from === "user" ? "你" : card.name || "機器人"}
            </strong>
            <p style={{ margin: "0.2rem 0 0", fontWeight: 800, lineHeight: 1.45 }}>{line.text}</p>
            {line.note ? <p className="tag">{line.note}</p> : null}
          </div>
        ))}
      </div>
      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <input
          aria-label="跟機器人說"
          value={text}
          maxLength={80}
          placeholder="跟它說一句話"
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" className="btn-main">
          送出
        </button>
      </form>
    </div>
  );
}
