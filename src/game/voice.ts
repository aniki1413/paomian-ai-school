import type { Beat } from "./episodes";

export function isCharacterSpeaker(speaker: Beat["speaker"]) {
  return speaker !== "narrator" && speaker !== "box";
}

/** 只有動畫課的角色對話框會出聲。旁白、小盒子、靜音、或還沒有音檔，都不播。 */
export function shouldPlayVoice(beat: Beat, muted: boolean) {
  return !muted && isCharacterSpeaker(beat.speaker) && Boolean(beat.audio);
}

/** GitHub Pages 的 base 是 /paomian-ai-school/。音檔要用這個前綴，否則會 404。 */
export function voiceUrl(audio: string, base: string = import.meta.env.BASE_URL || "/") {
  if (!audio) return "";
  if (/^(https?:|data:|blob:)/.test(audio)) return audio;
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  if (audio.startsWith(normalizedBase)) return audio;
  return `${normalizedBase}${audio.replace(/^\//, "")}`;
}
