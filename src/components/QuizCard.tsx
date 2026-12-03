import { useEffect, useRef, useState } from "react";
import { arrangeQuiz } from "../game/arrange";
import { burstCount } from "../game/burst";
import { cheerFor, nextStreak, streakLabel } from "../game/cheer";
import { isInteractiveTarget, isTypingTarget, quizKeyAction } from "../game/keys";
import { answerVerdict, choiceFeedbackClass } from "../game/feedback";
import type { Question } from "../game/quizzes";
import type { BuddyId } from "../game/types";
import { buzz, playSfx } from "../lib/audio";
import { useFocusHeading } from "../lib/focus";
import { usePrefersReducedMotion } from "../lib/motion";
import { BackIcon } from "./icons";
import { Burst } from "./Burst";
import { Spoken } from "./Spoken";

type Mark = "hit" | "miss" | "todo";

export function QuizCard({
  title,
  remember,
  boss,
  questions,
  muted,
  haptics,
  buddy,
  attempt,
  onBack,
  onDone,
}: {
  title: string;
  remember: string;
  boss?: boolean;
  questions: Question[];
  muted: boolean;
  haptics: boolean;
  buddy: BuddyId;
  attempt: number;
  onBack: () => void;
  onDone: (correct: number, total: number) => void;
}) {
  const [arranged] = useState(() => arrangeQuiz(questions));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [marks, setMarks] = useState<Mark[]>(() => arranged.map(() => "todo"));
  const [streak, setStreak] = useState(0);
  const correctRef = useRef(0);
  const dockRef = useRef<HTMLButtonElement>(null);
  const reduced = usePrefersReducedMotion();
  const heading = useFocusHeading();
  const question = arranged[index];
  const last = index >= arranged.length - 1;
  const pickedChoice = question.choices.find((choice) => choice.id === picked);
  const verdict = picked ? answerVerdict(Boolean(pickedChoice?.correct)) : null;
  const cheer = verdict
    ? cheerFor({
        kind: pickedChoice?.correct ? "right" : "wrong",
        buddy,
        questionIndex: index,
        attempt,
      })
    : "";
  const streakText = streakLabel(streak);

  function choose(id: string) {
    if (picked) return;
    const right = Boolean(question.choices.find((item) => item.id === id)?.correct);
    playSfx("tap", { muted });
    if (right) {
      playSfx("right", { muted });
      buzz("right", haptics);
    } else {
      playSfx("wrong", { muted });
      buzz("wrong", haptics);
    }
    setPicked(id);
    setStreak((prev) => nextStreak(prev, right));
    if (right) correctRef.current += 1;
    setMarks((current) => current.map((mark, markIndex) => (markIndex === index ? (right ? "hit" : "miss") : mark)));
  }

  useEffect(() => {
    if (!picked) return;
    dockRef.current?.focus();
  }, [picked]);

  function next() {
    if (!picked) return;
    if (last) {
      onDone(correctRef.current, arranged.length);
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const action = quizKeyAction({
        key: event.key,
        picked: Boolean(picked),
        choiceCount: question.choices.length,
        typing: isTypingTarget(target?.tagName),
        interactive: isInteractiveTarget(target?.tagName),
      });
      if (!action) return;
      if (action.type === "choice") {
        const choice = question.choices[action.index];
        if (choice) choose(choice.id);
      }
      if (action.type === "next") {
        event.preventDefault();
        next();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section className="page stack quiz-page">
      <div className="stack quiz-body">
      <header className="topbar">
        <button type="button" className="btn-ghost icon-btn" onClick={onBack} aria-label="回到地圖">
          <BackIcon />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="kicker">{boss ? "章節考" : "小考"}</p>
          <h1 ref={heading} tabIndex={-1} className="screen-title">
            {title}
          </h1>
        </div>
      </header>
      <p className="notice">{remember}</p>
      <p className="quiz-meter">
        <span>第 {index + 1} / {arranged.length} 題</span>
        <span className="quiz-dots" aria-hidden="true">
          {marks.map((mark, markIndex) => (
            <span key={markIndex} className={`quiz-dot ${mark}`} />
          ))}
        </span>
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
        <div className="verdict-wrap">
          {pickedChoice?.correct ? <Burst count={burstCount({ kind: "right" })} /> : null}
          <p
            className={`quiz-verdict ${pickedChoice?.correct ? "good" : "bad"}`}
            role="status"
            aria-label={verdict.spoken}
          >
            <span className="quiz-verdict-title">
              <span aria-hidden="true">{verdict.mark} </span>
              {verdict.headline}
              {pickedChoice?.correct && reduced ? <span aria-hidden="true"> ✨</span> : null}
            </span>
            {verdict.detail ? <span className="quiz-verdict-sub">{verdict.detail}</span> : null}
          </p>
          <p className="quiz-cheer">
            <Spoken who={buddy} text={cheer} />
          </p>
          {streakText ? <p className="streak-chip">{streakText}</p> : null}
        </div>
      ) : null}
      {picked ? (
        <div className="sticker" style={{ padding: "0.8rem 0.9rem" }}>
          <p style={{ margin: 0, fontWeight: 800, lineHeight: 1.5 }}>{question.explain}</p>
        </div>
      ) : null}
      <p className="key-hint">鍵盤：1–4 選答案，Enter 下一題</p>
      </div>
      <button ref={dockRef} type="button" className="btn-main btn-block quiz-dock" disabled={!picked} onClick={next}>
        {last ? "看結果" : "下一題"}
      </button>
    </section>
  );
}
