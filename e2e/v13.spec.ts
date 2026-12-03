import { copyFileSync, mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { QUIZZES } from "../src/game/quizzes";

const SHOT_DIR = "e2e/artifacts";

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

async function openMap(page: Page) {
  await page.goto("./");
  const start = page.getByRole("button", { name: /開始闖關|繼續闖關/ });
  await start.click();
  await dismissSponsor(page);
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

async function installAudioCounter(page: Page) {
  await page.addInitScript(() => {
    const host = window as Window & { __audioContexts?: number; webkitAudioContext?: typeof AudioContext };
    host.__audioContexts = 0;
    const Original = window.AudioContext;
    if (!Original) return;
    function CountingAudioContext(this: AudioContext, options?: AudioContextOptions) {
      host.__audioContexts = (host.__audioContexts ?? 0) + 1;
      return new Original(options);
    }
    CountingAudioContext.prototype = Original.prototype;
    window.AudioContext = CountingAudioContext as unknown as typeof AudioContext;
    host.webkitAudioContext = window.AudioContext;
  });
}

test("sound switch stays off after reload", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openMap(page);
  const sound = page.getByRole("button", { name: /聲音與音效/ });
  await sound.scrollIntoViewIfNeeded();
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect(sound).toContainText("關");
  await shot(page, "settings-360");
  const muted = await page.evaluate(() => JSON.parse(localStorage.getItem("paomian-ai-school-v1") || "{}").muted);
  expect(muted).toBe(true);
  await page.reload();
  await openMap(page);
  await expect(page.getByRole("button", { name: /聲音與音效/ })).toContainText("關");
  await expect(page.getByRole("button", { name: /聲音與音效/ })).toHaveAttribute("aria-pressed", "false");
});

test("answering builds an audio context only while sound is on", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await installAudioCounter(page);
  await openMap(page);
  await page.getByRole("button", { name: "它是工具，不是新朋友", exact: true }).click();
  await finishScene(page);
  await page.locator(".choice").first().click();
  const heard = await page.evaluate(() => (window as Window & { __audioContexts?: number }).__audioContexts ?? 0);
  expect(heard).toBeGreaterThan(0);

  await installAudioCounter(page);
  await page.goto("./");
  await openMap(page);
  await page.getByRole("button", { name: /聲音與音效/ }).click();
  await page.getByRole("button", { name: "它是工具，不是新朋友", exact: true }).click();
  await finishScene(page);
  await page.locator(".choice").first().click();
  const quiet = await page.evaluate(() => (window as Window & { __audioContexts?: number }).__audioContexts ?? 0);
  expect(quiet).toBe(0);
});

async function answerShown(page: Page, right: boolean) {
  const prompt = (await page.locator("h2").innerText()).trim();
  const question = QUIZZES.a1.find((item) => item.prompt === prompt);
  const choice = question?.choices.find((item) => Boolean(item.correct) === right);
  if (!choice) throw new Error(prompt);
  await page.getByRole("button", { name: choice.label, exact: true }).click();
  return choice;
}

async function openA1Quiz(page: Page) {
  await openMap(page);
  await page.getByRole("button", { name: "它是工具，不是新朋友", exact: true }).click();
  await finishScene(page);
}

test("three-star result pops in the middle and settles at the end", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openA1Quiz(page);
  const total = QUIZZES.a1.length;
  for (let index = 0; index < total; index += 1) {
    await answerShown(page, true);
    await page.getByRole("button", { name: index === total - 1 ? "看結果" : "下一題" }).click();
  }
  await expect(page.locator(".star.lg.filled.pop")).toHaveCount(3);
  await expectTapTargets(page);
  await page.waitForTimeout(280);
  await shot(page, "result-3-mid-360", false);
  await page.waitForTimeout(2600);
  await expect(page.locator(".burst-piece")).toHaveCount(0);
  await shot(page, "result-3-end-360", false);
});

test("the first level is on the opening screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openMap(page);
  const top = await page.locator(".level-grid .choice").first().evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBeLessThan(560);
  await expect(page.locator(".buddy-details")).not.toHaveAttribute("open", "");
  await shot(page, "map-collapsed-360");
});

test("clearing the first lesson marks the next one", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openA1Quiz(page);
  const total = QUIZZES.a1.length;
  for (let index = 0; index < total; index += 1) {
    await answerShown(page, true);
    await page.getByRole("button", { name: index === total - 1 ? "看結果" : "下一題" }).click();
  }
  await expect(page.getByText("新徽章：🐣 第一步")).toBeVisible();
  await page.getByRole("button", { name: "回到地圖" }).click();
  const next = page.locator(".choice.next");
  await expect(next).toHaveAttribute("data-level", "a2");
  await expect(next).toHaveClass(/fresh/);
  await expect(next).toContainText("下一關");
  await expect(next).toContainText("NEW");
  await page.locator(".badge-details summary").click();
  await expect(page.getByText("作品至少 1 個")).toBeVisible();
  await expect(page.locator(".badge-off").first()).toBeVisible();
  await shot(page, "map-next-360");
  await shot(page, "badges-360");
});

test("a buddy cheers in their own words", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openA1Quiz(page);
  await answerShown(page, true);
  await expect(page.locator(".quiz-cheer")).toHaveText("做決定前先觀察，你剛剛就做到了。");
  await page.getByRole("button", { name: "回到地圖" }).click();
  await page.locator(".buddy-details summary").click();
  await page.getByRole("button", { name: "I-Goose", exact: true }).click();
  await page.getByRole("button", { name: "它是工具，不是新朋友", exact: true }).click();
  await finishScene(page);
  await answerShown(page, true);
  await expect(page.locator(".quiz-cheer")).toHaveText("揮翅膀！答對了！");
  await shot(page, "quiz-cheer-goose-360");
});

async function expectTapTargets(page: Page) {
  const small = await page.locator("button:visible").evaluateAll((els) =>
    els.flatMap((el) => {
      const box = el.getBoundingClientRect();
      if (box.width < 1 || box.height < 1) return [];
      if (box.width >= 44 && box.height >= 44) return [];
      const label = el.getAttribute("aria-label") || (el.textContent || "").trim().slice(0, 24);
      return [`${Math.round(box.width)}x${Math.round(box.height)} ${label}`];
    }),
  );
  expect(small).toEqual([]);
}

test("keyboard answers a question and tab stops keep a visible ring", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openMap(page);
  await expectTapTargets(page);
  const focused = await page.evaluate(() => document.activeElement?.tagName);
  expect(focused).toBe("H1");
  await page.getByRole("button", { name: "它是工具，不是新朋友", exact: true }).click();
  await finishScene(page);
  await expectTapTargets(page);
  await page.keyboard.press("2");
  await expect(page.locator(".quiz-verdict")).toBeVisible();
  await shot(page, "quiz-key-360");
  await page.keyboard.press("Enter");
  await expect(page.locator(".quiz-verdict")).toHaveCount(0);
  for (let step = 0; step < 6; step += 1) {
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return "skip";
      return getComputedStyle(el).outlineStyle;
    });
    if (outline !== "skip") expect(outline).not.toBe("none");
  }
});

test("workshop buttons are large enough to tap", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    const levels = Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"].map((id) => [id, { stars: id === "a8" ? 2 : 1, points: 1 }]));
    localStorage.setItem("paomian-ai-school-v1", JSON.stringify({ version: 1, buddy: "dad", muted: true, levels, works: [] }));
    localStorage.setItem("paomian-ai-sponsor-v1", JSON.stringify({ lastShownAt: Date.now(), startsSinceShow: 0, nextIndex: 0 }));
  });
  await openMap(page);
  await page.getByRole("button", { name: "給機器人取名字", exact: true }).click();
  await expectTapTargets(page);
});

test("parents can read eight lessons and eight questions", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openMap(page);
  await page.getByRole("button", { name: "給爸爸媽媽看" }).click();
  await expect(page.getByRole("heading", { name: "給爸爸媽媽看" })).toBeVisible();
  await expect(page.locator(".parent-lesson")).toHaveCount(8);
  await expect(page.locator(".parent-talk")).toHaveCount(8);
  await expect(page.locator(".parent-lesson", { hasText: "還沒玩" })).toHaveCount(8);
  await expect(page.getByText("版權 2026 泡麵勲")).toBeVisible();
  await shot(page, "parent-360");
  await page.getByRole("button", { name: "回到地圖" }).click();
  await expect(page.getByRole("heading", { name: "AI 小學堂" })).toBeVisible();
});

test("the school reloads offline after the service worker is ready", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const remote: string[] = [];
  page.on("request", (request) => {
    try {
      const host = new URL(request.url()).hostname;
      if (host !== "127.0.0.1" && host !== "localhost") remote.push(request.url());
    } catch {
      remote.push(request.url());
    }
  });
  await page.goto("./");
  await page.evaluate(() => navigator.serviceWorker.ready);
  const manifest = (await page.evaluate(async () => {
    const response = await fetch(new URL("manifest.webmanifest", document.baseURI).href);
    return response.json();
  })) as { icons: Array<{ src: string }> };
  expect(manifest.icons).toHaveLength(3);
  for (const icon of manifest.icons) {
    const response = await page.request.get(new URL(icon.src, page.url()).href);
    expect(response.status()).toBe(200);
  }
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: /泡麵家/ })).toBeVisible();
  await expect
    .poll(() =>
      page.locator(".cover-grid img").first().evaluate((img) => {
        const image = img as HTMLImageElement;
        return image.complete && image.naturalWidth > 0;
      }),
    )
    .toBe(true);
  expect(remote).toEqual([]);
});

test("a cover card speaks and the boot line is in the html", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const source = await (await page.request.get("./")).text();
  expect(source).toContain("載入中");
  await page.goto("./");
  await page.getByRole("button", { name: "泡麵", exact: true }).click({ force: true });
  await expect(page.getByRole("status")).toHaveText("做決定前，先觀察。");
  await shot(page, "cover-bubble-360");
});

async function expectNoOverflow(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBeLessThanOrEqual(1);
}

test("wide screens keep the first view usable", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("./");
  await expectNoOverflow(page);
  await expect(page.getByRole("heading", { name: /泡麵家/ })).toBeInViewport();
  await expect(page.getByRole("button", { name: /開始闖關|繼續闖關/ })).toBeInViewport();
  await shot(page, "wide-cover-1280", false);
  await openMap(page);
  await expectNoOverflow(page);
  await expect(page.getByRole("heading", { name: "AI 小學堂" })).toBeInViewport();
  await expect(page.locator(".level-grid .choice").first()).toBeInViewport();
  await shot(page, "wide-map-1280", false);
  await page.getByRole("button", { name: "它是工具，不是新朋友", exact: true }).click();
  await page.getByRole("button", { name: "暫停" }).click();
  await expectNoOverflow(page);
  await expect(page.locator(".stage")).toBeInViewport();
  await expect(page.getByRole("button", { name: "下一句" })).toBeInViewport();
  await shot(page, "wide-scene-1280", false);
  await finishScene(page);
  await expectNoOverflow(page);
  await expect(page.locator("h2")).toBeInViewport();
  await expect(page.locator(".choice").first()).toBeInViewport();
  await shot(page, "wide-quiz-1280", false);
  const total = QUIZZES.a1.length;
  for (let index = 0; index < total; index += 1) {
    await answerShown(page, true);
    await page.getByRole("button", { name: index === total - 1 ? "看結果" : "下一題" }).click();
  }
  await expectNoOverflow(page);
  await expect(page.getByRole("heading", { name: "過關" })).toBeInViewport();
  await expect(page.getByRole("button", { name: "回到地圖" })).toBeInViewport();
  await page.getByRole("button", { name: "回到地圖" }).click();
  await page.getByRole("button", { name: "給爸爸媽媽看" }).click();
  await expectNoOverflow(page);
  await expect(page.getByRole("heading", { name: "給爸爸媽媽看" })).toBeInViewport();
  await expect(page.getByText("總覽")).toBeInViewport();
  await page.getByRole("button", { name: "回到地圖" }).click();
  await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem("paomian-ai-school-v1") || "{}");
    const levels = raw.levels || {};
    for (const id of ["a1", "a2", "a3", "a4", "a5", "a6", "a7"]) levels[id] = { stars: 1, points: 1 };
    levels.a8 = { stars: 2, points: 1 };
    raw.levels = levels;
    raw.works = raw.works || [];
    localStorage.setItem("paomian-ai-school-v1", JSON.stringify(raw));
  });
  await page.reload();
  await openMap(page);
  await page.getByRole("button", { name: "給機器人取名字", exact: true }).click();
  await expectNoOverflow(page);
  await expect(page.getByRole("heading", { name: "給機器人取名字" })).toBeInViewport();
  await expect(page.getByRole("button", { name: "名字取好了" })).toBeInViewport();
  await page.getByRole("button", { name: "回到地圖" }).click();
  await page.getByRole("button", { name: /打開書架/ }).click();
  await expectNoOverflow(page);
  await expect(page.getByRole("heading", { name: "自己做的機器人" })).toBeInViewport();
});

test("a streak of two days shows on the cover and one day does not", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("./");
  await page.evaluate(() => {
    localStorage.setItem(
      "paomian-ai-school-v1",
      JSON.stringify({ version: 1, buddy: "dad", muted: true, levels: { a1: { stars: 1, points: 1 } }, works: [], streak: { last: "2026-12-03", days: 1 } }),
    );
    localStorage.setItem("paomian-ai-sponsor-v1", JSON.stringify({ lastShownAt: Date.now(), startsSinceShow: 0, nextIndex: 0 }));
  });
  await page.reload();
  await expect(page.getByText(/已連續玩/)).toHaveCount(0);
  await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem("paomian-ai-school-v1") || "{}");
    raw.streak = { last: "2026-12-03", days: 3 };
    localStorage.setItem("paomian-ai-school-v1", JSON.stringify(raw));
  });
  await page.reload();
  await expect(page.getByText("已連續玩 3 天 🔥")).toBeVisible();
  await shot(page, "streak-360");
});

test("reduced motion shows a still sparkle instead of burst pieces", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openA1Quiz(page);
  await answerShown(page, true);
  await expect(page.locator(".burst-piece")).toHaveCount(0);
  await expect(page.locator(".quiz-verdict-title")).toContainText("✨");
  await shot(page, "quiz-right-reduced-360");
});
