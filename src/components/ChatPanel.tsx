import { useState } from "react";
import { replyLabel, replyTo, type MatchVia } from "../game/bot";
import { styleGreeting } from "../game/tone";
import type { PersonaCard, Tone } from "../game/types";

type Line = {
  from: "user" | "bot";
  text: string;
  note?: string;
  tone?: Tone;
};

export function ChatPanel({
  card,
  onSent,
}: {
  card: Pick<PersonaCard, "rules" | "fallback" | "greeting" | "name"> & Partial<Pick<PersonaCard, "tone" | "bio">>;
  onSent?: (via: MatchVia) => void;
}) {
  const [text, setText] = useState("");
  const [turn, setTurn] = useState(0);
  const tone = card.tone ?? undefined;
  const greeting = card.greeting.trim();
  const [lines, setLines] = useState<Line[]>(
    greeting
      ? [{ from: "bot", text: tone ? styleGreeting(tone, greeting) : greeting, note: "這是你寫的招呼語", tone }]
      : [],
  );

  function send() {
    const input = text.trim();
    if (!input) return;
    const match = replyTo(card, input, tone ? { tone, turn } : {});
    setTurn((value) => value + 1);
    setLines((current) => [
      ...current,
      { from: "user", text: input },
      { from: "bot", text: match.text, note: replyLabel(match.via, tone), tone },
    ]);
    setText("");
    onSent?.(match.via);
  }

  return (
    <div className="stack">
      <p className="notice">這是依照你寫的規則說話。它不會編規則以外的答案。</p>
      <div className="stack" aria-live="polite">
        {lines.map((line, index) => (
          <div key={`${line.from}-${index}`} className={`bubble ${line.from}`}>
            <strong className={line.from === "bot" ? "name-script" : undefined}>
              {line.from === "user" ? "你" : card.name || "機器人"}
              {line.from === "bot" && line.tone ? (
                <span className="tone-badge" data-tone={line.tone}>
                  {line.tone}
                </span>
              ) : null}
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
