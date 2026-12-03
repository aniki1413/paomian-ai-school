import { withCatchphrase } from "./catchphrase";
import type { BuddyId, ChapterId, Level } from "./types";

/**
 * 姓名與股海小學堂一致，不改圖檔。圖片檔名對應 public/characters。
 * 永久個性（以後寫台詞用）：爸爸 泡麵＝正經；媽媽 邪仔＝溫柔；姐姐 里長伯＝活潑；妹妹 里幹事＝古靈精怪；OHRU＝慵懶的貓；I-DEE＝憨厚的鱷魚；I-GOOSE＝搗蛋的天鵝。
 * 泡麵的台詞依 AI 小學堂企劃，改為「做決定前，先觀察。」
 */
export const BUDDIES: Array<{
  id: BuddyId;
  name: string;
  role: string;
  line: string;
  img: string;
}> = [
  { id: "dad", name: "泡麵", role: "爸爸", line: "做決定前，先觀察。", img: "dad.png" },
  { id: "mom", name: "邪仔", role: "媽媽", line: "慢慢看，不急著下結論。", img: "mom.png" },
  { id: "lizhang", name: "里長伯", role: "姐姐", line: "來！我幫大家把重點整理好。", img: "lizhang.png" },
  { id: "ligan", name: "里幹事", role: "妹妹", line: "這題我也好想知道！", img: "ligan.png" },
  { id: "ohru", name: "OHRU", role: "貓", line: withCatchphrase("ohru", "本貓只在看懂的時候睜眼。"), img: "ohru.png" },
  { id: "idee", name: "I-DEE", role: "鱷魚", line: withCatchphrase("idee", "圓圓的重點，記在肚子裡。"), img: "idee.png" },
  { id: "goose", name: "I-Goose", role: "天鵝", line: withCatchphrase("goose", "答對了我就揮翅膀，還想再搗蛋！"), img: "goose.png" },
];

export const CHAPTERS: Array<{
  id: ChapterId;
  index: string;
  title: string;
  subtitle: string;
  unlockHint?: string;
}> = [
  { id: "a", index: "01", title: "認識 AI", subtitle: "它從哪裡來，哪裡會講錯" },
  {
    id: "b",
    index: "02",
    title: "做對話機器人",
    subtitle: "先寫規則，再讓它開口",
    unlockHint: "全家的 AI 約定要拿到兩顆星，這一章才會打開。",
  },
];

export const LEVELS: Level[] = [
  { id: "a1", chapter: "a", title: "它是工具，不是新朋友", blurb: "沒有心跳，也不會真的喜歡誰", kind: "lesson" },
  { id: "a2", chapter: "a", title: "很久以前的一個問題", blurb: "機器能不能模仿思考", kind: "lesson" },
  { id: "a3", chapter: "a", title: "如果這樣，就那樣", blurb: "規則寫錯，它會跟著錯", kind: "lesson" },
  { id: "a4", chapter: "a", title: "用例子來教它", blurb: "例子不好，它就學歪", kind: "lesson" },
  { id: "a5", chapter: "a", title: "它變得很會說話", blurb: "會說話，不是親身經歷", kind: "lesson" },
  { id: "a6", chapter: "a", title: "它會一本正經地講錯", blurb: "奇怪的答案要再查一次", kind: "lesson" },
  { id: "a7", chapter: "a", title: "秘密不要交給它", blurb: "電話、住址、學校先留著", kind: "lesson" },
  { id: "a8", chapter: "a", title: "全家的 AI 約定", blurb: "四句約定，綜合小考", kind: "lesson", boss: true },
  { id: "b1", chapter: "b", title: "給機器人取名字", blurb: "名字與外觀", kind: "workshop" },
  { id: "b2", chapter: "b", title: "寫一張個性卡片", blurb: "語氣與自我介紹", kind: "workshop" },
  { id: "b3", chapter: "b", title: "寫下五則規則", blurb: "聽到這些字，就回答這句", kind: "workshop" },
  { id: "b4", chapter: "b", title: "試聊與後備句", blurb: "找不到規則，就不能亂編", kind: "workshop" },
  { id: "b5", chapter: "b", title: "發佈到成果書架", blurb: "只留在這台裝置", kind: "workshop", boss: true },
];

export const MAX_STARS = LEVELS.length * 3;

export function buddyById(id: BuddyId) {
  return BUDDIES.find((item) => item.id === id) ?? BUDDIES[0];
}

export function levelsIn(chapter: ChapterId) {
  return LEVELS.filter((level) => level.chapter === chapter);
}

export function levelById(id: string) {
  return LEVELS.find((level) => level.id === id);
}

export function nextLevelId(id: string) {
  const index = LEVELS.findIndex((level) => level.id === id);
  if (index < 0 || index >= LEVELS.length - 1) return null;
  return LEVELS[index + 1].id;
}

export function characterSrc(file: string) {
  return `${import.meta.env.BASE_URL}characters/${file}`;
}
