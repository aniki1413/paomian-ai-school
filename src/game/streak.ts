export type Streak = { last: string; days: number };

/** 用裝置本地的年月日，不用 UTC 切日。 */
export function localToday(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function nextLocalDay(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + 1);
  return localToday(date);
}

export function bumpStreak(prev: Streak | undefined, today: string): Streak {
  if (!prev) return { last: today, days: 1 };
  if (prev.last === today) return prev;
  if (nextLocalDay(prev.last) === today) return { last: today, days: prev.days + 1 };
  return { last: today, days: 1 };
}
