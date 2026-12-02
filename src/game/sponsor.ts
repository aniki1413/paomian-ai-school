import { safeHttpsUrl } from "../lib/external-url";

export const SPONSOR_KEY = "paomian-ai-sponsor-v1";

export const SPONSOR_URL = "https://www.facebook.com/aniki1313";

export type SponsorAd = {
  id: string;
  sponsor: string;
  title: string;
  body: string;
  notice: string;
  linkLabel: string;
  link: string;
  seconds: number;
};

export const sponsorAd: SponsorAd = {
  id: "paomi-used-cars",
  sponsor: "泡mi中古車",
  title: "給爸爸媽媽的小通知",
  body: "這是泡麵把拔的自肥廣告，主要寫給家長看。泡mi中古車的粉絲專頁會更新車源、家裡的影片，還有跟車輛相關的服務。小朋友若看到這一頁，請先問爸爸媽媽，再決定要不要過去。",
  notice: "這裡不收集名字、電話、住址或學校。課程免費。不看廣告，闖關進度也不會少。",
  linkLabel: "到泡mi中古車粉絲專頁（家長）",
  link: SPONSOR_URL,
  seconds: 5,
};

export type SponsorMemory = {
  lastShownAt: number | null;
  startsSinceShow: number;
  nextIndex: number;
};

export const emptySponsorMemory = (): SponsorMemory => ({
  lastShownAt: null,
  startsSinceShow: 0,
  nextIndex: 0,
});

function ymd(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function readSponsorMemory(): SponsorMemory {
  if (typeof localStorage === "undefined") return emptySponsorMemory();
  try {
    const raw = localStorage.getItem(SPONSOR_KEY);
    if (!raw) return emptySponsorMemory();
    const parsed = JSON.parse(raw) as Partial<SponsorMemory>;
    return {
      lastShownAt: typeof parsed.lastShownAt === "number" ? parsed.lastShownAt : null,
      startsSinceShow: Number.isFinite(parsed.startsSinceShow) ? Number(parsed.startsSinceShow) : 0,
      nextIndex: Number.isFinite(parsed.nextIndex) ? Number(parsed.nextIndex) : 0,
    };
  } catch {
    return emptySponsorMemory();
  }
}

export function writeSponsorMemory(memory: SponsorMemory) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(SPONSOR_KEY, JSON.stringify(memory));
}

/** 每天最多出現一次。?adtest=1 會立刻出現，而且不改紀錄。 */
export function offerSponsor(search: string, now = new Date()): SponsorAd | null {
  const force = new URLSearchParams(search).get("adtest") === "1";
  const memory = readSponsorMemory();
  if (force) return sponsorAd;
  const due = memory.lastShownAt == null || ymd(new Date(memory.lastShownAt)) !== ymd(now);
  if (!due) {
    writeSponsorMemory({ ...memory, startsSinceShow: memory.startsSinceShow + 1 });
    return null;
  }
  writeSponsorMemory({ lastShownAt: now.getTime(), startsSinceShow: 0, nextIndex: 0 });
  return sponsorAd;
}

export function sponsorLink() {
  return safeHttpsUrl(sponsorAd.link);
}
