import { useRef, useState } from "react";
import { answerVerdict, choiceFeedbackClass } from "../game/feedback";
import type { Question } from "../game/quizzes";
import { BackIcon } from "./icons";

export function QuizCard({
  title,
  remember,
  boss,
  questions,
  onBack,
  onDone,
}: {
  title: string;
  remember: string;
  boss?: boolean;
  questions: Question[];
  onBack: () => void;
  onDone: (correct: number, total: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const correctRef = useRef(0);
  const question = questions[index];
  const last = index >= questions.length - 1;
  const pickedChoice = question.choices.find((choice) => choice.id === picked);
  const verdict = picked ? answerVerdict(Boolean(pickedChoice?.correct)) : null;

  function choose(id: string) {
    if (picked) return;
    setPicked(id);
    if (question.choices.find((item) => item.id === id)?.correct) correctRef.current += 1;
  }

  function next() {
    if (!picked) return;
    if (last) {
      onDone(correctRef.current, questions.length);
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
  }

  return (
    <section className="page stack">
      <header className="topbar">
        <button type="button" className="btn-ghost icon-btn" onClick={onBack} aria-label="回到地圖">
          <BackIcon />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="kicker">{boss ? "章節考" : "小考"} · 沒有配音</p>
          <h1 className="screen-title">{title}</h1>
        </div>
      </header>
      <p className="notice">{remember}</p>
      <p className="muted" style={{ margin: 0, fontWeight: 800 }}>
        第 {index + 1} / {questions.length} 題
      </p>
      <h2 style={{ margin: 0, fontSize: "1.25rem", lineHeight: 1.45 }}>{question.prompt}</h2>
      <div className="stack">
        {question.choices.map((choice) => {
          const state = choiceFeedbackClass(picked, choice.id, Boolean(choice.correct));
          return (
            <button
              key={choice.id}
              type="button"
              className={`choice ${state}`}
              aria-disabled={picked ? true : undefined}
              aria-label={
                !picked
                  ? undefined
                  : choice.correct
                    ? `正確答案：${choice.label}`
                    : choice.id === picked
                      ? `你選的，不正確：${choice.label}`
                      : undefined
              }
              onClick={() => choose(choice.id)}
            >
              {state === "choice-right" ? "✓ " : state === "choice-wrong" ? "✕ " : ""}
              {choice.label}
            </button>
          );
        })}
      </div>
      {verdict ? (
        <p
          className={`quiz-verdict ${pickedChoice?.correct ? "good" : "bad"}`}
          role="status"
          aria-label={verdict.spoken}
        >
          <span className="quiz-verdict-title">
            <span aria-hidden="true">{verdict.mark} </span>
            {verdict.headline}
          </span>
          {verdict.detail ? <span className="quiz-verdict-sub">{verdict.detail}</span> : null}
        </p>
      ) : null}
      {picked ? (
        <div className="sticker" style={{ padding: "0.8rem 0.9rem" }}>
          <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.5 }}>{question.explain}</p>
        </div>
      ) : null}
      <button type="button" className="btn-main btn-block" disabled={!picked} onClick={next}>
        {last ? "看結果" : "下一題"}
      </button>
    </section>
  );
}
