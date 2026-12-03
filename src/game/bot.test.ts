import { describe, expect, it } from "vitest";
import {
  DEFAULT_FALLBACK,
  LABEL_FALLBACK,
  LABEL_RULE,
  canFinishWorkshop,
  chatProgressLabel,
  chatReady,
  completeRules,
  emptyDraft,
  repeatsEarlierHear,
  keywordsOf,
  normalize,
  replyLabel,
  replyTo,
  workshopReady,
} from "./bot";
import { starsForWorkshop } from "./stars";
import type { PersonaCard } from "./types";

function card(overrides: Partial<PersonaCard> = {}): PersonaCard {
  return {
    id: "bot-1",
    name: "點心幫手",
    buddyId: "ligan",
    greeting: "我是點心幫手。",
    tone: "溫柔",
    bio: "我只照規則回答。",
    rules: [
      { id: "r1", hear: "肚子餓", say: "先洗手再吃餅乾" },
      { id: "r2", hear: "你好", say: "你好呀" },
      { id: "r3", hear: "肚子餓、想吃", say: "先問爸爸媽媽有沒有點心" },
    ],
    fallback: "",
    createdAt: 1,
    ...overrides,
  };
}

describe("rule matcher", () => {
  it("matches exactly after punctuation is removed", () => {
    const result = replyTo(card(), "  你好！！ ");
    expect(normalize("  你好！！ ")).toBe("你好");
    expect(result).toEqual({ text: "你好呀", via: "rule", ruleId: "r2" });
    expect(replyLabel(result.via)).toBe(LABEL_RULE);
  });

  it("matches when the input contains the whole hear phrase", () => {
    const result = replyTo(card(), "我肚子餓了");
    expect(result).toEqual({ text: "先洗手再吃餅乾", via: "rule", ruleId: "r1" });
  });

  it("matches a keyword inside hear before falling through", () => {
    const result = replyTo(
      card({
        rules: [{ id: "mix", hear: "肚子餓、想吃", say: "先問爸爸媽媽有沒有點心" }],
      }),
      "我想吃點心",
    );
    expect(keywordsOf("肚子餓、想吃")).toEqual(["肚子餓", "想吃"]);
    expect(result.text).toBe("先問爸爸媽媽有沒有點心");
    expect(result.via).toBe("rule");
  });

  it("prefers an exact rule over an earlier partial rule", () => {
    const result = replyTo(
      card({
        rules: [
          { id: "short", hear: "吃", say: "太短" },
          { id: "full", hear: "我想吃點心", say: "完整" },
        ],
      }),
      "我想吃點心！",
    );
    expect(result).toMatchObject({ text: "完整", ruleId: "full", via: "rule" });
  });

  it("uses the default fallback and never invents an answer", () => {
    const sample = card();
    const result = replyTo(sample, "今天星期幾");
    expect(result).toEqual({ text: DEFAULT_FALLBACK, via: "fallback" });
    expect(replyLabel(result.via)).toBe(LABEL_FALLBACK);
    const allowed = new Set([DEFAULT_FALLBACK, ...sample.rules.map((rule) => rule.say)]);
    expect(allowed.has(result.text)).toBe(true);
  });

  it("uses a custom fallback when one is written", () => {
    const result = replyTo(card({ fallback: "這題請爸爸媽媽再加一則。" }), "???");
    expect(result.text).toBe("這題請爸爸媽媽再加一則。");
    expect(result.via).toBe("fallback");
  });

  it("does not match an empty question", () => {
    expect(replyTo(card(), "   ！  ").via).toBe("fallback");
  });

  it("needs five different rules, then a real chat with both outcomes", () => {
    const draft = emptyDraft();
    expect(workshopReady("b3", draft)).toBe(false);
    draft.rules = [1, 2, 3, 4, 5].map((index) => ({ id: String(index), hear: `吃${index}`, say: "好呀" }));
    expect(completeRules(draft)).toHaveLength(5);
    expect(workshopReady("b3", draft)).toBe(true);
    expect(starsForWorkshop("b3", draft)).toBe(3);
    const thin = { sent: 3, rules: 0, fallbacks: 0 };
    const ready = { sent: 3, rules: 1, fallbacks: 1 };
    expect(chatReady(thin)).toBe(false);
    expect(workshopReady("b4", draft, thin)).toBe(false);
    expect(workshopReady("b4", draft, ready)).toBe(true);
    expect(canFinishWorkshop("b4", draft, { sent: 2, rules: 1, fallbacks: 1 })).toBe(false);
    expect(canFinishWorkshop("b4", draft, { sent: 3, rules: 3, fallbacks: 0 })).toBe(false);
    expect(canFinishWorkshop("b4", draft, ready)).toBe(true);
    expect(canFinishWorkshop("b3", draft)).toBe(true);
    expect(starsForWorkshop("b4", draft, thin)).toBe(1);
    expect(starsForWorkshop("b4", draft, ready)).toBe(3);
    expect(starsForWorkshop("b1", draft)).toBe(3);
    draft.rules.push({ id: "dup", hear: "吃1！", say: "還是好呀" });
    expect(completeRules(draft)).toHaveLength(5);
    expect(starsForWorkshop("b3", draft)).toBe(2);
    expect(chatProgressLabel({ sent: 2, rules: 1, fallbacks: 0 })).toBe("已試 2/3 句，還沒試過找不到規則的情況");
  });

  it("does not count copies, one-character answers, echoes, or symbol-only hears", () => {
    const draft = emptyDraft();
    draft.rules = [
      { id: "1", hear: "下雨", say: "帶傘" },
      { id: "2", hear: "下雨！", say: "帶傘呀" },
      { id: "3", hear: "1", say: "2" },
      { id: "4", hear: "???", say: "什麼" },
      { id: "5", hear: "想睡", say: "想睡" },
      { id: "6", hear: "無聊", say: "呀" },
      { id: "7", hear: "謝謝", say: "不客氣" },
      { id: "8", hear: "貓", say: "喵嗚" },
    ];
    expect(completeRules(draft).map((rule) => rule.id)).toEqual(["1", "7", "8"]);
    expect(workshopReady("b3", draft)).toBe(false);
  });

  it("warns when a later rule hears the same words as an earlier one", () => {
    const rules = [
      { hear: "你好" },
      { hear: "你好！" },
      { hear: "肚子餓" },
    ];
    expect(repeatsEarlierHear(rules, 0)).toBe(false);
    expect(repeatsEarlierHear(rules, 1)).toBe(true);
    expect(repeatsEarlierHear(rules, 2)).toBe(false);
  });
});
