import type { DraftBot, PersonaCard, Rule, Tone, WorkshopId } from "./types";

export const DEFAULT_FALLBACK = "我還不會這題，請爸爸媽媽幫我加一則規則。";

export const LABEL_RULE = "這是依照你寫的規則回答";

export const LABEL_FALLBACK = "我還沒有這則規則";

const PUNCT = /[\s，。！？、,.!?;:；：「」『』“”‘’（）()【】[\]…～~·．\-—_/\\]+/g;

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

export type MatchVia = "rule" | "fallback";

export type MatchResult = {
  text: string;
  via: MatchVia;
  ruleId?: string;
};

function usableRules(rules: Rule[]) {
  return rules.filter((rule) => rule.hear.trim() && rule.say.trim());
}

/**
 * 1) 去掉標點後完全相等
 * 2) 輸入包含整句 hear，或包含 hear 拆開的關鍵字
 * 3) 後備句
 * 不會回答規則與後備句以外的話。
 */
export function replyTo(card: Pick<PersonaCard, "rules" | "fallback">, input: string): MatchResult {
  const rules = usableRules(card.rules);
  const normIn = normalize(input);
  const fallback = card.fallback.trim() || DEFAULT_FALLBACK;

  if (normIn) {
    for (const rule of rules) {
      if (normalize(rule.hear) === normIn) {
        return { text: rule.say, via: "rule", ruleId: rule.id };
      }
    }
    for (const rule of rules) {
      const hearNorm = normalize(rule.hear);
      if (hearNorm && normIn.includes(hearNorm)) {
        return { text: rule.say, via: "rule", ruleId: rule.id };
      }
      if (keywordsOf(rule.hear).some((word) => normIn.includes(word))) {
        return { text: rule.say, via: "rule", ruleId: rule.id };
      }
    }
  }

  return { text: fallback, via: "fallback" };
}

export function replyLabel(via: MatchVia) {
  return via === "rule" ? LABEL_RULE : LABEL_FALLBACK;
}

export function completeRules(draft: Pick<DraftBot, "rules">) {
  return draft.rules.filter((rule) => rule.hear.trim() && rule.say.trim());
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

/** b4 必須用這一輪真正送出過的 chattedNow，不能寫死成 true。 */
export function canFinishWorkshop(id: WorkshopId, draft: DraftBot, chattedNow: boolean) {
  return workshopReady(id, draft, id === "b4" ? chattedNow : false);
}

export function workshopReady(id: WorkshopId, draft: DraftBot, chattedNow = false) {
  const named = Boolean(draft.name.trim() && draft.buddyId && draft.greeting.trim());
  const persona = Boolean(draft.tone && draft.bio.trim());
  const rules = completeRules(draft).length >= 5;
  if (id === "b1") return named;
  if (id === "b2") return persona;
  if (id === "b3") return rules;
  if (id === "b4") return rules && chattedNow;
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
