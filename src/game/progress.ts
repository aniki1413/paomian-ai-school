import { LEVELS } from "./content";
import { levelOpen, passedGate } from "./save";
import type { LevelId, SaveV1 } from "./types";

/** 下一個該玩的關：先找已解鎖還沒過關的，再找還沒滿星的。全滿回 null。 */
export function nextLevelToPlay(save: SaveV1): LevelId | null {
  for (const level of LEVELS) {
    if (!levelOpen(save, level)) continue;
    const stars = save.levels[level.id]?.stars ?? 0;
    if (!passedGate(level, stars)) return level.id;
  }
  for (const level of LEVELS) {
    if ((save.levels[level.id]?.stars ?? 0) < 3) return level.id;
  }
  return null;
}

export function newlyUnlocked(before: SaveV1, after: SaveV1): LevelId[] {
  return LEVELS.filter((level) => !levelOpen(before, level) && levelOpen(after, level)).map((level) => level.id);
}
