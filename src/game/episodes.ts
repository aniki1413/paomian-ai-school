import { withCatchphrase } from "./catchphrase";
import type { Emotion, LessonId, Speaker } from "./types";

/**
 * 八集劇本。改台詞只改這個檔案。
 * 角色對白與企劃頁一致；旁白只負責把場景接起來。
 * audio 先留空字串。有檔名時，播放器才會播，而且只有角色對話框會播。
 * 配音延後：錄音還沒有，不要在這裡填假的音檔。
 */
export type Beat = {
  bg: string;
  speaker: Speaker;
  text: string;
  emotion: Emotion;
  durationMs: number;
  audio?: string;
};

export type Episode = {
  id: LessonId;
  title: string;
  point: string;
  remember: string;
  beats: Beat[];
};

function say(
  speaker: Speaker,
  text: string,
  durationMs: number,
  emotion: Emotion,
  bg: string,
): Beat {
  const beat: Beat = { bg, speaker, text: withCatchphrase(speaker, text), emotion, durationMs };
  if (speaker !== "narrator" && speaker !== "box") beat.audio = "";
  return beat;
}

const room = "#f6d2ae";
const night = "#243044";
const table = "#f3e2c4";
const breakfast = "#fff1d6";
const story = "#f7d7c4";
const windowBg = "#d7ebf6";
const secret = "#f8e4ea";
const paper = "#efe6c9";

export const EPISODES: Episode[] = [
  {
    id: "a1",
    title: "它是工具，不是新朋友",
    point: "AI 很會回話，但它沒有心跳，也不會真的喜歡你。",
    remember: "AI 會幫忙，但它沒有感情，也不會因為想你而難過。",
    beats: [
      say("narrator", "客廳桌上，有一個會發亮的小盒子。", 6000, "idle", room),
      say("ligan", "桌上這個會發亮的盒子，是新朋友嗎？", 9000, "think", room),
      say("dad", "它很會回話，可是不是朋友。它是一種叫 AI 的工具。", 11000, "idle", room),
      say("mom", "朋友會想你、會難過。它沒有心跳，也不會真的喜歡誰。", 11000, "think", room),
      say("idee", "圓圓的重點，記在肚子裡：工具，不是朋友。", 8000, "happy", room),
    ],
  },
  {
    id: "a2",
    title: "很久以前的一個問題",
    point: "AI 不是一天冒出來的。很久以前，有人先問：機器能不能模仿思考？",
    remember: "AI 有一條演化的路。最早只是一個問題，還不是會說話的盒子。",
    beats: [
      say("narrator", "夜晚的客廳。泡麵在說很久以前的故事。", 8000, "idle", night),
      say("dad", "很久以前有人問：隔著一扇門聊天，你分得出對方是人還是機器嗎？", 14000, "think", night),
      say("ligan", "那時候就有 AI 了嗎？", 8000, "think", night),
      say("lizhang", "還沒有。那時候只是開始想像：機器能不能模仿思考。", 12000, "idle", night),
      say("ohru", "問題聽懂了，本貓再睜另一隻眼。", 8000, "wink", night),
    ],
  },
  {
    id: "a3",
    title: "如果這樣，就那樣",
    point: "早期的機器智慧，很像一張人寫好的規則表。寫錯，它就跟著錯。",
    remember: "它會照人寫的規則做事。它不會自己判斷這則規則好不好。",
    beats: [
      say("narrator", "全家圍著桌子，要幫點心幫手寫規則。", 7000, "idle", table),
      say("ligan", "我寫一則：如果有人說肚子餓，就回答先洗手再吃餅乾。", 12000, "happy", table),
      say("goose", "加我的！永遠給我蛋糕！", 7000, "flap", table),
      say("mom", "規則是人寫的。寫錯，它就跟著錯。沒寫進去的，它也不會突然懂。", 13000, "think", table),
      say("dad", "做決定前，先觀察。規則要先看清楚，再決定要不要讓它照做。", 11000, "think", table),
    ],
  },
  {
    id: "a4",
    title: "用例子來教它",
    point: "後來的 AI 改成用很多例子來學。例子不好，它就會學歪。",
    remember: "它需要資料才能學。資料不夠或貼錯，它就會很有自信地分錯。",
    beats: [
      say("narrator", "早餐店的桌旁。全家給小盒子看杯子和便當盒的照片。", 8000, "idle", breakfast),
      say("ligan", "我們給它看很多杯子和便當盒的照片，請它分類。", 11000, "idle", breakfast),
      say("lizhang", "如果不小心把便當盒也標成杯子，它下次就會分錯。", 12000, "think", breakfast),
      say("lizhang", "它不是真的認識杯子。它只是跟著例子，找相似的樣子。", 13000, "think", breakfast),
      say("ohru", "資料不好，本貓閉眼。它需要例子，例子也會害它學歪。", 11000, "eyesClosed", breakfast),
    ],
  },
  {
    id: "a5",
    title: "它變得很會說話",
    point: "現在很多 AI 會講整段話。會說話，不代表它親身經歷過。",
    remember: "大型語言模型很會寫、很會說。那是接話的能力，不是親身經歷。",
    beats: [
      say("narrator", "小盒子開始會講整段話，也會說故事。", 7000, "idle", story),
      say("ligan", "它會說故事，還會幫我想遊戲名字。它好像什麼都知道！", 11000, "happy", story),
      say("dad", "它看過非常多句子，所以很會接話。可是它沒有去過那些地方。", 12000, "think", story),
      say("mom", "會說話，不代表它親身經歷過。", 7000, "idle", story),
      say("lizhang", "重點是：它很會接話，但不是一個住在家裡的人。", 8000, "idle", story),
    ],
  },
  {
    id: "a6",
    title: "它會一本正經地講錯",
    point: "AI 有時會編出看起來很像真的答案。沒查過，就先不要信。",
    remember: "這叫「它會編」，也叫幻覺。尤其是功課、身體、金錢和天氣，都要再問爸爸媽媽、再查一次。",
    beats: [
      say("narrator", "里幹事問小盒子：明天桃園會不會下雨？", 6000, "idle", windowBg),
      say("ligan", "我問它：明天桃園會不會下雨？它說會下草莓雨，記得帶盤子。", 11000, "think", windowBg),
      say("box", "會下草莓雨，記得帶盤子。", 7000, "idle", windowBg),
      say("goose", "好棒！我要揮翅膀接草莓！", 7000, "flap", windowBg),
      say("ohru", "本貓把眼睛閉上。這聽起來不對。", 7000, "eyesClosed", windowBg),
      say("lizhang", "窗外沒有草莓雨。它會一本正經地講錯，答案要再查一次。", 12000, "think", windowBg),
    ],
  },
  {
    id: "a7",
    title: "秘密不要交給它",
    point: "真實姓名、電話、住址、學校和照片，都不要先丟進對話裡。",
    remember: "它不是家裡的人，不要把秘密交給它。不確定時，先問爸爸媽媽。",
    beats: [
      say("narrator", "里幹事正要把學校、電話和家裡住址打進去。", 7000, "idle", secret),
      say("ligan", "我想輸入學校、電話和家裡住址，請它記住我。", 12000, "think", secret),
      say("mom", "等一下。這些是秘密。", 7000, "think", secret),
      say("dad", "送到外面以後，可能被存下來。我們也不知道誰會看到。", 12000, "idle", secret),
      say("lizhang", "約定：真實姓名、電話、住址、學校、照片，先問爸爸媽媽。", 12000, "idle", secret),
    ],
  },
  {
    id: "a8",
    title: "全家的 AI 約定",
    point: "把演化收回來，並寫下四句約定。接著就可以自己做一個小小的機器人。",
    remember: "下一章就是創作工坊。孩子先用自己寫的規則，看看機器人怎麼說話。",
    beats: [
      say("narrator", "白紙上排著演化：問題、規則、例子、會說話。", 7000, "idle", paper),
      say("lizhang", "我整理一下：問題、規則、例子、會說話。", 10000, "think", paper),
      say("mom", "約定：它是工具。答案要再查。秘密不進對話。爸爸媽媽陪著用。", 12000, "idle", paper),
      say("ligan", "那我們也可以自己做一個小小的機器人嗎？", 9000, "happy", paper),
      say("dad", "可以。先想好規則，再讓它開口。下一章，我們自己做。", 12000, "happy", paper),
    ],
  },
];

export function episodeById(id: string) {
  return EPISODES.find((episode) => episode.id === id);
}

export function episodeSeconds(episode: Episode) {
  return Math.round(episode.beats.reduce((sum, beat) => sum + beat.durationMs, 0) / 1000);
}
