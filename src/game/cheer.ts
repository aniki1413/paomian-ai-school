import { withCatchphrase } from "./catchphrase";
import type { BuddyId } from "./types";

export const CORRECT_LINES = [
  "對！你有認真看動畫。",
  "漂亮，這題難不倒你！",
  "答對囉，再來一題！",
  "好眼力！",
  "沒錯，就是這樣。",
  "太棒了，I-Goose 都要揮翅膀了。",
  "答得好，OHRU 睜開一隻眼稱讚你。",
  "你記得很牢！",
];

export const WRONG_LINES = [
  "沒關係，看完解答就會了。",
  "差一點點，下一題再來。",
  "錯一題很正常，大家都這樣。",
  "先看看解答，記起來就賺到了。",
  "別擔心，I-DEE 也常常記錯。",
  "這題有點難，我們一起看看。",
  "沒事，下次就會了。",
  "慢慢來，不急。",
];

function voiced(id: BuddyId, lines: string[]) {
  return lines.map((line) => withCatchphrase(id, line));
}

export const BUDDY_CHEER: Record<BuddyId, { right: string[]; wrong: string[] }> = {
  dad: {
    right: ["做決定前先觀察，你剛剛就做到了。", "先看清楚再決定，你做到了。", "觀察完再下決定，漂亮。", "你先看再選，這就是對的。"],
    wrong: ["先觀察解答，再決定下一題。", "看完解答再決定，不急。", "先看解答，再決定下一步。", "觀察過解答，下一題再來。"],
  },
  mom: {
    right: ["慢慢看，你看得很準。", "不急，你看得剛剛好。", "慢慢來，這題你看準了。", "不急喔，你選得很穩。"],
    wrong: ["不急，慢慢看就懂了。", "慢慢來，看完就懂了。", "慢慢看解答，等一下就懂。", "不急，看完這題再走。"],
  },
  lizhang: {
    right: ["哈，重點整理好了，你全都抓到。", "重點都在這，你抓到了。", "重點你都記下來了，很好。", "整理過的重點，你沒漏。"],
    wrong: ["沒關係，我來幫你把重點排一次。", "我們把重點再排一次。", "我把這題的重點再排好。", "重點在解答裡，我幫你圈。"],
  },
  ligan: {
    right: ["耶！我也想知道答案，你好厲害！", "哇，你好厲害，我也想學！", "哇！你答對了，我也開心！", "你好棒，這題我也想答！"],
    wrong: ["這題我也好想知道，一起看解答吧！", "一起看解答，我也想懂！", "我們一起看，我也想懂！", "解答在這裡，我陪你看！"],
  },
  ohru: {
    right: voiced("ohru", ["本貓睜眼看到了，答得好。", "本貓睜眼了，這題答得好。", "本貓睜開眼，這題過了。", "答得好，本貓批准了。"]),
    wrong: voiced("ohru", ["本貓閉一隻眼，再看一次。", "本貓先閉眼，看解答再來。", "本貓眯眼，先看解答。", "再看一次解答，本貓等你。"]),
  },
  idee: {
    right: voiced("idee", ["圓圓的重點，你吞進肚子裡了。", "這顆重點，圓圓吞下去了。", "圓圓吞下這題，好吃。", "重點圓圓的，你吃下去了。"]),
    wrong: voiced("idee", ["把重點再吞一次，圓圓的。", "再吞一次重點，圓圓的。", "再吞一口解答，圓圓的。", "這題先吐出來，再吞一次。"]),
  },
  goose: {
    right: voiced("goose", ["揮翅膀！答對了！", "翅膀揮起來，答對啦！", "翅膀再揮一下，太好了！", "答對啦，鵝鵝飛起來！"]),
    wrong: voiced("goose", ["翅膀軟軟的，再試一次！", "翅膀收一收，看解答吧。", "翅膀先放下，看解答。", "軟軟的翅膀，看完再揮。"]),
  },
};

const RESULT_LINES: Record<1 | 2 | 3, string[]> = {
  3: ["三顆星。這一關的要求都完成了。", "全對！今晚可以教爸爸媽媽。", "滿分！這一關的重點你都記住了。"],
  2: ["兩顆星。可以往下，也可以再練一次。", "差一點就滿分，錯的那題再看一次解答。", "很穩！再練一次就能拿滿。"],
  1: ["想再看懂一點，可以重看動畫。", "再看一次動畫，答案會自己跳出來。", "下一次一定更好，重看動畫試試。"],
};

export const BOSS_RETRY_DETAIL = "章節考要兩顆星，下一章才會打開。";

/** 偶數題用學伴的四句輪替，奇數題用通用輪替。前四題仍是原來的兩句。 */
export function cheerFor(input: { kind: "right" | "wrong"; buddy: BuddyId; questionIndex: number; attempt: number }) {
  if (input.questionIndex % 2 === 0) {
    const lines = BUDDY_CHEER[input.buddy][input.kind];
    return withCatchphrase(input.buddy, lines[Math.floor(input.questionIndex / 2) % lines.length]);
  }
  const lines = input.kind === "right" ? CORRECT_LINES : WRONG_LINES;
  return lines[(input.attempt * 3 + input.questionIndex) % lines.length];
}

export function nextStreak(prev: number, right: boolean) {
  return right ? prev + 1 : 0;
}

export function streakLabel(streak: number) {
  if (streak < 3) return "";
  return `連對 ${streak >= 9 ? "9+" : streak} 題 🔥`;
}

/** 第 0 次用原本的句子，之後才輪下一句。章節考沒過的文案不輪替。 */
export function resultDetail(stars: 1 | 2 | 3, boss: boolean | undefined, attempt: number) {
  if (boss && stars < 2) return BOSS_RETRY_DETAIL;
  const lines = RESULT_LINES[stars];
  const index = ((attempt % lines.length) + lines.length) % lines.length;
  return lines[index];
}

export function cheerLines() {
  const buddyLines = Object.values(BUDDY_CHEER).flatMap((line) => [...line.right, ...line.wrong]);
  return [...CORRECT_LINES, ...WRONG_LINES, ...buddyLines, ...Object.values(RESULT_LINES).flat()];
}
