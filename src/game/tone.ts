import type { Tone } from "./types";

type Style = { pre: string; tail: string; emoji: string };

export const TONE_STYLES: Record<Tone, Style[]> = {
  溫柔: [
    { pre: "嗯嗯，", tail: "喔～", emoji: "🌸" },
    { pre: "好呀，", tail: "，慢慢來喔", emoji: "💗" },
    { pre: "", tail: "～我陪你", emoji: "🌷" },
  ],
  正經: [
    { pre: "報告，", tail: "。以上。", emoji: "📋" },
    { pre: "建議：", tail: "。", emoji: "✅" },
    { pre: "依規則，", tail: "。", emoji: "📏" },
  ],
  搞笑: [
    { pre: "哇哈哈！", tail: "！本機器人說的啦", emoji: "🤪" },
    { pre: "叮咚叮咚！", tail: "！超級厲害", emoji: "🎉" },
    { pre: "", tail: "，哈哈哈哈", emoji: "😂" },
  ],
};

export const FALLBACK_STYLE: Record<Tone, { pre: string; emoji: string }> = {
  溫柔: { pre: "對不起喔，", emoji: "🌱" },
  正經: { pre: "抱歉，", emoji: "📌" },
  搞笑: { pre: "哎呀呀！", emoji: "🙈" },
};

const END = /[。.！!～~，,]+$/;

export function toneEmoji(tone: Tone) {
  return TONE_STYLES[tone][0].emoji;
}

export function styleRuleReply(tone: Tone, say: string, turn = 0): string {
  const s = TONE_STYLES[tone][((turn % 3) + 3) % 3];
  const base = say.trim().replace(END, "");
  if (/[？?]$/.test(base)) return `${s.pre}${base} ${s.emoji}`;
  return `${s.pre}${base}${s.tail} ${s.emoji}`;
}

export function styleFallback(tone: Tone, text: string): string {
  const f = FALLBACK_STYLE[tone];
  return `${f.pre}${text.trim()} ${f.emoji}`;
}

export function styleGreeting(tone: Tone, greeting: string): string {
  const body = greeting.trim();
  if (!body) return "";
  return `${body} ${toneEmoji(tone)}`;
}
