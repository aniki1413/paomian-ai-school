import type { Emotion, Speaker } from "./types";

/** OHRU 的眨眼、閉眼用專用圖。其他角色仍用原本的立繪。 */
export function portraitFile(speaker: Speaker, emotion: Emotion, fallbackFile: string) {
  if (speaker === "ohru" && emotion === "wink") return "ohru-wink.png";
  if (speaker === "ohru" && emotion === "eyesClosed") return "ohru-eyes-closed.png";
  return fallbackFile;
}

/** 眼皮黑條只留給沒有閉眼圖的角色。OHRU 用圖，不再疊上去。 */
export function showEyelidBar(speaker: Speaker, emotion: Emotion) {
  return emotion === "eyesClosed" && speaker !== "ohru";
}
