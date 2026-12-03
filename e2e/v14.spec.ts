import { copyFileSync, mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { QUIZZES } from "../src/game/quizzes";

const SHOT_DIR = "e2e/artifacts";
const WEATHER = "關係到功課、身體、金錢和天氣的事情，最好要？";

async function shot(page: Page, name: string) {
  mkdirSync(SHOT_DIR, { recursive: true });
  const file = `${SHOT_DIR}/${name}.png`;
  await page.screenshot({ path: file, fullPage: true });
  try {
    mkdirSync("/opt/cursor/artifacts", { recursive: true });
    copyFileSync(file, `/opt/cursor/artifacts/${name}.png`);
  } catch {
    // The report folder is only there in the cloud agent.
  }
}

function seedLessons(through: string) {
  const ids = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"];
  const end = ids.indexOf(through);
  const levels = Object.fromEntries(ids.slice(0, end).map((id) => [id, { stars: 1, points: 1 }]));
  return {
    version: 1,
    buddy: "dad",
    muted: true,
    levels,
    works: [],
  };
}

async function openMap(page: Page, through: string) {
  await page.addInitScript((save) => {
    localStorage.setItem("paomian-ai-school-v1", JSON.stringify(save));
    localStorage.setItem(
      "paomian-ai-sponsor-v1",
      JSON.stringify({ lastShownAt: Date.now(), startsSinceShow: 0, nextIndex: 0 }),
    );
  }, seedLessons(through));
  await page.goto("./");
  await page.getByRole("button", { name: "繼續闖關" }).click();
  await expect(page.getByRole("heading", { name: "AI 小學堂" })).toBeVisible();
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

async function showPrompt(page: Page, prompt: string) {
  const total = QUIZZES.a6.length;
  for (let index = 0; index < total; index += 1) {
    const shown = (await page.locator("h2").innerText()).trim();
    if (shown === prompt) return;
    const question = QUIZZES.a6.find((item) => item.prompt === shown);
    const choice = question?.choices[0];
    if (!choice) throw new Error(shown);
    await page.getByRole("button", { name: choice.label, exact: true }).click();
    await page.getByRole("button", { name: "下一題" }).click();
  }
  throw new Error(prompt);
}

for (const width of [360, 1280]) {
  test(`a6 quiz states the homework question at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 900 });
    await openMap(page, "a6");
    await page.getByRole("button", { name: "它會一本正經地講錯", exact: true }).click();
    await finishScene(page);
    await showPrompt(page, WEATHER);
    await expect(page.getByRole("heading", { level: 2, name: WEATHER })).toBeVisible();
    await shot(page, `v14-quiz-a6-${width}`);
  });
}
