import type { DraftBot, PersonaCard, Rule, Tone, WorkshopId } from "./types";
import { styleFallback, styleRuleReply } from "./tone";

export const DEFAULT_FALLBACK = "我還不會這題，請爸爸媽媽幫我加一則規則。";

export const LABEL_RULE = "這是依照你寫的規則回答";

export const LABEL_FALLBACK = "我還沒有這則規則";

export const LABEL_INTRO = "這是你寫的自我介紹";

const PUNCT = /[\s，。！？、,.!?;:；：「」『』“”‘’（）()【】[\]…～~·．\-—_/\\]+/g;

const LETTER = /[A-Za-z\u3400-\u9fff]/;

const INTRO_CUES = ["你是誰", "你叫什麼", "自我介紹", "介紹你"];

export function normalize(text: string) {
  return text.trim().toLowerCase().replace(PUNCT, "");
}

/** 這則「聽到」跟前面某一則去掉標點後一樣。聊天時會先用第一則。 */
export function repeatsEarlierHear(rules: { hear: string }[], index: number) {
  const hear = normalize(rules[index]?.hear ?? "");
  if (!hear) return false;
  return rules.slice(0, index).some((rule) => normalize(rule.hear) === hear);
}

export function keywordsOf(hear: string) {
  return hear
    .split(PUNCT)
    .map((part) => normalize(part))
    .filter((word) => word.length > 0);
}

export type MatchVia = "rule" | "fallback" | "intro";

export type MatchResult = {
  text: string;
  via: MatchVia;
  ruleId?: string;
};

export type ReplyOptions = {
  tone?: Tone;
  turn?: number;
  /** 不套語氣，回原字。沒有 tone 時也回原字。 */
  raw?: boolean;
};

export type ChatStats = {
  sent: number;
  rules: number;
  fallbacks: number;
};

export const EMPTY_CHAT: ChatStats = { sent: 0, rules: 0, fallbacks: 0 };

function usableRules(rules: Rule[]) {
  return rules.filter((rule) => rule.hear.trim() && rule.say.trim());
}

function asksIntro(input: string) {
  return INTRO_CUES.some((cue) => input.includes(cue));
}

/**
 * 1) 去掉標點後完全相等
 * 2) 輸入包含整句 hear，或包含 hear 拆開的關鍵字
 * 3) 問到「你是誰」這類，而且沒有命中規則，就唸自我介紹
 * 4) 後備句
 * 不會回答規則、自我介紹與後備句以外的話。
 * tone 沒傳、或 raw 時，回原字，方便舊測試。
 */
export function replyTo(
  card: Pick<PersonaCard, "rules" | "fallback"> & Partial<Pick<PersonaCard, "tone" | "bio" | "name">>,
  input: string,
  options: ReplyOptions = {},
): MatchResult {
  const rules = usableRules(card.rules);
  const normIn = normalize(input);
  const fallback = card.fallback.trim() || DEFAULT_FALLBACK;
  const tone = options.raw ? undefined : options.tone;
  const turn = options.turn ?? 0;

  const styled = (via: MatchVia, text: string, ruleId?: string): MatchResult => {
    if (!tone) return { text, via, ruleId };
    if (via === "fallback") return { text: styleFallback(tone, text), via, ruleId };
    return { text: styleRuleReply(tone, text, turn), via, ruleId };
  };

  if (normIn) {
    for (const rule of rules) {
      if (normalize(rule.hear) === normIn) {
        return styled("rule", rule.say, rule.id);
      }
    }
    for (const rule of rules) {
      const hearNorm = normalize(rule.hear);
      if (hearNorm && normIn.includes(hearNorm)) {
        return styled("rule", rule.say, rule.id);
      }
      if (keywordsOf(rule.hear).some((word) => normIn.includes(word))) {
        return styled("rule", rule.say, rule.id);
      }
    }
  }

  const name = card.name?.trim() ?? "";
  const bio = card.bio?.trim() ?? "";
  if (normIn && asksIntro(input) && (name || bio)) {
    return styled("intro", `我是${name}。${bio}`);
  }

  return styled("fallback", fallback);
}

export function replyLabel(via: MatchVia, tone?: Tone) {
  const base = via === "rule" ? LABEL_RULE : via === "intro" ? LABEL_INTRO : LABEL_FALLBACK;
  return tone ? `${base} · ${tone}語氣` : base;
}

/** 可計入五則：聽到含中英文字、回答至少兩字、而且跟聽到不相同；去掉標點後重複的只算第一則。 */
export function isCountableRule(rule: { hear: string; say: string }, index: number, rules: { hear: string }[]) {
  const hear = rule.hear.trim();
  const say = rule.say.trim();
  if (hear.length < 1 || say.length < 2) return false;
  if (say === hear) return false;
  if (!LETTER.test(hear)) return false;
  if (repeatsEarlierHear(rules, index)) return false;
  return true;
}

export function completeRules(draft: Pick<DraftBot, "rules">) {
  return draft.rules.filter((rule, index) => isCountableRule(rule, index, draft.rules));
}

/** 有寫字、但重複、太短、或只有符號。空格不算。 */
export function rulesLookUneven(draft: Pick<DraftBot, "rules">) {
  return draft.rules.some((rule, index) => {
    if (!rule.hear.trim() && !rule.say.trim()) return false;
    return !isCountableRule(rule, index, draft.rules);
  });
}

export function chatReady(stats: ChatStats) {
  return stats.sent >= 3 && stats.rules >= 1 && stats.fallbacks >= 1;
}

export function chatProgressLabel(stats: ChatStats) {
  const bits = [`已試 ${Math.min(stats.sent, 3)}/3 句`];
  if (stats.rules < 1) bits.push("還沒試過對到規則的情況");
  if (stats.fallbacks < 1) bits.push("還沒試過找不到規則的情況");
  if (stats.sent < 3 && stats.rules >= 1 && stats.fallbacks >= 1) bits.push("再送一句就好");
  return bits.join("，");
}

export function emptyDraft(): DraftBot {
  return {
    name: "",
    buddyId: null,
    greeting: "",
    tone: null,
    bio: "",
    rules: [0, 1, 2, 3, 4].map((index) => ({ id: `rule-${index + 1}`, hear: "", say: "" })),
    fallback: DEFAULT_FALLBACK,
    chatted: false,
  };
}

/** b4 必須用這一輪真正送出過的聊天紀錄，不能寫死成 true。 */
export function canFinishWorkshop(id: WorkshopId, draft: DraftBot, chat: ChatStats = EMPTY_CHAT) {
  return workshopReady(id, draft, id === "b4" ? chat : EMPTY_CHAT);
}

export function workshopReady(id: WorkshopId, draft: DraftBot, chat: ChatStats = EMPTY_CHAT) {
  const named = Boolean(draft.name.trim() && draft.buddyId && draft.greeting.trim());
  const persona = Boolean(draft.tone && draft.bio.trim());
  const rules = completeRules(draft).length >= 5;
  if (id === "b1") return named;
  if (id === "b2") return persona;
  if (id === "b3") return rules;
  if (id === "b4") return rules && chatReady(chat);
  return named && persona && rules && draft.chatted;
}

export function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function publishDraft(draft: DraftBot): PersonaCard {
  return {
    id: makeId("bot"),
    name: draft.name.trim(),
    buddyId: draft.buddyId ?? "ligan",
    greeting: draft.greeting.trim(),
    tone: (draft.tone ?? "溫柔") as Tone,
    bio: draft.bio.trim(),
    rules: completeRules(draft).map((rule) => ({
      id: rule.id,
      hear: rule.hear.trim(),
      say: rule.say.trim(),
    })),
    fallback: draft.fallback.trim() || DEFAULT_FALLBACK,
    createdAt: Date.now(),
  };
}
