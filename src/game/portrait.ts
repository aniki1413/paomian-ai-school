import type { Emotion, Speaker } from "./types";

/** OHRU 的眨眼、閉眼用專用圖。其他角色仍用原本的立繪。 */
export function portraitFile(speaker: Speaker, emotion: Emotion, fallbackFile: string) {
  if (speaker === "ohru" && emotion === "wink") return "ohru-wink.png";
  if (speaker === "ohru" && emotion === "eyesClosed") return "ohru-eyes-closed.png";
  return fallbackFile;
}

/**
 * 眼皮黑條蓋過程位，不能拿來假裝閉眼。
 * OHRU 用閉眼圖。其他角色目前沒有核過眼位，也沒有專用圖，所以不畫黑條。
 */
export function showEyelidBar(speaker: Speaker, emotion: Emotion) {
  const othersNeedArt = speaker !== "ohru" && emotion === "eyesClosed";
  return othersNeedArt && false;
}
