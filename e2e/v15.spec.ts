import { copyFileSync, mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const SHOT_DIR = "e2e/artifacts";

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

function robot(id: string, name: string) {
  return {
    id,
    name,
    buddyId: "dad",
    greeting: "你好",
    tone: "溫柔",
    bio: "幫手",
    rules: [{ id: `${id}-r`, hear: "你好", say: "嗨" }],
    fallback: "還不會",
    createdAt: id === "a" ? 1 : 2,
  };
}

function twoRobots() {
  return {
    version: 1,
    buddy: "dad",
    muted: true,
    levels: {},
    works: [robot("a", "甲"), robot("b", "乙")],
  };
}

async function openShelf(page: Page, save: ReturnType<typeof twoRobots>) {
  await page.addInitScript((payload) => {
    if (!localStorage.getItem("paomian-ai-school-v1")) {
      localStorage.setItem("paomian-ai-school-v1", JSON.stringify(payload));
    }
    if (!localStorage.getItem("paomian-ai-sponsor-v1")) {
      localStorage.setItem(
        "paomian-ai-sponsor-v1",
        JSON.stringify({ lastShownAt: Date.now(), startsSinceShow: 0, nextIndex: 0 }),
      );
    }
  }, save);
  await page.goto("./");
  await page.getByRole("button", { name: /開始闖關|繼續闖關/ }).click();
  await page.getByRole("button", { name: /打開書架/ }).click();
  await expect(page.getByRole("heading", { name: "自己做的機器人" })).toBeVisible();
}

function watchConsole(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  return errors;
}

async function noOverflow(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBeLessThanOrEqual(1);
}

test("shelf delete asks first and cancel keeps the robot", async ({ page }) => {
  const errors = watchConsole(page);
  await page.setViewportSize({ width: 360, height: 800 });
  await openShelf(page, twoRobots());
  await noOverflow(page);
  const ruleFit = await page.locator(".shelf-rule").evaluateAll((els) =>
    els.map((el) => ({
      lines: el.getClientRects().length,
      overflow: el.scrollWidth - el.clientWidth,
    })),
  );
  expect(ruleFit).toEqual([
    { lines: 1, overflow: 0 },
    { lines: 1, overflow: 0 },
  ]);
  const remove = page.getByRole("button", { name: "刪除機器人「甲」" });
  const box = await remove.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  await remove.click();
  const dialog = page.getByRole("dialog", { name: "確定要刪除這個機器人嗎？" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "確定要刪除這個機器人嗎？" })).toBeVisible();
  await expect(dialog.getByText("「甲」會從這台裝置的書架拿掉。")).toBeVisible();
  await expect(page.getByRole("button", { name: "取消" })).toBeFocused();
  await shot(page, "v15-shelf-confirm-360");
  await page.setViewportSize({ width: 1280, height: 900 });
  await shot(page, "v15-shelf-confirm-1280");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole("button", { name: "取消" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator(".shelf-card")).toHaveCount(2);
  await expect(remove).toBeFocused();
  expect(errors).toEqual([]);
});

test("shelf delete by keyboard removes one robot and survives reload", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openShelf(page, twoRobots());
  const remove = page.getByRole("button", { name: "刪除機器人「甲」" });
  for (let step = 0; step < 8; step += 1) {
    if (await remove.evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(remove).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "取消" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "刪除", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".shelf-card")).toHaveCount(1);
  await expect(page.locator(".shelf-open")).toContainText("乙");
  const stored = await page.evaluate(() => {
    const raw = localStorage.getItem("paomian-ai-school-v1");
    return raw ? (JSON.parse(raw).works as unknown[]).length : -1;
  });
  expect(stored).toBe(1);
  await page.reload();
  await page.getByRole("button", { name: /開始闖關|繼續闖關/ }).click();
  await page.getByRole("button", { name: /打開書架/ }).click();
  await expect(page.locator(".shelf-card")).toHaveCount(1);
  await expect(page.locator(".shelf-open")).toContainText("乙");
  const again = await page.evaluate(() => {
    const raw = localStorage.getItem("paomian-ai-school-v1");
    return raw ? (JSON.parse(raw).works as unknown[]).length : -1;
  });
  expect(again).toBe(1);
});

test("undo within five seconds brings the robot back in place", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openShelf(page, twoRobots());
  await page.getByRole("button", { name: "刪除機器人「甲」" }).click();
  await page.getByRole("button", { name: "刪除", exact: true }).click();
  await expect(page.locator(".shelf-card")).toHaveCount(1);
  const notice = page.getByRole("status");
  await expect(notice).toContainText("已刪除「甲」。");
  await expect(notice.getByRole("button", { name: "復原" })).toBeVisible();
  await shot(page, "v15-shelf-undo-360");
  await notice.getByRole("button", { name: "復原" }).click();
  await expect(page.locator(".shelf-open .name-script")).toHaveText(["甲", "乙"]);
  await expect(notice).toContainText("已復原「甲」。");
  const stored = await page.evaluate(() => {
    const raw = localStorage.getItem("paomian-ai-school-v1");
    const works = raw ? (JSON.parse(raw).works as Array<{ id: string }>) : [];
    return works.map((work) => work.id);
  });
  expect(stored).toEqual(["a", "b"]);
});

test("the undo notice goes away after five seconds", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-03T08:00:00+08:00") });
  await page.setViewportSize({ width: 360, height: 800 });
  await openShelf(page, twoRobots());
  await page.getByRole("button", { name: "刪除機器人「甲」" }).click();
  await page.getByRole("button", { name: "刪除", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("已刪除「甲」。");
  await page.clock.fastForward(5000);
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.locator(".shelf-card")).toHaveCount(1);
});

test("an empty shelf shows the publish-again message", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openShelf(page, {
    version: 1,
    buddy: "dad",
    muted: true,
    levels: { b5: { stars: 1, points: 1 } },
    works: [],
  });
  const empty = page.locator(".shelf-empty");
  await expect(empty).toContainText("書架空空的。想再做一個機器人，可以回到第二章的「發佈到成果書架」，再發佈一次。");
  await expect(empty.getByRole("button", { name: "回到地圖" })).toBeVisible();
  await shot(page, "v15-shelf-empty-360");
  await empty.getByRole("button", { name: "回到地圖" }).click();
  await expect(page.getByRole("heading", { name: "AI 小學堂" })).toBeVisible();
});

async function openLesson(page: Page, title: string) {
  await page.getByRole("button", { name: title, exact: true }).click();
  await page.getByRole("button", { name: "暫停" }).click();
}

async function expectTail(page: Page, sentence: string) {
  await expect(page.getByText(sentence)).toBeVisible();
  const tail = page.locator(".catch-tail");
  await expect(tail).toHaveText(/喵～$/);
  const rects = await tail.evaluate((el) => el.getClientRects().length);
  expect(rects).toBe(1);
}

test("a catchphrase never wraps at 360", async ({ page }) => {
  const errors = watchConsole(page);
  await page.setViewportSize({ width: 360, height: 800 });
  const ids = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"];
  const levels = Object.fromEntries(ids.slice(0, ids.indexOf("a6")).map((id) => [id, { stars: 1, points: 1 }]));
  await page.addInitScript((payload) => {
    localStorage.setItem("paomian-ai-school-v1", JSON.stringify(payload));
    localStorage.setItem(
      "paomian-ai-sponsor-v1",
      JSON.stringify({ lastShownAt: Date.now(), startsSinceShow: 0, nextIndex: 0 }),
    );
  }, { version: 1, buddy: "ohru", muted: true, levels, works: [] });
  await page.goto("./");
  await page.getByRole("button", { name: "繼續闖關" }).click();
  await openLesson(page, "它會一本正經地講錯");
  for (let step = 0; step < 4; step += 1) await page.getByRole("button", { name: "下一句" }).click();
  await expectTail(page, "本貓把眼睛閉上。這聽起來不對。喵～");
  await shot(page, "v15-catch-tail-360");
  await page.getByRole("button", { name: "回到地圖" }).click();
  await openLesson(page, "很久以前的一個問題");
  for (let step = 0; step < 4; step += 1) await page.getByRole("button", { name: "下一句" }).click();
  await expectTail(page, "問題聽懂了，本貓再睜另一隻眼。喵～");
  expect(errors).toEqual([]);
});
