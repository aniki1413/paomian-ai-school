import type { Beat } from "./episodes";

export function isCharacterSpeaker(speaker: Beat["speaker"]) {
  return speaker !== "narrator" && speaker !== "box";
}

/** 只有動畫課的角色對話框會出聲。旁白、小盒子、靜音、或還沒有音檔，都不播。 */
export function shouldPlayVoice(beat: Beat, muted: boolean) {
  return !muted && isCharacterSpeaker(beat.speaker) && Boolean(beat.audio);
}
