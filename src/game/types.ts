export type BuddyId = "dad" | "mom" | "lizhang" | "ligan" | "ohru" | "idee" | "goose";

export type ChapterId = "a" | "b";

export type LessonId = "a1" | "a2" | "a3" | "a4" | "a5" | "a6" | "a7" | "a8";

export type WorkshopId = "b1" | "b2" | "b3" | "b4" | "b5";

export type LevelId = LessonId | WorkshopId;

export type Tone = "溫柔" | "正經" | "搞笑";

export type Rule = {
  id: string;
  hear: string;
  say: string;
};

export type PersonaCard = {
  id: string;
  name: string;
  buddyId: BuddyId;
  greeting: string;
  tone: Tone;
  bio: string;
  rules: Rule[];
  fallback: string;
  createdAt: number;
};

export type DraftBot = {
  name: string;
  buddyId: BuddyId | null;
  greeting: string;
  tone: Tone | null;
  bio: string;
  rules: Rule[];
  fallback: string;
  chatted: boolean;
};

export type LevelScore = {
  stars: number;
  points: number;
};

export type SaveV1 = {
  version: 1;
  buddy: BuddyId;
  muted: boolean;
  /** 選填。舊存檔沒有這個欄位時，載入後當成開。 */
  haptics?: boolean;
  /** 選填。last 是裝置本地日期 YYYY-MM-DD。 */
  streak?: { last: string; days: number };
  levels: Record<string, LevelScore>;
  works: PersonaCard[];
  draft: DraftBot;
};

export type Level = {
  id: LevelId;
  chapter: ChapterId;
  title: string;
  blurb: string;
  kind: "lesson" | "workshop";
  boss?: boolean;
};

export type Emotion = "idle" | "happy" | "think" | "eyesClosed" | "wink" | "flap";

export type Speaker = BuddyId | "narrator" | "box";
