import { MAX_STARS } from "./content";
import { sumStars } from "./save";
import type { LessonId, SaveV1 } from "./types";

export const BADGES = [
  { id: "first-step", emoji: "🐣", name: "第一步", rule: "任一關有星" },
  { id: "three-stars", emoji: "⭐", name: "滿星小子", rule: "任一關 3 星" },
  { id: "perfect-5", emoji: "💯", name: "五連滿分", rule: "5 個關卡 3 星" },
  { id: "all-lessons", emoji: "📚", name: "八堂課畢業", rule: "a1–a8 都有星" },
  { id: "boss", emoji: "🏅", name: "約定守護者", rule: "a8 ≥ 2 星" },
  { id: "maker", emoji: "🤖", name: "機器人工程師", rule: "b3 有星" },
  { id: "published", emoji: "🎁", name: "發佈成功", rule: "發佈過 1 個作品" },
  { id: "full", emoji: "👑", name: "全星通關", rule: "星星 = 全部滿星" },
] as const;

const LESSONS: LessonId[] = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"];

export type BadgeId = (typeof BADGES)[number]["id"];

export function badgeById(id: string) {
  return BADGES.find((badge) => badge.id === id);
}

export function earnedBadges(save: SaveV1): BadgeId[] {
  const rows = Object.values(save.levels);
  const earned: BadgeId[] = [];
  if (rows.some((level) => level.stars > 0)) earned.push("first-step");
  if (rows.some((level) => level.stars >= 3)) earned.push("three-stars");
  if (rows.filter((level) => level.stars >= 3).length >= 5) earned.push("perfect-5");
  if (LESSONS.every((id) => (save.levels[id]?.stars ?? 0) > 0)) earned.push("all-lessons");
  if ((save.levels.a8?.stars ?? 0) >= 2) earned.push("boss");
  if ((save.levels.b3?.stars ?? 0) > 0) earned.push("maker");
  if (save.works.length >= 1 || (save.levels.b5?.stars ?? 0) > 0) earned.push("published");
  if (sumStars(save) === MAX_STARS) earned.push("full");
  return earned;
}

export function newBadges(before: SaveV1, after: SaveV1): BadgeId[] {
  const had = new Set(earnedBadges(before));
  return earnedBadges(after).filter((id) => !had.has(id));
}
