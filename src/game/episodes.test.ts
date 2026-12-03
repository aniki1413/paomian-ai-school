import { describe, expect, it } from "vitest";
import { BUDDY_CHEER } from "./cheer";
import { BUDDIES } from "./content";
import { EPISODES } from "./episodes";
import { QUIZZES } from "./quizzes";
import { starsForQuiz } from "./stars";
import { isCharacterSpeaker, shouldPlayVoice, voiceUrl } from "./voice";

const LINES = [
  "桌上這個會發亮的盒子，是新朋友嗎？",
  "它很會回話，可是不是朋友。它是一種叫 AI 的工具。",
  "朋友會想你、會難過。它沒有心跳，也不會真的喜歡誰。",
  "圓圓的重點，記在肚子裡：工具，不是朋友。咕嚕",
  "很久以前有人問：隔著一扇門聊天，你分得出對方是人還是機器嗎？",
  "那時候就有 AI 了嗎？",
  "還沒有。那時候只是開始想像：機器能不能模仿思考。",
  "問題聽懂了，本貓再睜另一隻眼。喵～",
  "我寫一則：如果有人說肚子餓，就回答先洗手再吃餅乾。",
  "加我的！永遠給我蛋糕！矮鵝！",
  "規則是人寫的。寫錯，它就跟著錯。沒寫進去的，它也不會突然懂。",
  "做決定前，先觀察。規則要先看清楚，再決定要不要讓它照做。",
  "我們給它看很多杯子和便當盒的照片，請它分類。",
  "如果不小心把便當盒也標成杯子，它下次就會分錯。",
  "它不是真的認識杯子。它只是跟著例子，找相似的樣子。",
  "資料不好，本貓閉眼。它需要例子，例子也會害它學歪。喵～",
  "它會說故事，還會幫我想遊戲名字。它好像什麼都知道！",
  "它看過非常多句子，所以很會接話。可是它沒有去過那些地方。",
  "會說話，不代表它親身經歷過。",
  "重點是：它很會接話，但不是一個住在家裡的人。",
  "我問它：明天桃園會不會下雨？它說會下草莓雨，記得帶盤子。",
  "會下草莓雨，記得帶盤子。",
  "好棒！我要揮翅膀接草莓！矮鵝！",
  "本貓把眼睛閉上。這聽起來不對。喵～",
  "窗外沒有草莓雨。它會一本正經地講錯，答案要再查一次。",
  "我想輸入學校、電話和家裡住址，請它記住我。",
  "等一下。這些是秘密。",
  "送到外面以後，可能被存下來。我們也不知道誰會看到。",
  "約定：真實姓名、電話、住址、學校、照片，先問爸爸媽媽。",
  "我整理一下：問題、規則、例子、會說話。",
  "約定：它是工具。答案要再查。秘密不進對話。爸爸媽媽陪著用。",
  "那我們也可以自己做一個小小的機器人嗎？",
  "可以。先想好規則，再讓它開口。下一章，我們自己做。",
];

describe("lessons", () => {
  it("keeps each episode between 30 and 60 seconds", () => {
    expect(EPISODES).toHaveLength(8);
    for (const episode of EPISODES) {
      const sum = episode.beats.reduce((total, beat) => total + beat.durationMs, 0);
      expect(sum).toBeGreaterThanOrEqual(30_000);
      expect(sum).toBeLessThanOrEqual(60_000);
    }
  });

  it("gives character lines an audio field and keeps narration silent", () => {
    for (const episode of EPISODES) {
      for (const beat of episode.beats) {
        if (isCharacterSpeaker(beat.speaker)) {
          expect(beat).toHaveProperty("audio");
          expect(beat.audio).toBe("");
          expect(shouldPlayVoice(beat, false)).toBe(false);
          expect(shouldPlayVoice({ ...beat, audio: "/voices/line.mp3" }, false)).toBe(true);
          expect(shouldPlayVoice({ ...beat, audio: "/voices/line.mp3" }, true)).toBe(false);
        } else {
          expect(beat.audio).toBeUndefined();
          expect(shouldPlayVoice({ ...beat, audio: "/voices/nope.mp3" }, false)).toBe(false);
        }
      }
    }
  });

  it("keeps the planned dialogue available to replace in data, not in components", () => {
    const spoken = EPISODES.flatMap((episode) => episode.beats.map((beat) => beat.text));
    for (const line of LINES) expect(spoken).toContain(line);
    expect(JSON.stringify(EPISODES)).not.toMatch(/[\u3100-\u312F]/);
    expect(JSON.stringify(QUIZZES)).not.toMatch(/[\u3100-\u312F]/);
  });
});

describe("quizzes and stars", () => {
  it("uses four choices and the same star scale as the sister app", () => {
    for (const questions of Object.values(QUIZZES)) {
      expect(questions.length).toBeGreaterThanOrEqual(3);
      expect(questions.length).toBeLessThanOrEqual(7);
      for (const question of questions) {
        expect(question.choices).toHaveLength(4);
        expect(question.choices.filter((choice) => choice.correct)).toHaveLength(1);
      }
    }
    expect(starsForQuiz(4, 4)).toBe(3);
    expect(starsForQuiz(3, 4)).toBe(2);
    expect(starsForQuiz(2, 4)).toBe(1);
    expect(starsForQuiz(3, 5)).toBe(2);
    expect(starsForQuiz(2, 5)).toBe(1);
    expect(starsForQuiz(0, 4)).toBe(1);
    expect(QUIZZES.a8).toHaveLength(7);
    expect(starsForQuiz(7, 7)).toBe(3);
    expect(starsForQuiz(5, 7)).toBe(2);
    expect(starsForQuiz(4, 7)).toBe(1);
  });

  it("uses the spoken answers for all 35 questions", () => {
    const explains = Object.values(QUIZZES).flatMap((questions) => questions.map((question) => question.explain));
    expect(explains).toHaveLength(35);
    expect(explains[0]?.startsWith("不會喔。")).toBe(true);
    expect(explains[4]?.startsWith("不是喔，AI 不是昨天")).toBe(true);
    expect(explains[21]?.startsWith("「會下草莓雨，記得帶盤子」這種話")).toBe(true);
    expect(explains[32]?.startsWith("自己做小機器人前，要先想好規則")).toBe(true);
    expect(explains.join("\n")).not.toContain("演化的路");
    expect(explains.join("\n")).not.toContain("第一句約定：它是工具。");
  });

  it("prefixes lesson audio with the site base path", () => {
    expect(voiceUrl("/voices/a1.mp3", "/paomian-ai-school/")).toBe("/paomian-ai-school/voices/a1.mp3");
    expect(voiceUrl("voices/a1.mp3", "/paomian-ai-school/")).toBe("/paomian-ai-school/voices/a1.mp3");
    expect(voiceUrl("/paomian-ai-school/voices/a1.mp3", "/paomian-ai-school/")).toBe("/paomian-ai-school/voices/a1.mp3");
    expect(voiceUrl("", "/paomian-ai-school/")).toBe("");
    expect(voiceUrl("https://example.com/a.mp3", "/paomian-ai-school/")).toBe("https://example.com/a.mp3");
  });

  it("keeps the character names identical to stock-school", () => {
    expect(BUDDIES.map((buddy) => [buddy.id, buddy.name, buddy.role])).toEqual([
      ["dad", "泡麵", "爸爸"],
      ["mom", "邪仔", "媽媽"],
      ["lizhang", "里長伯", "姐姐"],
      ["ligan", "里幹事", "妹妹"],
      ["ohru", "OHRU", "貓"],
      ["idee", "I-DEE", "鱷魚"],
      ["goose", "I-Goose", "天鵝"],
    ]);
    expect(BUDDIES.find((buddy) => buddy.id === "dad")?.line).toBe("做決定前，先觀察。");
    expect(BUDDIES.find((buddy) => buddy.id === "lizhang")?.line).toBe("來！我幫大家把重點整理好。");
    expect(BUDDY_CHEER.lizhang.right[0]).toBe("哈，重點整理好了，你全都抓到。");
    expect(BUDDY_CHEER.lizhang.wrong[0]).toBe("沒關係，我來幫你把重點排一次。");
    expect(BUDDIES.find((buddy) => buddy.id === "goose")?.line).toBe("答對了我就揮翅膀，還想再搗蛋！矮鵝！");
  });
});
