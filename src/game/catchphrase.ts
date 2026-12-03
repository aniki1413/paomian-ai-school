/** 正式寫法。喵～用全形波浪 U+FF5E，與 examples.ts 的「喵～你好呀！」相同。 */
export const CATCHPHRASES = { ohru: "喵～", idee: "咕嚕", goose: "矮鵝！" } as const;

/** 以後配音：語助詞單獨合成，音量 -6 dB（相對本句 50%），再接到本句後面。本輪不實作音檔。 */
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
