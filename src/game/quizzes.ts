import type { LessonId } from "./types";

/**
 * 小考題。改題目只改這個檔案。沒有注音，每題四個選項。
 * 畫面上的位置由 arrange.ts 決定，不要依賴資料順序。
 * 資料裡正解可以寫在第一個，方便維護。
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
        { id: "d", label: "白天晚上都會想你" },
      ],
      explain: "不會喔。它不會想你，也不會難過。會想你、會難過的，是真正的朋友。它沒有心跳，所以不是朋友。",
    },
    {
      prompt: "客廳桌上那個會發亮、又很會說話的盒子，其實是什麼？",
      choices: [
        { id: "a", label: "一種叫 AI 的工具", correct: true },
        { id: "b", label: "它是住在家裡的新朋友" },
        { id: "c", label: "會真的喜歡你的人" },
        { id: "d", label: "有心跳的同學" },
      ],
      explain: "桌上那個會發亮的盒子，很會跟你說話，可是它是一種叫做 AI 的工具。它不是住在家裡的新朋友。",
    },
    {
      prompt: "朋友和 AI，差在哪裡？",
      choices: [
        { id: "a", label: "朋友會想你，AI 不會真的喜歡誰", correct: true },
        { id: "b", label: "AI 比較會難過，它也不會想你喔" },
        { id: "c", label: "朋友不會說話" },
        { id: "d", label: "兩邊都一樣" },
      ],
      explain: "媽媽（邪仔）說得對：真正的朋友會想你、也會難過。AI 不會真的喜歡誰，這就是它們不一樣的地方。",
    },
    {
      prompt: "這一課最重要、要記住的一句是什麼？",
      choices: [
        { id: "a", label: "工具，不是朋友", correct: true },
        { id: "b", label: "它會想你" },
        { id: "c", label: "它有心跳" },
        { id: "d", label: "它是新來的同學" },
      ],
      explain: "I-DEE 圓圓把最重要的一句吞進肚子裡了：它是工具，不是朋友。這句先記住就好。",
    },
  ],
  a2: [
    {
      prompt: "AI 是一天就冒出來的嗎？",
      choices: [
        { id: "a", label: "不是。很久以前先有人提問", correct: true },
        { id: "b", label: "是。昨天才發明" },
        { id: "c", label: "是。盒子會自己慢慢長出來" },
        { id: "d", label: "只有貓知道它哪天出現" },
      ],
      explain: "不是喔，AI 不是昨天才突然冒出來的。很久很久以前，就先有人開始問問題。後來才慢慢變成現在會說話的盒子。",
    },
    {
      prompt: "很久以前，在還沒有現在這種 AI 的時候，人們先問了什麼問題？",
      choices: [
        { id: "a", label: "機器能不能模仿思考", correct: true },
        { id: "b", label: "機器會不會自己煮飯" },
        { id: "c", label: "門後有沒有蛋糕" },
        { id: "d", label: "明天會不會下雨" },
      ],
      explain: "那時候的人先問：「機器能不能學人一樣思考？」那時候還沒有現在這種 AI，大家只是開始想像。",
    },
    {
      prompt: "很久以前有人問「隔著一扇門聊天」，那是想分辨什麼？",
      choices: [
        { id: "a", label: "分得出對方是人還是機器嗎", correct: true },
        { id: "b", label: "你猜門後到底有沒有餅乾呀" },
        { id: "c", label: "誰比較高大" },
        { id: "d", label: "要不要出去玩" },
      ],
      explain: "泡麵把拔說的那個老問題，是這樣：隔著一扇門聊天，你分得出來，對面是人，還是機器嗎？",
    },
    {
      prompt: "很久以前人們開始想像「機器能不能思考」的時候，當時就有現在這種會說話的 AI 了嗎？",
      choices: [
        { id: "a", label: "還沒有。只是開始想像", correct: true },
        { id: "b", label: "已經有會寫功課的盒子" },
        { id: "c", label: "已經知道每個人的住址" },
        { id: "d", label: "已經會下草莓雨" },
      ],
      explain: "里長伯有整理喔：那時候還沒有現在這種會說話的 AI，大家只是先想像「以後會不會有」。",
    },
  ],
  a3: [
    {
      prompt: "寫給 AI 的規則如果寫錯了，它會怎樣？",
      choices: [
        { id: "a", label: "它會跟著錯", correct: true },
        { id: "b", label: "它會自己改對" },
        { id: "c", label: "它會不肯回答" },
        { id: "d", label: "它會先判斷好不好" },
      ],
      explain: "規則是人寫給它的。人如果寫錯了，它就會跟著做錯，它自己不會改回來。",
    },
    {
      prompt: "沒有寫進規則裡的事情，AI 會突然自己懂嗎？",
      choices: [
        { id: "a", label: "不會。沒寫進去它就不會", correct: true },
        { id: "b", label: "會。它自己想一想就懂了" },
        { id: "c", label: "睡一晚會懂" },
        { id: "d", label: "蛋糕的事情它會懂" },
      ],
      explain: "沒有寫進規則裡的事情，它不會忽然就懂。沒寫，它就不會。",
    },
    {
      prompt: "AI 會自己判斷，人寫給它的規則好不好嗎？",
      choices: [
        { id: "a", label: "不會。它只照人寫的做", correct: true },
        { id: "b", label: "會。它知道對錯" },
        { id: "c", label: "會。它會先看天氣" },
        { id: "d", label: "蛋糕規則它會自己判斷" },
      ],
      explain: "它不會自己想「這則規則好不好」。它只會照人寫的去做。所以要先看清楚，再決定要不要讓它照做。",
    },
    {
      prompt: "像「點心幫手」這種機器人，它的規則是誰寫的？",
      choices: [
        { id: "a", label: "是人寫的", correct: true },
        { id: "b", label: "是盒子自己想的" },
        { id: "c", label: "是門後面的人寫的" },
        { id: "d", label: "是草莓雨寫的" },
      ],
      explain: "點心幫手的規則，是人先寫好的，不是盒子自己想出來的。I-Goose 想加「永遠給我蛋糕」，也要人決定要不要收這則規則。",
    },
  ],
  a4: [
    {
      prompt: "用來教 AI 的例子如果不好，它會怎樣？",
      choices: [
        { id: "a", label: "它就學歪", correct: true },
        { id: "b", label: "它會換成好例子" },
        { id: "c", label: "它會拒絕學習" },
        { id: "d", label: "它會真的認識杯子" },
      ],
      explain: "教它的例子如果不好，它就會學歪。更麻煩的是，它分錯的時候，可能還講得很有自信。",
    },
    {
      prompt: "如果教 AI 的時候，不小心把便當盒的照片標成「這是杯子」，下次它可能會怎樣？",
      choices: [
        { id: "a", label: "把便當盒當成杯子", correct: true },
        { id: "b", label: "自己發現標錯" },
        { id: "c", label: "只吃便當、不看照片" },
        { id: "d", label: "改去問爸爸媽媽" },
      ],
      explain: "假如把便當盒的照片，標成「這是杯子」，下次它就可能把便當盒當成杯子。它不會自己發現標錯了。",
    },
    {
      prompt: "AI 看過杯子的照片以後，是真的認識杯子、知道杯子是什麼嗎？",
      choices: [
        { id: "a", label: "不是。它跟著例子找相似的樣子", correct: true },
        { id: "b", label: "是。它每天都真的會在這裡喝水" },
        { id: "c", label: "是。它去過早餐店" },
        { id: "d", label: "便當盒它其實不認識" },
      ],
      explain: "它不是真的認識杯子，也不會真的去喝水。它只是看過例子，再去找「長得好像」的東西。",
    },
    {
      prompt: "為什麼拿來教 AI 的例子，一定要看清楚？",
      choices: [
        { id: "a", label: "資料不好，它會學歪", correct: true },
        { id: "b", label: "例子越多，它就越有感情" },
        { id: "c", label: "好例子會讓它長出心跳" },
        { id: "d", label: "例子只是拿來裝飾" },
      ],
      explain: "所以例子一定要看清楚。OHRU 才會說：資料不好，本貓閉眼。喵～它需要例子來學習，可是不好的例子，也會害它學歪。",
    },
  ],
  a5: [
    {
      prompt: "AI 很會說故事，這代表它真的去過故事裡的那些地方嗎？",
      choices: [
        { id: "a", label: "不代表。它沒有親身經歷", correct: true },
        { id: "b", label: "代表。它什麼地方都去過" },
        { id: "c", label: "代表。它住在家裡" },
        { id: "d", label: "只有故事裡的地方它去過" },
      ],
      explain: "它很會說故事，不代表它真的去過那些地方。那些是它編出來、接出來的話，不是它自己去玩過。",
    },
    {
      prompt: "它為什麼很會接話？",
      choices: [
        { id: "a", label: "它看過非常多句子", correct: true },
        { id: "b", label: "它有一顆會想的心" },
        { id: "c", label: "它天天出門玩耍" },
        { id: "d", label: "它記得你的電話" },
      ],
      explain: "它為什麼這麼會接話？因為它看過非常非常多句子，所以很會往下接。可是它沒有一顆會想的心，也沒有真的出門去玩過。",
    },
    {
      prompt: "AI 會幫你想遊戲的名字，這表示什麼？",
      choices: [
        { id: "a", label: "接話的能力，不是親身經歷", correct: true },
        { id: "b", label: "它真的去旅行過" },
        { id: "c", label: "它變成了家人" },
        { id: "d", label: "它保證說的每一句都是真的" },
      ],
      explain: "它會幫你想遊戲名字，是因為它很會接話、很會組句子。這不是因為它真的去旅行過，或變成了家人。",
    },
    {
      prompt: "關於「AI 很會說話」，這一課要記住的重點是什麼？",
      choices: [
        { id: "a", label: "它很會接話，但不是住在家裡的人", correct: true },
        { id: "b", label: "它好像什麼都知道，所以都是對的" },
        { id: "c", label: "它是新朋友" },
        { id: "d", label: "它去過每個地名" },
      ],
      explain: "里長伯整理的重點是：它很會接話，好像什麼都知道，可是它不是住在家裡的人。不是什麼都知道就一定都對。",
    },
  ],
  a6: [
    {
      prompt: "如果 AI 的答案聽起來很奇怪，要怎麼辦？",
      choices: [
        { id: "a", label: "再查一次", correct: true },
        { id: "b", label: "它很有自信，就相信" },
        { id: "c", label: "揮一下翅膀就對了" },
        { id: "d", label: "把住址告訴它再問" },
      ],
      explain: "如果答案聽起來怪怪的，要再查一次。還沒查過以前，先不要相信。",
    },
    {
      prompt: "AI 說「會下草莓雨，記得帶盤子」，這句話代表什麼？",
      choices: [
        { id: "a", label: "它會一本正經地講錯", correct: true },
        { id: "b", label: "天氣預報全都這樣說" },
        { id: "c", label: "窗外真的有草莓" },
        { id: "d", label: "只有貓會相信" },
      ],
      explain: "「會下草莓雨，記得帶盤子」這種話，它會講得很正經，但其實是講錯了。窗外不會真的下草莓雨。",
    },
    {
      prompt: "關係到功課、身體、金錢和天氣的事情，最好要？",
      choices: [
        { id: "a", label: "再問爸爸媽媽，再查一次", correct: true },
        { id: "b", label: "只聽盒子說的" },
        { id: "c", label: "先帶盤子出門" },
        { id: "d", label: "先不要告訴任何一個人喔" },
      ],
      explain: "功課、身體、金錢、天氣這些事情，不要只聽盒子說。要再問爸爸媽媽，也要再查一次。",
    },
    {
      prompt: "它講得很有自信，就代表答案是真的嗎？",
      choices: [
        { id: "a", label: "不代表。有自信也會講錯", correct: true },
        { id: "b", label: "代表。自信就是一種保證" },
        { id: "c", label: "代表。不用再查" },
        { id: "d", label: "天氣題查一下就好" },
      ],
      explain: "它講得很有自信，也不代表答案是真的。有自信的時候，它還是會講錯，所以還是要再查一次。",
    },
  ],
  a7: [
    {
      prompt: "哪些個人資料不要告訴 AI？",
      choices: [
        { id: "a", label: "電話、住址、學校", correct: true },
        { id: "b", label: "今天想吃的點心" },
        { id: "c", label: "故事想叫什麼名字" },
        { id: "d", label: "規則要怎麼寫" },
      ],
      explain: "電話、住址、學校，都不要告訴它。真實姓名和照片也一樣，先不要丟進對話裡。",
    },
    {
      prompt: "為什麼不要把電話、住址這些秘密，送給 AI？",
      choices: [
        { id: "a", label: "可能被存下來，不知道誰會看到", correct: true },
        { id: "b", label: "它會因為這個秘密而感到很難過" },
        { id: "c", label: "它會忘記怎麼說話" },
        { id: "d", label: "門會因此打不開" },
      ],
      explain: "因為這些話可能被存下來，我們也不知道後來會被誰看到。所以秘密不要送出去。",
    },
    {
      prompt: "有人說「AI 是家裡的人，所以可以把住址告訴它」。這樣可以嗎？",
      choices: [
        { id: "a", label: "不是家裡的人，不要把秘密交給它", correct: true },
        { id: "b", label: "是。它會幫你保守秘密" },
        { id: "c", label: "是。住址可以說，電話卻不可以喔" },
        { id: "d", label: "學校名稱其實可以說" },
      ],
      explain: "它不是家裡的人，不會幫你保守秘密。住址、電話都不要交給它。不確定的時候，先問爸爸媽媽。",
    },
    {
      prompt: "照片可以先丟進對話嗎？",
      choices: [
        { id: "a", label: "不要。先問爸爸媽媽", correct: true },
        { id: "b", label: "可以。它會保管" },
        { id: "c", label: "可以。它想要認識你" },
        { id: "d", label: "只有學校照片可以" },
      ],
      explain: "照片也不要先丟進對話。先問過爸爸媽媽，再決定可不可以給。真實姓名、電話、住址、學校，也都要先問。",
    },
  ],
  a8: [
    {
      prompt: "全家跟 AI 的四句約定裡，第一句說它是什麼？",
      choices: [
        { id: "a", label: "它是工具", correct: true },
        { id: "b", label: "它是新朋友" },
        { id: "c", label: "它是家人" },
        { id: "d", label: "它會想你" },
      ],
      explain: "全家的第一句約定是：它是工具。它不是新朋友，也不是家人，更不會真的想你。",
    },
    {
      prompt: "全家約定：當 AI 的答案聽起來奇怪時，你要怎麼做？",
      choices: [
        { id: "a", label: "答案要再查", correct: true },
        { id: "b", label: "有自信就相信" },
        { id: "c", label: "趕快告訴它住址" },
        { id: "d", label: "不要再問第二次" },
      ],
      explain: "第二句約定是：答案如果怪怪的，要再查一次。它講得很有自信，也不要立刻相信。",
    },
    {
      prompt: "秘密應該放進對話嗎？",
      choices: [
        { id: "a", label: "不要。秘密不進對話", correct: true },
        { id: "b", label: "要。請它全部都記住" },
        { id: "c", label: "只把電話放進去" },
        { id: "d", label: "只把學校放進去" },
      ],
      explain: "第三句約定是：秘密不要進對話。電話、住址、學校，都先留著，不要打給它。",
    },
    {
      prompt: "使用 AI 的時候，應該請誰陪著用？",
      choices: [
        { id: "a", label: "爸爸媽媽陪著用", correct: true },
        { id: "b", label: "自己一個人用就好" },
        { id: "c", label: "盒子會陪你" },
        { id: "d", label: "不用大人也可以" },
      ],
      explain: "第四句約定是：要爸爸媽媽陪著用。不要一個人偷偷用，盒子也不算是會陪你的人。",
    },
    {
      prompt: "自己做一個小機器人之前，要先做什麼，再讓它開口說話？",
      choices: [
        { id: "a", label: "先想好規則", correct: true },
        { id: "b", label: "先把電話告訴它" },
        { id: "c", label: "先相信每一句話" },
        { id: "d", label: "先不用寫規則" },
      ],
      explain: "自己做小機器人前，要先想好規則，再讓它開口說話。不要先把電話告訴它，也不要先相信它說的每一句話。",
    },
    {
      prompt: "有人在跟 AI 的對話裡，叫你把家裡電話打進去才能玩遊戲。這時候你應該怎麼做？",
      choices: [
        { id: "a", label: "先停下來，去問爸爸媽媽", correct: true },
        { id: "b", label: "直接打進去，反正是遊戲" },
        { id: "c", label: "只打後面四碼就好" },
        { id: "d", label: "叫朋友幫你打" },
      ],
      explain: "先停下來，去問爸爸媽媽。電話是秘密，不管打幾碼，都要大人一起決定。",
    },
    {
      prompt: "機器人說：「喝醋可以長高。」這時候你應該怎麼做？",
      choices: [
        { id: "a", label: "先查一下，再問大人", correct: true },
        { id: "b", label: "馬上喝一大杯醋" },
        { id: "c", label: "它說得很有自信，所以是真的" },
        { id: "d", label: "請它再說一次就好" },
      ],
      explain: "聽起來怪怪的，就要再查一次。它講得再有自信，也可能講錯。",
    },
  ],
};
