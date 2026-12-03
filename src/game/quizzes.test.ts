import { describe, expect, it } from "vitest";
import { QUIZZES } from "./quizzes";

/** 附錄 A，逐字。題幹與選項不在這裡。 */
const SPOKEN = [
  `不會喔。它不會想你，也不會難過。會想你、會難過的，是真正的朋友。它沒有心跳，所以不是朋友。`,
  `桌上那個會發亮的盒子，很會跟你說話，可是它是一種叫做 AI 的工具。它不是住在家裡的新朋友。`,
  `媽媽（邪仔）說得對：真正的朋友會想你、也會難過。AI 不會真的喜歡誰，這就是它們不一樣的地方。`,
  `I-DEE 圓圓把最重要的一句吞進肚子裡了：它是工具，不是朋友。這句先記住就好。`,
  `不是喔，AI 不是昨天才突然冒出來的。很久很久以前，就先有人開始問問題。後來才慢慢變成現在會說話的盒子。`,
  `那時候的人先問：「機器能不能學人一樣思考？」那時候還沒有現在這種 AI，大家只是開始想像。`,
  `泡麵把拔說的那個老問題，是這樣：隔著一扇門聊天，你分得出來，對面是人，還是機器嗎？`,
  `里長伯有整理喔：那時候還沒有現在這種會說話的 AI，大家只是先想像「以後會不會有」。`,
  `規則是人寫給它的。人如果寫錯了，它就會跟著做錯，它自己不會改回來。`,
  `沒有寫進規則裡的事情，它不會忽然就懂。沒寫，它就不會。`,
  `它不會自己想「這則規則好不好」。它只會照人寫的去做。所以要先看清楚，再決定要不要讓它照做。`,
  `點心幫手的規則，是人先寫好的，不是盒子自己想出來的。I-Goose 想加「永遠給我蛋糕」，也要人決定要不要收這則規則。`,
  `教它的例子如果不好，它就會學歪。更麻煩的是，它分錯的時候，可能還講得很有自信。`,
  `假如把便當盒的照片，標成「這是杯子」，下次它就可能把便當盒當成杯子。它不會自己發現標錯了。`,
  `它不是真的認識杯子，也不會真的去喝水。它只是看過例子，再去找「長得好像」的東西。`,
  `所以例子一定要看清楚。OHRU 才會說：資料不好，本貓閉眼。喵～它需要例子來學習，可是不好的例子，也會害它學歪。`,
  `它很會說故事，不代表它真的去過那些地方。那些是它編出來、接出來的話，不是它自己去玩過。`,
  `它為什麼這麼會接話？因為它看過非常非常多句子，所以很會往下接。可是它沒有一顆會想的心，也沒有真的出門去玩過。`,
  `它會幫你想遊戲名字，是因為它很會接話、很會組句子。這不是因為它真的去旅行過，或變成了家人。`,
  `里長伯整理的重點是：它很會接話，好像什麼都知道，可是它不是住在家裡的人。不是什麼都知道就一定都對。`,
  `如果答案聽起來怪怪的，要再查一次。還沒查過以前，先不要相信。`,
  `「會下草莓雨，記得帶盤子」這種話，它會講得很正經，但其實是講錯了。窗外不會真的下草莓雨。`,
  `功課、身體、金錢、天氣這些事情，不要只聽盒子說。要再問爸爸媽媽，也要再查一次。`,
  `它講得很有自信，也不代表答案是真的。有自信的時候，它還是會講錯，所以還是要再查一次。`,
  `電話、住址、學校，都不要告訴它。真實姓名和照片也一樣，先不要丟進對話裡。`,
  `因為這些話可能被存下來，我們也不知道後來會被誰看到。所以秘密不要送出去。`,
  `它不是家裡的人，不會幫你保守秘密。住址、電話都不要交給它。不確定的時候，先問爸爸媽媽。`,
  `照片也不要先丟進對話。先問過爸爸媽媽，再決定可不可以給。真實姓名、電話、住址、學校，也都要先問。`,
  `全家的第一句約定是：它是工具。它不是新朋友，也不是家人，更不會真的想你。`,
  `第二句約定是：答案如果怪怪的，要再查一次。它講得很有自信，也不要立刻相信。`,
  `第三句約定是：秘密不要進對話。電話、住址、學校，都先留著，不要打給它。`,
  `第四句約定是：要爸爸媽媽陪著用。不要一個人偷偷用，盒子也不算是會陪你的人。`,
  `自己做小機器人前，要先想好規則，再讓它開口說話。不要先把電話告訴它，也不要先相信它說的每一句話。`,
  `先停下來，去問爸爸媽媽。電話是秘密，不管打幾碼，都要大人一起決定。`,
  `聽起來怪怪的，就要再查一次。它講得再有自信，也可能講錯。`,
];

describe("spoken quiz explanations", () => {
  it("uses the 35 appendix lines and leaves the questions alone", () => {
    const questions = Object.values(QUIZZES).flat();
    expect(questions).toHaveLength(35);
    expect(questions.map((question) => question.explain)).toEqual(SPOKEN);
    expect(questions.map((question) => question.prompt).filter((prompt) => prompt.includes("親身經歷"))).toEqual([]);
    const lived = questions.find((question) => question.prompt === "AI 很會說故事，這代表它真的去過故事裡的那些地方嗎？");
    expect(lived?.choices.find((choice) => choice.correct)?.label).toBe("不代表。它沒有親身經歷");
  });

  it("stops the correct answer from being the long one, and limits 只有 distractors", () => {
    const questions = Object.values(QUIZZES).flat();
    const correctIsLongest = questions.filter((question) => {
      const correct = question.choices.find((choice) => choice.correct);
      const maxWrong = Math.max(...question.choices.filter((choice) => !choice.correct).map((choice) => choice.label.length));
      return (correct?.label.length ?? 0) > maxWrong;
    });
    const onlyWrongs = questions.flatMap((question) =>
      question.choices.filter((choice) => !choice.correct && choice.label.startsWith("只有")),
    );
    const onlyRights = questions.filter((question) =>
      question.choices.some((choice) => choice.correct && choice.label.startsWith("只有")),
    );
    expect(correctIsLongest.length).toBeLessThanOrEqual(12);
    expect(onlyWrongs.length).toBeLessThanOrEqual(4);
    expect(onlyRights).toHaveLength(0);
  });
});

/** 7 題維持原句，28 題用規格改後的完整問句。順序跟 QUIZZES 相同。 */
const PROMPTS = [
  "AI 會因為想你而難過嗎？",
  "客廳桌上那個會發亮、又很會說話的盒子，其實是什麼？",
  "朋友和 AI，差在哪裡？",
  "這一課最重要、要記住的一句是什麼？",
  "AI 是一天就冒出來的嗎？",
  "很久以前，在還沒有現在這種 AI 的時候，人們先問了什麼問題？",
  "很久以前有人問「隔著一扇門聊天」，那是想分辨什麼？",
  "很久以前人們開始想像「機器能不能思考」的時候，當時就有現在這種會說話的 AI 了嗎？",
  "寫給 AI 的規則如果寫錯了，它會怎樣？",
  "沒有寫進規則裡的事情，AI 會突然自己懂嗎？",
  "AI 會自己判斷，人寫給它的規則好不好嗎？",
  "像「點心幫手」這種機器人，它的規則是誰寫的？",
  "用來教 AI 的例子如果不好，它會怎樣？",
  "如果教 AI 的時候，不小心把便當盒的照片標成「這是杯子」，下次它可能會怎樣？",
  "AI 看過杯子的照片以後，是真的認識杯子、知道杯子是什麼嗎？",
  "為什麼拿來教 AI 的例子，一定要看清楚？",
  "AI 很會說故事，這代表它真的去過故事裡的那些地方嗎？",
  "它為什麼很會接話？",
  "AI 會幫你想遊戲的名字，這表示什麼？",
  "關於「AI 很會說話」，這一課要記住的重點是什麼？",
  "如果 AI 的答案聽起來很奇怪，要怎麼辦？",
  "AI 說「會下草莓雨，記得帶盤子」，這句話代表什麼？",
  "關係到功課、身體、金錢和天氣的事情，最好要？",
  "它講得很有自信，就代表答案是真的嗎？",
  "哪些個人資料不要告訴 AI？",
  "為什麼不要把電話、住址這些秘密，送給 AI？",
  "有人說「AI 是家裡的人，所以可以把住址告訴它」。這樣可以嗎？",
  "照片可以先丟進對話嗎？",
  "全家跟 AI 的四句約定裡，第一句說它是什麼？",
  "全家約定：當 AI 的答案聽起來奇怪時，你要怎麼做？",
  "秘密應該放進對話嗎？",
  "使用 AI 的時候，應該請誰陪著用？",
  "自己做一個小機器人之前，要先做什麼，再讓它開口說話？",
  "有人在跟 AI 的對話裡，叫你把家裡電話打進去才能玩遊戲。這時候你應該怎麼做？",
  "機器人說：「喝醋可以長高。」這時候你應該怎麼做？",
];

const RETIRED_PROMPTS = [
  "桌上會發亮的盒子，是什麼？",
  "I-DEE 吞進肚子的重點是？",
  "很久以前，有人先問了什麼？",
  "隔著一扇門聊天，是在問什麼？",
  "那時候就有現在這種會說話的 AI 了嗎？",
  "規則寫錯了，它會怎樣？",
  "沒有寫進規則的事，它會突然懂嗎？",
  "它會自己判斷這則規則好不好嗎？",
  "點心幫手的規則是誰寫的？",
  "例子不好，它會怎樣？",
  "便當盒被標成杯子，下次它可能？",
  "它是真的認識杯子嗎？",
  "為什麼例子要看清楚？",
  "它很會說故事，代表它去過那些地方嗎？",
  "會幫你想遊戲名字，是什麼？",
  "里長伯整理的重點是？",
  "答案聽起來很奇怪，要怎麼辦？",
  "「會下草莓雨，記得帶盤子」這句話？",
  "功課、身體、金錢和天氣，要？",
  "哪些不要告訴它？",
  "為什麼不要把秘密送出去？",
  "它是家裡的人，所以可以說住址嗎？",
  "四句約定裡，它是什麼？",
  "答案奇怪時，約定要你怎麼做？",
  "誰陪著用？",
  "下一章要先做什麼，再讓機器人開口？",
  "有人在對話裡叫你把家裡電話打進去，才能玩遊戲。你要？",
  "機器人說：『喝醋可以長高。』你要？",
];

describe("quiz prompts", () => {
  it("keeps 7 clear questions and uses the 28 rewritten prompts exactly", () => {
    const prompts = Object.values(QUIZZES).flatMap((questions) => questions.map((question) => question.prompt));
    expect(prompts).toEqual(PROMPTS);
    expect(PROMPTS).toHaveLength(35);
    expect(RETIRED_PROMPTS).toHaveLength(28);
    for (const retired of RETIRED_PROMPTS) expect(prompts).not.toContain(retired);
  });

  it("drops the misleading 只有 from the two rewritten correct answers", () => {
    const odd = QUIZZES.a6.find((question) => question.prompt === "如果 AI 的答案聽起來很奇怪，要怎麼辦？");
    const robot = QUIZZES.a8.find((question) => question.prompt.startsWith("自己做一個小機器人之前"));
    expect(odd?.choices.find((choice) => choice.correct)).toMatchObject({ id: "a", label: "再查一次" });
    expect(robot?.choices.find((choice) => choice.correct)).toMatchObject({ id: "a", label: "先想好規則" });
  });
});
