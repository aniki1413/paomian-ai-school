import { describe, expect, it } from "vitest";
import { DEFAULT_FALLBACK, replyTo } from "./bot";
import { styleFallback, styleRuleReply } from "./tone";
import type { Tone } from "./types";

const TONES: Tone[] = ["溫柔", "正經", "搞笑"];

function rainCard(overrides: { say?: string; rules?: { id: string; hear: string; say: string }[] } = {}) {
  return {
    name: "傘傘",
    bio: "我會提醒天氣。",
    fallback: DEFAULT_FALLBACK,
    rules: overrides.rules ?? [{ id: "rain", hear: "下雨", say: overrides.say ?? "記得帶傘" }],
  };
}

describe("tone styles", () => {
  it("wraps the same rule in the three turn-0 voices", () => {
    expect(replyTo(rainCard(), "下雨了", { tone: "溫柔", turn: 0 }).text).toBe("嗯嗯，記得帶傘喔～ 🌸");
    expect(replyTo(rainCard(), "下雨了", { tone: "正經", turn: 0 }).text).toBe("報告，記得帶傘。以上。 📋");
    expect(replyTo(rainCard(), "下雨了", { tone: "搞笑", turn: 0 }).text).toBe("哇哈哈！記得帶傘！本機器人說的啦 🤪");
    expect(styleRuleReply("溫柔", "記得帶傘", 1)).toBe("好呀，記得帶傘，慢慢來喔 💗");
    expect(styleRuleReply("溫柔", "記得帶傘", 2)).toBe("記得帶傘～我陪你 🌷");
    expect(styleRuleReply("正經", "記得帶傘", 1)).toBe("建議：記得帶傘。 ✅");
    expect(styleRuleReply("正經", "記得帶傘", 2)).toBe("依規則，記得帶傘。 📏");
    expect(styleRuleReply("搞笑", "記得帶傘", 1)).toBe("叮咚叮咚！記得帶傘！超級厲害 🎉");
    expect(styleRuleReply("搞笑", "記得帶傘", 2)).toBe("記得帶傘，哈哈哈哈 😂");
    expect(styleFallback("溫柔", DEFAULT_FALLBACK)).toBe("對不起喔，我還不會這題，請爸爸媽媽幫我加一則規則。 🌱");
    expect(styleFallback("正經", DEFAULT_FALLBACK)).toBe(`抱歉，${DEFAULT_FALLBACK} 📌`);
    expect(styleFallback("搞笑", DEFAULT_FALLBACK)).toBe(`哎呀呀！${DEFAULT_FALLBACK} 🙈`);
  });

  it("makes the three tones differ from each other and from the raw line", () => {
    const lines = TONES.map((tone) => replyTo(rainCard(), "下雨了", { tone, turn: 0 }).text);
    expect(new Set(lines).size).toBe(3);
    for (const line of lines) expect(line).not.toBe("記得帶傘");
  });

  it("cycles every three turns", () => {
    for (const tone of TONES) {
      const lines = [0, 1, 2].map((turn) => styleRuleReply(tone, "記得帶傘", turn));
      expect(new Set(lines).size).toBe(3);
      expect(styleRuleReply(tone, "記得帶傘", 3)).toBe(lines[0]);
    }
  });

  it("does not add a tail to a question", () => {
    const text = styleRuleReply("正經", "你是說為什麼？", 0);
    expect(text).toBe("報告，你是說為什麼？ 📋");
    expect(text).not.toContain("。以上。");
  });

  it("does not double an ending mark", () => {
    expect(styleRuleReply("溫柔", "記得帶傘。", 0)).toBe("嗯嗯，記得帶傘喔～ 🌸");
    expect(styleRuleReply("搞笑", "記得帶傘！", 0)).toBe("哇哈哈！記得帶傘！本機器人說的啦 🤪");
    expect(styleRuleReply("正經", "記得帶傘。", 0)).not.toContain("。。");
  });

  it("keeps via and ruleId when the tone changes", () => {
    const plain = replyTo(rainCard(), "下雨了");
    const styled = replyTo(rainCard(), "下雨了", { tone: "搞笑", turn: 2 });
    expect(plain).toEqual({ text: "記得帶傘", via: "rule", ruleId: "rain" });
    expect(styled.via).toBe(plain.via);
    expect(styled.ruleId).toBe(plain.ruleId);
    expect(replyTo(rainCard(), "下雨了", { tone: "溫柔", raw: true }).text).toBe("記得帶傘");
  });

  it("answers who-are-you from the bio unless a rule matches first", () => {
    for (const cue of ["你是誰", "你叫什麼", "自我介紹", "介紹你"]) {
      const intro = replyTo(rainCard(), `請跟我${cue}`, { tone: "溫柔", turn: 0 });
      expect(intro.via).toBe("intro");
      expect(intro.ruleId).toBeUndefined();
      expect(intro.text).toBe(styleRuleReply("溫柔", "我是傘傘。我會提醒天氣。", 0));
    }
    const ruled = replyTo(
      rainCard({ rules: [{ id: "who", hear: "你是誰", say: "我是規則" }] }),
      "你是誰呀",
      { tone: "溫柔", turn: 0 },
    );
    expect(ruled.via).toBe("rule");
    expect(ruled.ruleId).toBe("who");
    expect(ruled.text).toContain("我是規則");
  });
});
