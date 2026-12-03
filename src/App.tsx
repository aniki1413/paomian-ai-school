import { useEffect, useState } from "react";
import { Bookshelf } from "./components/Bookshelf";
import { MapScreen } from "./components/MapScreen";
import { ParentView } from "./components/ParentView";
import { QuizCard } from "./components/QuizCard";
import { ResultView } from "./components/ResultView";
import { ScenePlayer } from "./components/ScenePlayer";
import { SponsorGate } from "./components/SponsorGate";
import { TitleScreen } from "./components/TitleScreen";
import { Workshop } from "./components/Workshop";
import { newBadges } from "./game/badges";
import { canFinishWorkshop, publishDraft, type ChatStats } from "./game/bot";
import { levelById, nextLevelId } from "./game/content";
import { episodeById } from "./game/episodes";
import { QUIZZES } from "./game/quizzes";
import { newlyUnlocked } from "./game/progress";
import { bumpStreak, localToday } from "./game/streak";
import { chapterOpen, emptySave, levelOpen, loadSave, writeSave } from "./game/save";
import { offerSponsor, type SponsorAd } from "./game/sponsor";
import { quizPoints, starsForQuiz, starsForWorkshop, workshopPoints } from "./game/stars";
import type { LessonId, LevelId, SaveV1, WorkshopId } from "./game/types";

type InstallPrompt = Event & { prompt: () => Promise<void> };

function iosDevice() {
  return typeof navigator !== "undefined" && /iPad|iPhone|iPod/.test(navigator.userAgent);
}

type Screen =
  | { name: "title" }
  | { name: "map" }
  | { name: "lesson"; id: string; attempt: number }
  | { name: "quiz"; id: LessonId; attempt: number }
  | { name: "workshop"; id: string; attempt: number }
  | { name: "result"; id: string; stars: 1 | 2 | 3; correct?: number; total?: number; points?: number; bestPoints?: number; attempt: number; badges: string[] }
  | { name: "shelf" }
  | { name: "parent" };

export function App() {
  const [save, setSave] = useState<SaveV1 | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: "title" });
  const [ad, setAd] = useState<SponsorAd | null>(null);
  const [freshIds, setFreshIds] = useState<LevelId[]>([]);
  const [chapterTwoBanner, setChapterTwoBanner] = useState(false);
  const [installEvent, setInstallEvent] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    setSave(loadSave());
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.name]);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!save) return <main className="page" />;

  function persist(next: SaveV1) {
    setSave(next);
    writeSave(next);
  }

  function noteUnlocks(before: SaveV1, after: SaveV1) {
    setFreshIds(newlyUnlocked(before, after));
    if (!chapterOpen(before, "b") && chapterOpen(after, "b")) setChapterTwoBanner(true);
  }

  function leaveMap(next: Screen) {
    setFreshIds([]);
    setChapterTwoBanner(false);
    setScreen(next);
  }

  function withStars(base: SaveV1, id: string, stars: number, points: number): SaveV1 {
    const prev = base.levels[id];
    return {
      ...base,
      streak: bumpStreak(base.streak, localToday()),
      levels: {
        ...base.levels,
        [id]: {
          stars: Math.max(prev?.stars ?? 0, stars),
          points: Math.max(prev?.points ?? 0, points),
        },
      },
    };
  }

  function openLevel(id: string, attempt = 0) {
    const level = levelById(id);
    if (!level) return;
    setScreen(level.kind === "lesson" ? { name: "lesson", id, attempt } : { name: "workshop", id, attempt });
  }

  function goNext(id: string) {
    const next = nextLevelId(id);
    if (!next) {
      setScreen({ name: "map" });
      return;
    }
    openLevel(next);
  }

  const lesson = screen.name === "lesson" ? episodeById(screen.id) : undefined;
  const quizId = screen.name === "quiz" ? screen.id : null;
  const workshopLevel = screen.name === "workshop" ? levelById(screen.id) : undefined;

  return (
    <main>
      {screen.name === "title" ? (
        <TitleScreen
          save={save}
          onStart={() => {
            const offer = offerSponsor(window.location.search);
            if (offer) {
              setAd(offer);
              return;
            }
            setScreen({ name: "map" });
          }}
        />
      ) : null}

      {screen.name === "map" ? (
        <MapScreen
          save={save}
          onBuddy={(id) => persist({ ...save, buddy: id })}
          onToggleMute={() => persist({ ...save, muted: !save.muted })}
          onToggleHaptics={() => persist({ ...save, haptics: save.haptics === false })}
          onReset={() => {
            setFreshIds([]);
            setChapterTwoBanner(false);
            persist(emptySave());
          }}
          onBack={() => leaveMap({ name: "title" })}
          onPlay={(id) => {
            setFreshIds([]);
            setChapterTwoBanner(false);
            openLevel(id);
          }}
          onShelf={() => leaveMap({ name: "shelf" })}
          onParent={() => leaveMap({ name: "parent" })}
          showInstall={Boolean(installEvent) && !iosDevice()}
          onInstall={() => void installEvent?.prompt()}
          freshIds={freshIds}
          chapterTwoBanner={chapterTwoBanner}
        />
      ) : null}

      {screen.name === "lesson" && lesson ? (
        <ScenePlayer
          key={`${screen.id}-${screen.attempt}`}
          title={lesson.title}
          beats={lesson.beats}
          muted={save.muted}
          onToggleMute={() => persist({ ...save, muted: !save.muted })}
          onBack={() => setScreen({ name: "map" })}
          doneLabel="進入小考"
          onDone={() => setScreen({ name: "quiz", id: lesson.id, attempt: screen.attempt })}
        />
      ) : null}

      {screen.name === "quiz" && quizId ? (
        <QuizCard
          key={`${quizId}-${screen.attempt}`}
          title={episodeById(quizId)?.title ?? quizId}
          remember={episodeById(quizId)?.remember ?? ""}
          boss={levelById(quizId)?.boss}
          questions={QUIZZES[quizId]}
          muted={save.muted}
          haptics={save.haptics !== false}
          buddy={save.buddy}
          attempt={screen.attempt}
          onBack={() => setScreen({ name: "map" })}
          onDone={(correct, total) => {
            const stars = starsForQuiz(correct, total);
            const points = quizPoints(correct, stars);
            const next = withStars(save, quizId, stars, points);
            noteUnlocks(save, next);
            persist(next);
            setScreen({
              name: "result",
              id: quizId,
              stars,
              correct,
              total,
              points,
              bestPoints: next.levels[quizId]?.points ?? points,
              attempt: screen.attempt,
              badges: newBadges(save, next),
            });
          }}
        />
      ) : null}

      {screen.name === "workshop" && workshopLevel ? (
        <Workshop
          key={`${workshopLevel.id}-${screen.attempt}`}
          level={workshopLevel}
          draft={save.draft}
          muted={save.muted}
          onToggleMute={() => persist({ ...save, muted: !save.muted })}
          onBack={() => setScreen({ name: "map" })}
          onDraft={(draft) => persist({ ...save, draft })}
          onFinish={(chat: ChatStats) => {
            const id = workshopLevel.id as WorkshopId;
            if (!canFinishWorkshop(id, save.draft, chat)) return;
            const stars = starsForWorkshop(id, save.draft, chat);
            const points = workshopPoints(stars);
            let next = withStars(save, workshopLevel.id, stars, points);
            if (workshopLevel.id === "b5") {
              const card = publishDraft(save.draft);
              const duplicate = save.works.some(
                (work) => work.name === card.name && JSON.stringify(work.rules) === JSON.stringify(card.rules),
              );
              if (!duplicate) next = { ...next, works: [...save.works, card] };
            }
            noteUnlocks(save, next);
            persist(next);
            setScreen({
              name: "result",
              id: workshopLevel.id,
              stars,
              points,
              bestPoints: next.levels[workshopLevel.id]?.points ?? points,
              attempt: screen.attempt,
              badges: newBadges(save, next),
            });
          }}
        />
      ) : null}

      {screen.name === "result" ? (
        <ResultView
          id={screen.id}
          stars={screen.stars}
          correct={screen.correct}
          total={screen.total}
          bestStars={save.levels[screen.id]?.stars ?? screen.stars}
          canNext={(() => {
            const next = nextLevelId(screen.id);
            const level = next ? levelById(next) : undefined;
            return Boolean(level && levelOpen(save, level));
          })()}
          canShelf={screen.id === "b5" && save.works.length > 0}
          onMap={() => setScreen({ name: "map" })}
          points={screen.points}
          bestPoints={screen.bestPoints}
          onReplay={() => openLevel(screen.id, screen.attempt + 1)}
          onQuizOnly={
            levelById(screen.id)?.kind === "lesson"
              ? () => setScreen({ name: "quiz", id: screen.id as LessonId, attempt: screen.attempt + 1 })
              : undefined
          }
          onNext={() => goNext(screen.id)}
          onShelf={() => setScreen({ name: "shelf" })}
          muted={save.muted}
          haptics={save.haptics !== false}
          attempt={screen.attempt}
          buddyId={save.buddy}
          badges={screen.badges}
        />
      ) : null}

      {screen.name === "shelf" ? <Bookshelf works={save.works} onBack={() => setScreen({ name: "map" })} /> : null}

      {screen.name === "parent" ? <ParentView save={save} onBack={() => setScreen({ name: "map" })} /> : null}

      {ad ? (
        <SponsorGate
          ad={ad}
          onDone={() => {
            setAd(null);
            setScreen({ name: "map" });
          }}
        />
      ) : null}
    </main>
  );
}
