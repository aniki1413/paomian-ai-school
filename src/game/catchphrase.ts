/** 正式寫法。喵～用全形波浪 U+FF5E，與 examples.ts 的「喵～你好呀！」相同。 */
export const CATCHPHRASES = { ohru: "喵～", idee: "咕嚕", goose: "矮鵝！" } as const;

/**
 * 以後配音（本輪只留規格，不實作）：
 * 本句與語助詞要分開合成（兩個音檔或兩段 WebAudio）。
 * 語助詞音量是本句的 50%，也就是增益 -6 dB（CATCHPHRASE_VOICE_GAIN_DB）。
 * 先播本句，再接語助詞，中間最多留 80–120ms。
 * 不要填 beat.audio，不要做語音合成，不要下載音檔。
 */
export const CATCHPHRASE_VOICE_GAIN_DB = -6;

const SPEAKERS = ["ohru", "idee", "goose"] as const;
type SpeakerId = (typeof SPEAKERS)[number];

/** 辨識時把這些寫法也當成已經有語助詞，不要再加一次。 */
const ALREADY: Record<SpeakerId, readonly string[]> = {
  ohru: ["喵～", "喵~", "喵〜"],
  idee: ["咕嚕"],
  goose: ["矮鵝！", "矮鵝!"],
};

function speakerId(id: string): SpeakerId | null {
  return SPEAKERS.find((speaker) => speaker === id) ?? null;
}

export function hasCatchphrase(id: string, text: string): boolean {
  const speaker = speakerId(id);
  if (!speaker) return false;
  return ALREADY[speaker].some((ending) => text.endsWith(ending));
}

/** 不是這三個角色就原句退回。已經以語助詞結尾就不再加，中間不空格。 */
export function withCatchphrase(id: string, text: string): string {
  const speaker = speakerId(id);
  if (!speaker || hasCatchphrase(id, text)) return text;
  return `${text}${CATCHPHRASES[speaker]}`;
}

/**
 * 把「最後一個字＋語助詞」拆出來，讓畫面用 nowrap 避免「喵」和「～」被拆行。
 * 沒有語助詞時 tail 是空字串，body 是整句。
 */
export function splitCatchphrase(id: string, text: string): { body: string; tail: string } {
  const speaker = speakerId(id);
  if (!speaker) return { body: text, tail: "" };
  const ending = [...ALREADY[speaker]].sort((a, b) => b.length - a.length).find((item) => text.endsWith(item));
  if (!ending || text.length <= ending.length) return { body: text, tail: "" };
  const cut = text.length - ending.length - 1;
  return { body: text.slice(0, cut), tail: text.slice(cut) };
}
