import { emptyDraft, makeId } from "./bot";
import { CHAPTERS, levelsIn } from "./content";
import type { BuddyId, ChapterId, Level, PersonaCard, SaveV1, Tone } from "./types";

function asStreak(value: unknown): SaveV1["streak"] {
  if (!value || typeof value !== "object") return undefined;
  const row = value as { last?: unknown; days?: unknown };
  if (typeof row.last !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(row.last)) return undefined;
  if (typeof row.days !== "number" || !Number.isFinite(row.days) || row.days < 1) return undefined;
  return { last: row.last, days: Math.floor(row.days) };
}

export const SAVE_KEY = "paomian-ai-school-v1";

const TONES: Tone[] = ["溫柔", "正經", "搞笑"];
const BUDDY_IDS: BuddyId[] = ["dad", "mom", "lizhang", "ligan", "ohru", "idee", "goose"];

export const emptySave = (): SaveV1 => ({
  version: 1,
  buddy: "dad",
  muted: false,
  haptics: true,
  levels: {},
  works: [],
  draft: emptyDraft(),
});

/** 普通關 1 星過關；章節考 a8、b5 要 2 星，下一章才會打開。 */
export function passedGate(level: Level, stars: number) {
  if (level.boss) return stars >= 2;
  return stars >= 1;
}

function asBuddy(value: unknown): BuddyId | null {
  return BUDDY_IDS.includes(value as BuddyId) ? (value as BuddyId) : null;
}

function asWorks(value: unknown): PersonaCard[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const card = item as Partial<PersonaCard>;
    const buddyId = asBuddy(card.buddyId);
    if (!buddyId || typeof card.id !== "string" || typeof card.name !== "string") return [];
    if (!TONES.includes(card.tone as Tone)) return [];
    const rules = Array.isArray(card.rules)
      ? card.rules.flatMap((rule) => {
          if (!rule || typeof rule !== "object") return [];
          const row = rule as { id?: unknown; hear?: unknown; say?: unknown };
          if (typeof row.id !== "string" || typeof row.hear !== "string" || typeof row.say !== "string") return [];
          return [{ id: row.id, hear: row.hear, say: row.say }];
        })
      : [];
    return [
      {
        id: card.id,
        name: card.name,
        buddyId,
        greeting: typeof card.greeting === "string" ? card.greeting : "",
        tone: card.tone as Tone,
        bio: typeof card.bio === "string" ? card.bio : "",
        rules,
        fallback: typeof card.fallback === "string" ? card.fallback : "",
        createdAt: typeof card.createdAt === "number" ? card.createdAt : 0,
      },
    ];
  });
}

export function loadSave(): SaveV1 {
  try {
    if (typeof localStorage === "undefined") return emptySave();
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return emptySave();
    const parsed = JSON.parse(raw) as Partial<SaveV1>;
    if (parsed.version !== 1 || !parsed.levels || typeof parsed.levels !== "object") return emptySave();
    const base = emptySave();
    const buddy = asBuddy(parsed.buddy) ?? base.buddy;
    const rawDraft = parsed.draft && typeof parsed.draft === "object" ? parsed.draft : base.draft;
    const draft = {
      ...base.draft,
      name: typeof rawDraft.name === "string" ? rawDraft.name : "",
      buddyId: asBuddy(rawDraft.buddyId),
      greeting: typeof rawDraft.greeting === "string" ? rawDraft.greeting : "",
      tone: TONES.includes(rawDraft.tone as Tone) ? (rawDraft.tone as Tone) : null,
      bio: typeof rawDraft.bio === "string" ? rawDraft.bio : "",
      rules: Array.isArray(rawDraft.rules)
        ? rawDraft.rules.flatMap((rule) => {
            if (!rule || typeof rule !== "object") return [];
            const row = rule as { id?: unknown; hear?: unknown; say?: unknown };
            if (typeof row.hear !== "string" || typeof row.say !== "string") return [];
            return [{ id: typeof row.id === "string" ? row.id : makeId("rule"), hear: row.hear, say: row.say }];
          })
        : base.draft.rules,
      fallback: typeof rawDraft.fallback === "string" ? rawDraft.fallback : base.draft.fallback,
      chatted: Boolean(rawDraft.chatted),
    };
    if (draft.rules.length === 0) draft.rules = base.draft.rules;
    return {
      version: 1,
      buddy,
      muted: Boolean(parsed.muted),
      haptics: typeof parsed.haptics === "boolean" ? parsed.haptics : true,
      streak: asStreak(parsed.streak),
      levels: parsed.levels,
      works: asWorks(parsed.works),
      draft,
    };
  } catch {
    return emptySave();
  }
}

export function writeSave(save: SaveV1) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

export function sumStars(save: SaveV1) {
  return Object.values(save.levels).reduce((sum, level) => sum + (level.stars || 0), 0);
}

export function sumPoints(save: SaveV1) {
  return Object.values(save.levels).reduce((sum, level) => sum + (level.points || 0), 0);
}

export function chapterOpen(save: SaveV1, id: ChapterId) {
  const index = CHAPTERS.findIndex((chapter) => chapter.id === id);
  if (index <= 0) return true;
  const prev = CHAPTERS[index - 1].id;
  return levelsIn(prev).every((level) => passedGate(level, save.levels[level.id]?.stars ?? 0));
}

export function levelOpen(save: SaveV1, level: Level) {
  if (!chapterOpen(save, level.chapter)) return false;
  const list = levelsIn(level.chapter);
  const index = list.findIndex((item) => item.id === level.id);
  if (index <= 0) return true;
  const prev = list[index - 1];
  return (save.levels[prev.id]?.stars ?? 0) >= 1;
}
