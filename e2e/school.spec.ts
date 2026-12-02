import { copyFileSync, mkdirSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { QUIZZES } from "../src/game/quizzes";
import type { LessonId } from "../src/game/types";

const SHOT_DIR = "e2e/artifacts";

const LESSONS: LessonId[] = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"];

async function expectNoOverflow(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBeLessThanOrEqual(1);
}

async function expectOneLine(target: Locator) {
  const lines = await target.evaluate((el) => {
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
    return Math.round(el.getBoundingClientRect().height / lineHeight);
  });
  expect(lines).toBeLessThanOrEqual(1);
}

async function shot(page: Page, name: string, fullPage = true) {
  mkdirSync(SHOT_DIR, { recursive: true });
  const file = `${SHOT_DIR}/${name}.png`;
  await page.screenshot({ path: file, fullPage });
  try {
    mkdirSync("/opt/cursor/artifacts", { recursive: true });
    copyFileSync(file, `/opt/cursor/artifacts/${name}.png`);
  } catch {
    // The report folder is only there in the cloud agent.
  }
}

async function dismissSponsor(page: Page) {
  const later = page.getByRole("button", { name: "下次再說" });
  if (await later.isVisible().catch(() => false)) await later.click();
}

async function finishScene(page: Page) {
  const pause = page.getByRole("button", { name: "暫停" });
  if (await pause.isVisible().catch(() => false)) await pause.click();
  for (let step = 0; step < 12; step += 1) {
    const enter = page.getByRole("button", { name: "進入小考" });
    if (await enter.isVisible().catch(() => false)) {
      await enter.click();
      return;
    }
    await page.getByRole("button", { name: "下一句" }).click();
  }
  throw new Error("場景沒有進入小考");
}

async function aceQuiz(page: Page, id: LessonId) {
  const questions = QUIZZES[id];
  for (let index = 0; index < questions.length; index += 1) {
    const correct = questions[index].choices.find((choice) => choice.correct);
    if (!correct) throw new Error(id);
    await page.getByRole("button", { name: correct.label, exact: true }).click();
    await page.getByRole("button", { name: index === questions.length - 1 ? "看結果" : "下一題" }).click();
  }
}

async function playAllLessons(page: Page, width: number) {
  await page.getByRole("button", { name: "它是工具，不是新朋友", exact: true }).click();
  await page.getByRole("button", { name: "暫停" }).click();
  if (width === 360) {
    await expectNoOverflow(page);
    await shot(page, "03-scene-360");
    await expect(page.locator(".stage")).toHaveAttribute("data-speaker", "narrator");
    await expect(page.locator("[data-narrator-art] img")).toHaveCount(2);
    await expectOneLine(page.locator(".screen-title"));
    await page.getByRole("button", { name: "下一句" }).click();
    await expect(page.locator(".stage")).toHaveAttribute("data-speaker", "ligan");
    await expect(page.locator(".stage")).toHaveAttribute("data-audio", "");
    await page.getByRole("button", { name: "關掉聲音" }).click();
    await expect(page.getByRole("button", { name: "打開聲音" })).toBeVisible();
    const muted = await page.evaluate(() => JSON.parse(localStorage.getItem("paomian-ai-school-v1") || "{}").muted);
    expect(muted).toBe(true);
  }
  for (const id of LESSONS) {
    if (id === "a1" && width === 360) {
      const enter = page.getByRole("button", { name: "進入小考" });
      for (let step = 0; step < 12 && !(await enter.isVisible().catch(() => false)); step += 1) {
        await page.getByRole("button", { name: "下一句" }).click();
      }
      await enter.click();
    } else {
      await finishScene(page);
    }
    if (id === "a1" && width === 360) {
      await expectNoOverflow(page);
      await expectOneLine(page.locator(".screen-title"));
      await shot(page, "04-quiz-360");
    }
    await aceQuiz(page, id);
    await page.getByRole("button", { name: "下一關" }).click();
  }
}

async function fillRules(page: Page) {
  const rows = [
    ["肚子餓", "先洗手再吃餅乾"],
    ["你好", "你好呀"],
    ["謝謝", "不客氣"],
    ["天氣", "天氣要再查一次"],
    ["秘密", "秘密不要告訴我"],
  ];
  for (let index = 0; index < rows.length; index += 1) {
    await page.getByLabel(`第${index + 1}則聽到`).fill(rows[index][0]);
    await page.getByLabel(`第${index + 1}則回答`).fill(rows[index][1]);
  }
}

async function playWorkshops(page: Page, width: number) {
  await page.getByLabel("機器人的名字").fill("點心幫手");
  await page.getByRole("button", { name: "里幹事", exact: true }).click();
  await page.getByLabel("招呼語").fill("我是點心幫手。");
  await page.getByRole("button", { name: "名字取好了" }).click();
  await page.getByRole("button", { name: "下一關" }).click();

  await page.getByRole("button", { name: "溫柔", exact: true }).click();
  await page.getByLabel("自我介紹").fill("我只照規則回答。");
  await page.getByRole("button", { name: "個性寫好了" }).click();
  await page.getByRole("button", { name: "下一關" }).click();

  if (width === 360) {
    await expectNoOverflow(page);
    await shot(page, "05-workshop-360");
  }
  await fillRules(page);
  await page.getByRole("button", { name: "五則規則寫好了" }).click();
  await page.getByRole("button", { name: "下一關" }).click();

  await page.getByLabel("後備句").fill("這題請爸爸媽媽再加一則。");
  await page.getByLabel("跟機器人說").fill("我肚子餓了");
  await page.getByRole("button", { name: "送出" }).click();
  await expect(page.locator(".bubble.bot").filter({ hasText: "先洗手再吃餅乾" })).toBeVisible();
  await expect(page.locator(".bubble.bot").filter({ hasText: "這是依照你寫的規則回答" })).toBeVisible();
  await page.getByLabel("跟機器人說").fill("今天星期幾");
  await page.getByRole("button", { name: "送出" }).click();
  await expect(page.locator(".bubble.bot").filter({ hasText: "這題請爸爸媽媽再加一則。" })).toBeVisible();
  await expect(page.locator(".bubble.bot").filter({ hasText: "我還沒有這則規則" })).toBeVisible();
  await page.getByRole("button", { name: "完成試聊" }).click();
  await page.getByRole("button", { name: "下一關" }).click();

  await page.getByRole("button", { name: "發佈到成果書架" }).click();
  await page.getByRole("button", { name: "打開成果書架" }).click();
  await page.getByRole("button", { name: /點心幫手/ }).click();
  await expectNoOverflow(page);
  if (width === 360) await shot(page, "06-chat-360");
  await page.getByLabel("跟機器人說").fill("你好呀朋友");
  await page.getByRole("button", { name: "送出" }).click();
  await expect(page.locator(".bubble.bot").filter({ hasText: "你好呀" })).toBeVisible();
  await expect(page.locator(".bubble.bot").filter({ hasText: "這是依照你寫的規則回答" })).toBeVisible();
}

test.describe("phone widths", () => {
  for (const width of [360, 390]) {
    test(`completes 13 levels at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 360 ? 800 : 844 });
      await page.goto("./");
      await expectNoOverflow(page);
      if (width === 360) await shot(page, "01-title-360");
      if (width === 390) await shot(page, "07-title-390");
      for (const name of ["泡麵", "邪仔", "里長伯", "里幹事", "OHRU", "I-DEE", "I-Goose"]) {
        await expect(page.getByText(name, { exact: true })).toBeVisible();
      }
      await page.getByRole("button", { name: "開始闖關" }).click();
      await dismissSponsor(page);
      await expect(page.getByRole("heading", { name: "AI 小學堂" })).toBeVisible();
      await expectNoOverflow(page);
      if (width === 360) {
        await shot(page, "02-map-360");
        const columns = await page.locator(".level-grid").first().evaluate((el) => getComputedStyle(el).gridTemplateColumns);
        expect(columns.trim().split(/\s+/)).toHaveLength(1);
        await expectOneLine(page.locator(".level-name", { hasText: "寫一張個性卡片" }));
      }

      await playAllLessons(page, width);
      await playWorkshops(page, width);

      await page.reload();
      await expect(page.getByRole("button", { name: "繼續闖關" })).toBeVisible();
      await expect(page.getByText("星星 39/39")).toBeVisible();
      await page.getByRole("button", { name: "繼續闖關" }).click();
      await dismissSponsor(page);
      await page.getByRole("button", { name: /打開書架/ }).click();
      await expect(page.getByRole("button", { name: /點心幫手/ })).toBeVisible();
      if (width === 390) await shot(page, "08-shelf-390");
    });
  }
});

for (const width of [360, 390]) {
  test(`external sponsor link asks before it opens at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 844 });
    await page.goto("./");
    await page.getByRole("button", { name: "開始闖關" }).click();
    await page.getByRole("button", { name: "泡麵把拔自肥廣告時間" }).click();
    await page.getByRole("button", { name: "到泡mi中古車粉絲專頁（家長）" }).click({ timeout: 12_000 });
    const leave = page.getByRole("dialog", { name: "即將離開遊戲" });
    await expect(leave).toBeVisible();
    await expect(page.locator(".overlay-solid")).toBeVisible();
    const backdrop = await page.locator(".overlay-solid").evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(backdrop).toBe("rgb(44, 36, 32)");
    const confirmZ = await page.locator(".overlay.center").evaluate((el) => Number(getComputedStyle(el).zIndex));
    const adZ = await page.locator(".overlay-solid").evaluate((el) => Number(getComputedStyle(el).zIndex));
    expect(confirmZ).toBeGreaterThan(adZ);
    await expect(page.getByRole("heading", { name: "給爸爸媽媽的小通知" })).toBeVisible();
    await expect(leave.getByRole("button").nth(0)).toHaveText("留在遊戲");
    await expect(leave.getByRole("button", { name: "留在遊戲" })).toHaveClass(/btn-main/);
    await expect(leave.getByRole("button", { name: "確定前往" })).toHaveClass(/btn-ghost/);
    await shot(page, `sponsor-confirm-${width}`, false);
    if (width !== 360) {
      await page.getByRole("button", { name: "留在遊戲" }).click();
      await expect(page.getByRole("heading", { name: "即將離開遊戲" })).toHaveCount(0);
      return;
    }
    await page.getByRole("button", { name: "留在遊戲" }).click();
    await expect(page.getByRole("heading", { name: "即將離開遊戲" })).toHaveCount(0);
    await expect(page).not.toHaveURL(/facebook\.com/);
    await page.getByRole("button", { name: "到泡mi中古車粉絲專頁（家長）" }).click();
    const popupPromise = page.waitForEvent("popup");
    await page.getByRole("button", { name: "確定前往" }).click();
    const popup = await popupPromise;
    expect(popup.url()).toContain("https://www.facebook.com/aniki1313");
    await expect(page).not.toHaveURL(/facebook\.com/);
  });
}

test("course and chat stay on-device after the network drops", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const save = {
    version: 1,
    buddy: "dad",
    muted: true,
    levels: Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"].map((id) => [id, { stars: 3, points: 1 }])),
    works: [
      {
        id: "bot-offline",
        name: "點心幫手",
        buddyId: "ligan",
        greeting: "我是點心幫手。",
        tone: "溫柔",
        bio: "我只照規則回答。",
        rules: [{ id: "r1", hear: "肚子餓", say: "先洗手再吃餅乾" }],
        fallback: "我還不會這題，請爸爸媽媽幫我加一則規則。",
        createdAt: 1,
      },
    ],
    draft: {
      name: "",
      buddyId: null,
      greeting: "",
      tone: null,
      bio: "",
      rules: [],
      fallback: "",
      chatted: false,
    },
  };
  await page.addInitScript((payload) => {
    localStorage.setItem("paomian-ai-school-v1", JSON.stringify(payload));
    localStorage.setItem(
      "paomian-ai-sponsor-v1",
      JSON.stringify({ lastShownAt: Date.now(), startsSinceShow: 0, nextIndex: 0 }),
    );
  }, save);
  await page.goto("./");
  await page.getByRole("button", { name: "繼續闖關" }).click();
  const remote: string[] = [];
  page.on("request", (request) => {
    try {
      const host = new URL(request.url()).hostname;
      if (host !== "127.0.0.1" && host !== "localhost") remote.push(request.url());
    } catch {
      remote.push(request.url());
    }
  });
  await page.context().setOffline(true);
  await page.getByRole("button", { name: /打開書架/ }).click();
  await page.getByRole("button", { name: /點心幫手/ }).click();
  await page.getByLabel("跟機器人說").fill("我肚子餓");
  await page.getByRole("button", { name: "送出" }).click();
  await expect(page.getByText("先洗手再吃餅乾")).toBeVisible();
  await expect(page.getByText("這是依照你寫的規則回答")).toBeVisible();
  await page.getByRole("button", { name: "回到書架" }).click();
  await page.getByRole("button", { name: "回到地圖" }).click();
  await page.getByRole("button", { name: "它是工具，不是新朋友", exact: true }).click();
  await page.getByRole("button", { name: "暫停" }).click();
  await page.getByRole("button", { name: "下一句" }).click();
  await expect(page.getByText("桌上這個會發亮的盒子，是新朋友嗎？")).toBeVisible();
  expect(remote).toEqual([]);
});

async function answer(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: true }).click();
}

for (const width of [360, 390]) {
test(`result stars and quiz feedback at ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: width === 360 ? 800 : 844 });
  await page.goto("./");
  await page.getByRole("button", { name: "開始闖關" }).click();
  await dismissSponsor(page);
  await page.getByRole("button", { name: "它是工具，不是新朋友", exact: true }).click();

  const questions = QUIZZES.a1;
  await finishScene(page);
  const firstRight = questions[0].choices.find((choice) => choice.correct);
  const firstWrong = questions[1].choices.find((choice) => !choice.correct);
  if (!firstRight || !firstWrong) throw new Error("a1");
  await answer(page, firstRight.label);
  await expect(page.getByRole("status")).toHaveAccessibleName("答對了！");
  await expect(page.locator(".quiz-verdict-title")).toHaveText("✓ 答對了！");
  await expect(page.locator(".quiz-verdict-sub")).toHaveCount(0);
  await expectOneLine(page.locator(".quiz-verdict-title"));
  await expectNoOverflow(page);
  await expect(page.locator(".choice-right")).toHaveCount(1);
  await expect(page.locator(".choice-dim")).toHaveCount(3);
  expect(await page.locator(".choice-right").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  await shot(page, `quiz-right-${width}`);
  await page.getByRole("button", { name: "下一題" }).click();
  await answer(page, firstWrong.label);
  await expect(page.getByRole("status")).toHaveAccessibleName("答錯了，看看正確的答案。");
  await expect(page.locator(".quiz-verdict-title")).toHaveText("✕ 答錯了");
  await expect(page.locator(".quiz-verdict-sub")).toHaveText("看看正確的答案。");
  await expectOneLine(page.locator(".quiz-verdict-title"));
  await expectOneLine(page.locator(".quiz-verdict-sub"));
  await expectNoOverflow(page);
  await expect(page.locator(".choice-wrong")).toHaveCount(1);
  await expect(page.locator(".choice-right")).toHaveCount(1);
  await expect(page.locator(".choice-dim")).toHaveCount(2);
  expect(await page.locator(".choice-wrong").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  await shot(page, `quiz-wrong-${width}`);
  for (const question of questions.slice(2)) {
    await page.getByRole("button", { name: question.choices.length === 4 ? "下一題" : "下一題" }).click();
    const correct = question.choices.find((choice) => choice.correct);
    if (!correct) throw new Error("choice");
    await answer(page, correct.label);
  }
  await page.getByRole("button", { name: "看結果" }).click();
  await expect(page.locator(".star.lg.filled")).toHaveCount(2);
  await expect(page.locator(".star.lg")).toHaveCount(3);
  await shot(page, `result-2-${width}`);

  await page.getByRole("button", { name: "再練一次" }).click();
  await finishScene(page);
  for (let index = 0; index < questions.length; index += 1) {
    const correct = questions[index].choices.find((choice) => choice.correct);
    if (!correct) throw new Error("choice");
    await answer(page, correct.label);
    await page.getByRole("button", { name: index === questions.length - 1 ? "看結果" : "下一題" }).click();
  }
  await expect(page.locator(".star.lg.filled")).toHaveCount(3);
  await shot(page, `result-3-${width}`);

  await page.getByRole("button", { name: "再練一次" }).click();
  await finishScene(page);
  for (let index = 0; index < questions.length; index += 1) {
    const wrong = questions[index].choices.find((choice) => !choice.correct);
    if (!wrong) throw new Error("choice");
    await answer(page, wrong.label);
    await page.getByRole("button", { name: index === questions.length - 1 ? "看結果" : "下一題" }).click();
  }
  await expect(page.locator(".star.lg.filled")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "先過關", exact: true })).toBeVisible();
  await expect(page.getByText("這一次是一顆星。地圖會幫你留下最高的一次（三顆星）。")).toBeVisible();
  await shot(page, `result-1-${width}`);
  await shot(page, `retry-lower-${width}`);
});
}

async function openBeat(page: Page, title: string, emotion: string) {
  await page.getByRole("button", { name: title, exact: true }).click();
  await page.getByRole("button", { name: "暫停" }).click();
  for (let step = 0; step < 8; step += 1) {
    const speaker = await page.locator(".stage").getAttribute("data-speaker");
    const current = await page.locator(".stage").getAttribute("data-emotion");
    if (speaker === "ohru" && current === emotion) return;
    await page.getByRole("button", { name: "下一句" }).click();
  }
}

async function waitForPortrait(page: Page, file: string) {
  const image = page.locator(".stage img");
  await expect(image).toHaveAttribute("src", new RegExp(file.replace(".", "\\.")));
  await expect
    .poll(() =>
      image.evaluate((img, name) => {
        const portrait = img as HTMLImageElement;
        return portrait.complete && portrait.naturalWidth > 0 && portrait.currentSrc.includes(name);
      }, file),
    )
    .toBe(true);
}

for (const width of [360, 390]) {
  test(`ohru wink and closed eyes at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 844 });
    await page.addInitScript(() => {
      const levels = Object.fromEntries(["a1", "a2", "a3", "a4", "a5"].map((id) => [id, { stars: 1, points: 1 }]));
      localStorage.setItem(
        "paomian-ai-school-v1",
        JSON.stringify({ version: 1, buddy: "dad", muted: true, levels, works: [] }),
      );
      localStorage.setItem(
        "paomian-ai-sponsor-v1",
        JSON.stringify({ lastShownAt: Date.now(), startsSinceShow: 0, nextIndex: 0 }),
      );
    });
    await page.goto("./");
    await page.getByRole("button", { name: "繼續闖關" }).click();
    await openBeat(page, "很久以前的一個問題", "wink");
    await expect(page.locator(".stage")).toHaveAttribute("data-emotion", "wink");
    await waitForPortrait(page, "ohru-wink.png");
    await expect(page.locator(".stage img")).toHaveAttribute("alt", "OHRU");
    await expect(page.locator(".lids")).toHaveCount(0);
    await shot(page, `ohru-wink-${width}`);

    await page.getByRole("button", { name: "回到地圖" }).click();
    await openBeat(page, "用例子來教它", "eyesClosed");
    await waitForPortrait(page, "ohru-eyes-closed.png");
    await expect(page.locator(".lids")).toHaveCount(0);
    await shot(page, `ohru-eyes-closed-${width}`);

    await page.getByRole("button", { name: "回到地圖" }).click();
    await openBeat(page, "它會一本正經地講錯", "eyesClosed");
    await waitForPortrait(page, "ohru-eyes-closed.png");
    await expect(page.getByText("本貓把眼睛閉上。這聽起來不對。")).toBeVisible();
    await shot(page, `ohru-eyes-closed-a6-${width}`);
  });

  test(`duplicate hear warning at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 844 });
    await page.addInitScript(() => {
      const passed = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "b1", "b2"];
      const levels: Record<string, { stars: number; points: number }> = Object.fromEntries(
        passed.map((id) => [id, { stars: 1, points: 1 }]),
      );
      levels.a8 = { stars: 2, points: 1 };
      localStorage.setItem(
        "paomian-ai-school-v1",
        JSON.stringify({ version: 1, buddy: "dad", muted: true, levels, works: [] }),
      );
      localStorage.setItem(
        "paomian-ai-sponsor-v1",
        JSON.stringify({ lastShownAt: Date.now(), startsSinceShow: 0, nextIndex: 0 }),
      );
    });
    await page.goto("./");
    await page.getByRole("button", { name: "繼續闖關" }).click();
    await page.getByRole("button", { name: "寫下五則規則", exact: true }).click();
    await page.getByLabel("第1則聽到").fill("你好");
    await page.getByLabel("第1則回答").fill("第一個你好");
    await page.getByLabel("第2則聽到").fill("你好");
    await page.getByLabel("第2則回答").fill("第二個你好");
    const warning = page.getByText("這則跟前面重複了，聊天時會先用第一則。");
    await expect(warning).toBeVisible();
    await expect(warning).toHaveClass(/rule-warn/);
    await warning.scrollIntoViewIfNeeded();
    await shot(page, `duplicate-rule-${width}`);
  });
}
