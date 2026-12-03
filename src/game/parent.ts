import { earnedBadges } from "./badges";
import { MAX_STARS } from "./content";
import { EPISODES } from "./episodes";
import { sumPoints, sumStars } from "./save";
import type { SaveV1 } from "./types";

export const PARENT_TALKS = [
  { id: "a1", ask: "請孩子說說看：AI 和朋友差在哪裡？（方向：AI 沒有心跳，不會真的想你。）" },
  { id: "a2", ask: "問：很久以前的人，問了什麼問題？（方向：機器能不能模仿思考。）" },
  { id: "a3", ask: "問：如果規則寫錯了，機器人會怎樣？（方向：它會跟著錯。）" },
  { id: "a4", ask: "問：為什麼給它看的例子要看清楚？（方向：例子不好，它會學歪。）" },
  { id: "a5", ask: "問：它很會講故事，是不是真的去過那些地方？（方向：不是，它只是很會接話。）" },
  { id: "a6", ask: "問：它講得很有自信，就一定對嗎？（方向：不一定，要再查一次。）" },
  { id: "a7", ask: "問：哪些事不要告訴它？（方向：電話、住址、學校、照片。）" },
  { id: "a8", ask: "請全家一起念一次四句約定：它是工具。答案要再查。秘密不進對話。爸爸媽媽陪著用。" },
] as const;

export function starMarks(count: number) {
  const filled = Math.max(0, Math.min(3, count));
  return `${"★".repeat(filled)}${"☆".repeat(3 - filled)}`;
}

export function parentSummary(save: SaveV1) {
  const streakDays = (save as SaveV1 & { streak?: { days?: number } }).streak?.days ?? 0;
  return {
    stars: sumStars(save),
    maxStars: MAX_STARS,
    points: sumPoints(save),
    badges: earnedBadges(save).length,
    badgeMax: 8,
    works: save.works.length,
    streakDays,
    lessons: EPISODES.map((episode, index) => {
      const score = save.levels[episode.id];
      const played = (score?.stars ?? 0) > 0;
      return {
        id: episode.id,
        index: index + 1,
        title: episode.title,
        point: episode.point,
        stars: played ? score.stars : 0,
        points: played ? score.points : 0,
        played,
      };
    }),
    talks: PARENT_TALKS,
  };
}
