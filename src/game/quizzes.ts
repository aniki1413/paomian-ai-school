import type { LessonId } from "./types";

/**
 * 小考題。改題目只改這個檔案。沒有注音，每題四個選項。
 */
export type Choice = {
  id: string;
  label: string;
  correct?: boolean;
};

export type Question = {
  prompt: string;
  choices: Choice[];
  explain: string;
};

export const QUIZZES: Record<LessonId, Question[]> = {
  a1: [
    {
      prompt: "AI 會因為想你而難過嗎？",
      choices: [
        { id: "a", label: "不會。它沒有感情", correct: true },
        { id: "b", label: "會。它是新朋友" },
        { id: "c", label: "會。它有心跳" },
        { id: "d", label: "只有晚上才會想你" },
      ],
      explain: "它不會因為想你而難過。朋友才會想你，它沒有心跳。",
    },
    {
      prompt: "桌上會發亮的盒子，是什麼？",
      choices: [
        { id: "a", label: "一種叫 AI 的工具", correct: true },
        { id: "b", label: "住在家裡的新朋友" },
        { id: "c", label: "會真的喜歡你的人" },
        { id: "d", label: "有心跳的同學" },
      ],
      explain: "它很會回話，可是它是工具，不是朋友。",
    },
    {
      prompt: "朋友和 AI，差在哪裡？",
      choices: [
        { id: "a", label: "朋友會想你，AI 不會真的喜歡誰", correct: true },
        { id: "b", label: "AI 比較會難過" },
        { id: "c", label: "朋友不會說話" },
        { id: "d", label: "兩邊都一樣" },
      ],
      explain: "邪仔說：朋友會想你、會難過。它不會真的喜歡誰。",
    },
    {
      prompt: "I-DEE 吞進肚子的重點是？",
      choices: [
        { id: "a", label: "工具，不是朋友", correct: true },
        { id: "b", label: "它會想你" },
        { id: "c", label: "它有心跳" },
        { id: "d", label: "它是新同學" },
      ],
      explain: "圓圓的重點：工具，不是朋友。",
    },
  ],
  a2: [
    {
      prompt: "AI 是一天就冒出來的嗎？",
      choices: [
        { id: "a", label: "不是。很久以前先有人提問", correct: true },
        { id: "b", label: "是。昨天才發明" },
        { id: "c", label: "是。盒子自己長出來" },
        { id: "d", label: "只有貓知道它哪天出現" },
      ],
      explain: "AI 有一條演化的路。最早只是一個問題。",
    },
    {
      prompt: "很久以前，有人先問了什麼？",
      choices: [
        { id: "a", label: "機器能不能模仿思考", correct: true },
        { id: "b", label: "機器會不會煮飯" },
        { id: "c", label: "門後有沒有蛋糕" },
        { id: "d", label: "明天會不會下雨" },
      ],
      explain: "那時候還沒有現在的 AI，只是開始想像。",
    },
    {
      prompt: "隔著一扇門聊天，是在問什麼？",
      choices: [
        { id: "a", label: "分得出對方是人還是機器嗎", correct: true },
        { id: "b", label: "門後有沒有餅乾" },
        { id: "c", label: "誰比較高大" },
        { id: "d", label: "要不要出去玩" },
      ],
      explain: "泡麵說的那個老問題，是在分辨人和機器。",
    },
    {
      prompt: "那時候就有現在這種會說話的 AI 了嗎？",
      choices: [
        { id: "a", label: "還沒有。只是開始想像", correct: true },
        { id: "b", label: "已經有會寫功課的盒子" },
        { id: "c", label: "已經知道每個人的住址" },
        { id: "d", label: "已經會下草莓雨" },
      ],
      explain: "里長伯整理過：那時候還沒有，只是先想像。",
    },
  ],
  a3: [
    {
      prompt: "規則寫錯了，它會怎樣？",
      choices: [
        { id: "a", label: "它會跟著錯", correct: true },
        { id: "b", label: "它會自己改對" },
        { id: "c", label: "它會不肯回答" },
        { id: "d", label: "它會先判斷好不好" },
      ],
      explain: "規則是人寫的。寫錯，它就跟著錯。",
    },
    {
      prompt: "沒有寫進規則的事，它會突然懂嗎？",
      choices: [
        { id: "a", label: "不會。沒寫進去它就不會", correct: true },
        { id: "b", label: "會。它很會自己想" },
        { id: "c", label: "睡一晚會懂" },
        { id: "d", label: "只有蛋糕的事會懂" },
      ],
      explain: "沒寫進去的，它也不會突然懂。",
    },
    {
      prompt: "它會自己判斷這則規則好不好嗎？",
      choices: [
        { id: "a", label: "不會。它只照人寫的做", correct: true },
        { id: "b", label: "會。它知道對錯" },
        { id: "c", label: "會。它會先看天氣" },
        { id: "d", label: "只有蛋糕規則它會判斷" },
      ],
      explain: "它不會自己判斷規則好不好。要先看清楚，再決定讓不讓它照做。",
    },
    {
      prompt: "點心幫手的規則是誰寫的？",
      choices: [
        { id: "a", label: "是人寫的", correct: true },
        { id: "b", label: "是盒子自己想的" },
        { id: "c", label: "是門後面的人寫的" },
        { id: "d", label: "是草莓雨寫的" },
      ],
      explain: "如果這樣就那樣，是人先寫好的。I-Goose 想加蛋糕，也要人決定收不收。",
    },
  ],
  a4: [
    {
      prompt: "例子不好，它會怎樣？",
      choices: [
        { id: "a", label: "它就學歪", correct: true },
        { id: "b", label: "它會換成好例子" },
        { id: "c", label: "它會拒絕學習" },
        { id: "d", label: "它會真的認識杯子" },
      ],
      explain: "例子不好，它就學歪。它還可能很有自信地分錯。",
    },
    {
      prompt: "便當盒被標成杯子，下次它可能？",
      choices: [
        { id: "a", label: "把便當盒當成杯子", correct: true },
        { id: "b", label: "自己發現標錯" },
        { id: "c", label: "只吃便當、不看照片" },
        { id: "d", label: "改去問爸爸媽媽" },
      ],
      explain: "標錯的例子，它會跟著分錯。",
    },
    {
      prompt: "它是真的認識杯子嗎？",
      choices: [
        { id: "a", label: "不是。它跟著例子找相似的樣子", correct: true },
        { id: "b", label: "是。它每天都在喝水" },
        { id: "c", label: "是。它去過早餐店" },
        { id: "d", label: "只有便當盒它不認識" },
      ],
      explain: "它不是真的認識杯子，只是找相似的樣子。",
    },
    {
      prompt: "為什麼例子要看清楚？",
      choices: [
        { id: "a", label: "資料不好，它會學歪", correct: true },
        { id: "b", label: "例子越多，它就越有感情" },
        { id: "c", label: "好例子會讓它長出心跳" },
        { id: "d", label: "例子只是拿來裝飾" },
      ],
      explain: "OHRU 說：資料不好，本貓閉眼。它需要例子，例子也會害它學歪。",
    },
  ],
  a5: [
    {
      prompt: "它很會說故事，代表它去過那些地方嗎？",
      choices: [
        { id: "a", label: "不代表。它沒有親身經歷", correct: true },
        { id: "b", label: "代表。它什麼地方都去過" },
        { id: "c", label: "代表。它住在家裡" },
        { id: "d", label: "只有故事裡的地方它去過" },
      ],
      explain: "會說話，不代表它親身經歷過。",
    },
    {
      prompt: "它為什麼很會接話？",
      choices: [
        { id: "a", label: "它看過非常多句子", correct: true },
        { id: "b", label: "它有一顆會想的心" },
        { id: "c", label: "它天天出門玩耍" },
        { id: "d", label: "它記得你的電話" },
      ],
      explain: "它看過很多句子，所以很會接話。它沒有去過那些地方。",
    },
    {
      prompt: "會幫你想遊戲名字，是什麼？",
      choices: [
        { id: "a", label: "接話的能力，不是親身經歷", correct: true },
        { id: "b", label: "它真的去旅行過" },
        { id: "c", label: "它變成了家人" },
        { id: "d", label: "它保證每句都是真的" },
      ],
      explain: "很會寫、很會說，仍是接話，不是它自己經歷過。",
    },
    {
      prompt: "里長伯整理的重點是？",
      choices: [
        { id: "a", label: "它很會接話，但不是住在家裡的人", correct: true },
        { id: "b", label: "它好像什麼都知道，所以都對" },
        { id: "c", label: "它是新朋友" },
        { id: "d", label: "它去過每個地名" },
      ],
      explain: "它很會接話，但不是一個住在家裡的人。",
    },
  ],
  a6: [
    {
      prompt: "答案聽起來很奇怪，要怎麼辦？",
      choices: [
        { id: "a", label: "再查一次", correct: true },
        { id: "b", label: "它很有自信，就相信" },
        { id: "c", label: "揮一下翅膀就對了" },
        { id: "d", label: "把住址告訴它再問" },
      ],
      explain: "答案奇怪時要再查一次。沒查過，就先不要信。",
    },
    {
      prompt: "「會下草莓雨，記得帶盤子」這句話？",
      choices: [
        { id: "a", label: "它會一本正經地講錯", correct: true },
        { id: "b", label: "天氣預報都這樣說" },
        { id: "c", label: "窗外真的有草莓" },
        { id: "d", label: "只有貓會相信" },
      ],
      explain: "它會編出看起來很像真的答案。窗外沒有草莓雨。",
    },
    {
      prompt: "功課、身體、金錢和天氣，要？",
      choices: [
        { id: "a", label: "再問爸爸媽媽，再查一次", correct: true },
        { id: "b", label: "只聽盒子說的" },
        { id: "c", label: "先帶盤子出門" },
        { id: "d", label: "先不要告訴任何人" },
      ],
      explain: "這些事情都要再問爸爸媽媽、再查一次。",
    },
    {
      prompt: "它講得很有自信，就代表答案是真的嗎？",
      choices: [
        { id: "a", label: "不代表。有自信也會講錯", correct: true },
        { id: "b", label: "代表。自信就是保證" },
        { id: "c", label: "代表。不用再查" },
        { id: "d", label: "只有天氣題才要查" },
      ],
      explain: "講得很有自信，仍可能是編的。要再查一次。",
    },
  ],
  a7: [
    {
      prompt: "哪些不要告訴它？",
      choices: [
        { id: "a", label: "電話、住址、學校", correct: true },
        { id: "b", label: "今天想吃的點心" },
        { id: "c", label: "故事想叫什麼名字" },
        { id: "d", label: "規則要怎麼寫" },
      ],
      explain: "電話、住址、學校都不要先丟進對話。真實姓名和照片也一樣。",
    },
    {
      prompt: "為什麼不要把秘密送出去？",
      choices: [
        { id: "a", label: "可能被存下來，不知道誰會看到", correct: true },
        { id: "b", label: "它會因為秘密而難過" },
        { id: "c", label: "它會忘記怎麼說話" },
        { id: "d", label: "門會因此打不開" },
      ],
      explain: "送到外面以後，可能被存下來。我們也不知道誰會看到。",
    },
    {
      prompt: "它是家裡的人，所以可以說住址嗎？",
      choices: [
        { id: "a", label: "不是家裡的人，不要把秘密交給它", correct: true },
        { id: "b", label: "是。它會幫你保守秘密" },
        { id: "c", label: "是。住址可以，電話不行" },
        { id: "d", label: "只有學校名稱可以說" },
      ],
      explain: "它不是家裡的人。不確定時，先問爸爸媽媽。",
    },
    {
      prompt: "照片可以先丟進對話嗎？",
      choices: [
        { id: "a", label: "不要。先問爸爸媽媽", correct: true },
        { id: "b", label: "可以。它會保管" },
        { id: "c", label: "可以。它想認識你" },
        { id: "d", label: "只有學校照片可以" },
      ],
      explain: "約定：真實姓名、電話、住址、學校、照片，先問爸爸媽媽。",
    },
  ],
  a8: [
    {
      prompt: "四句約定裡，它是什麼？",
      choices: [
        { id: "a", label: "它是工具", correct: true },
        { id: "b", label: "它是新朋友" },
        { id: "c", label: "它是家人" },
        { id: "d", label: "它會想你" },
      ],
      explain: "第一句約定：它是工具。",
    },
    {
      prompt: "答案奇怪時，約定要你怎麼做？",
      choices: [
        { id: "a", label: "答案要再查", correct: true },
        { id: "b", label: "有自信就相信" },
        { id: "c", label: "趕快告訴它住址" },
        { id: "d", label: "不要再問第二次" },
      ],
      explain: "第二句約定：答案要再查。",
    },
    {
      prompt: "秘密應該放進對話嗎？",
      choices: [
        { id: "a", label: "不要。秘密不進對話", correct: true },
        { id: "b", label: "要。請它全部記住" },
        { id: "c", label: "只把電話放進去" },
        { id: "d", label: "只把學校放進去" },
      ],
      explain: "第三句約定：秘密不進對話。電話、住址、學校都先留著。",
    },
    {
      prompt: "誰陪著用？",
      choices: [
        { id: "a", label: "爸爸媽媽陪著用", correct: true },
        { id: "b", label: "自己一個人用就好" },
        { id: "c", label: "盒子會陪你" },
        { id: "d", label: "不用大人也可以" },
      ],
      explain: "第四句約定：爸爸媽媽陪著用。",
    },
    {
      prompt: "下一章要先做什麼，再讓機器人開口？",
      choices: [
        { id: "a", label: "先想好規則", correct: true },
        { id: "b", label: "先把電話告訴它" },
        { id: "c", label: "先相信每一句話" },
        { id: "d", label: "先不用寫規則" },
      ],
      explain: "泡麵說：可以。先想好規則，再讓它開口。",
    },
  ],
};
