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
  await expect(page.getByText("發佈過 1 個作品")).toBeVisible();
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
  await expect(page.locator(".quiz-cheer")).toHaveText("揮翅膀！答對了！矮鵝！");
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
  const cachedIcon = await page.evaluate(async () => {
    const names = await caches.keys();
    const found: string[] = [];
    let type = "";
    for (const name of names) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        found.push(request.url);
        if (request.url.endsWith("/icons/icon-192.png")) {
          const hit = await cache.match(request);
          type = hit?.headers.get("content-type") || "";
        }
      }
    }
    return { type, pngPng: found.filter((url) => url.endsWith(".png.png")) };
  });
  expect(cachedIcon.type).toContain("image/png");
  expect(cachedIcon.pngPng).toEqual([]);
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

function passedLessons(stars: number) {
  return Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"].map((id) => [id, { stars, points: 10 }]));
}

async function openSeededMap(page: Page, levels: Record<string, { stars: number; points: number }>) {
  await page.addInitScript((payload) => {
    localStorage.setItem("paomian-ai-school-v1", JSON.stringify({ version: 1, buddy: "dad", muted: true, levels: payload, works: [] }));
    localStorage.setItem(
      "paomian-ai-sponsor-v1",
      JSON.stringify({ lastShownAt: Date.now(), startsSinceShow: 0, nextIndex: 0 }),
    );
  }, levels);
  await page.goto("./");
  await page.getByRole("button", { name: "繼續闖關" }).click();
  await expect(page.getByRole("heading", { name: "AI 小學堂" })).toBeVisible();
}

async function expectNextLevelCentered(page: Page) {
  await expect.poll(async () => page.evaluate(() => window.scrollY), { timeout: 4000 }).toBeGreaterThan(300);
  const top = await page.locator(".choice.next").evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(0);
  expect(top).toBeLessThanOrEqual(800);
}

for (const reduced of [false, true]) {
  test(`map scrolls the next level into view${reduced ? " with reduced motion" : ""}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
    await openSeededMap(page, passedLessons(3));
    await expect(page.locator(".choice.next")).toHaveAttribute("data-level", "b1");
    await expectNextLevelCentered(page);
    await shot(page, reduced ? "map-scroll-reduced-360" : "map-scroll-360");
  });
}

test("chapter two banner stays in view after it unlocks", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const early = Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "a7"].map((id) => [id, { stars: 1, points: 1 }]));
  await openSeededMap(page, early);
  await page.getByRole("button", { name: "全家的 AI 約定", exact: true }).click();
  await finishScene(page);
  for (let index = 0; index < QUIZZES.a8.length; index += 1) {
    const prompt = (await page.locator("h2").innerText()).trim();
    const correct = QUIZZES.a8.find((item) => item.prompt === prompt)?.choices.find((choice) => choice.correct);
    if (!correct) throw new Error(prompt);
    await page.getByRole("button", { name: correct.label, exact: true }).click();
    await page.getByRole("button", { name: index === QUIZZES.a8.length - 1 ? "看結果" : "下一題" }).click();
  }
  await page.getByRole("button", { name: "回到地圖" }).click();
  const banner = page.getByText("第二章打開了！");
  await expect(banner).toBeVisible();
  await expect(banner).toBeInViewport();
  await shot(page, "chapter-two-banner-360");
});

test("enter on the map button leaves the quiz", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openA1Quiz(page);
  await answerShown(page, true);
  const back = page.getByRole("button", { name: "回到地圖" });
  for (let step = 0; step < 25 && !(await back.evaluate((el) => el === document.activeElement)); step += 1) {
    await page.keyboard.press("Shift+Tab");
  }
  await expect(back).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "AI 小學堂" })).toBeVisible();
  await expect(page.locator(".quiz-verdict")).toHaveCount(0);
});

async function contrastFailures(page: Page) {
  return page.evaluate(() => {
    function parse(input: string) {
      const match = input.match(/rgba?\(([^)]+)\)/);
      if (!match) return null;
      const parts = match[1].split(",").map((part) => Number(part.trim()));
      return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
    }
    function over(fg: { r: number; g: number; b: number; a: number }, bg: { r: number; g: number; b: number; a: number }) {
      const a = fg.a + bg.a * (1 - fg.a);
      if (a <= 0) return bg;
      return {
        r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
        g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
        b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
        a,
      };
    }
    function linear(channel: number) {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    }
    function luminance(color: { r: number; g: number; b: number }) {
      return 0.2126 * linear(color.r) + 0.7152 * linear(color.g) + 0.0722 * linear(color.b);
    }
    function ratio(fg: { r: number; g: number; b: number }, bg: { r: number; g: number; b: number }) {
      const hi = Math.max(luminance(fg), luminance(bg));
      const lo = Math.min(luminance(fg), luminance(bg));
      return (hi + 0.05) / (lo + 0.05);
    }
    const failures: string[] = [];
    const nodes = document.querySelectorAll("body *");
    for (const el of nodes) {
      const node = el as HTMLElement;
      if (node.closest(".title-hero, .choice-dim, [aria-hidden='true'], [disabled]")) continue;
      if (node.closest("button[disabled], .choice:disabled")) continue;
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const own = Array.from(node.childNodes)
        .filter((child) => child.nodeType === Node.TEXT_NODE)
        .map((child) => child.textContent || "")
        .join("")
        .trim();
      if (!own) continue;
      const fg = parse(style.color);
      if (!fg) continue;
      let bg = { r: 246, g: 210, b: 174, a: 1 };
      const chain: HTMLElement[] = [];
      let parent: HTMLElement | null = node;
      while (parent) {
        chain.push(parent);
        parent = parent.parentElement;
      }
      for (let index = chain.length - 1; index >= 0; index -= 1) {
        const layer = parse(getComputedStyle(chain[index]).backgroundColor);
        if (layer && layer.a > 0) bg = over(layer, bg);
      }
      const paint = over(fg, bg);
      const score = ratio(paint, bg);
      const size = parseFloat(style.fontSize);
      const weight = Number(style.fontWeight);
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const need = large ? 3 : 4.5;
      if (score + 0.02 < need) failures.push(`${score.toFixed(2)} < ${need} 「${own.slice(0, 24)}」`);
    }
    return failures;
  });
}

test("text contrast holds on the cover, map, quiz, and result", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("./");
  expect(await contrastFailures(page)).toEqual([]);
  await shot(page, "contrast-cover-360", false);
  await openMap(page);
  expect(await contrastFailures(page)).toEqual([]);
  await page.getByRole("button", { name: "它是工具，不是新朋友", exact: true }).click();
  await finishScene(page);
  await answerShown(page, true);
  expect(await contrastFailures(page)).toEqual([]);
  await page.getByRole("button", { name: "下一題" }).click();
  for (let index = 1; index < QUIZZES.a1.length; index += 1) {
    await answerShown(page, true);
    await page.getByRole("button", { name: index === QUIZZES.a1.length - 1 ? "看結果" : "下一題" }).click();
  }
  expect(await contrastFailures(page)).toEqual([]);
  await shot(page, "contrast-result-360", false);
});

test("the longest explanation keeps the next button on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  let longest = { id: "a1" as keyof typeof QUIZZES, prompt: QUIZZES.a1[0].prompt, len: 0 };
  for (const id of Object.keys(QUIZZES) as Array<keyof typeof QUIZZES>) {
    for (const question of QUIZZES[id]) {
      if (question.explain.length > longest.len) longest = { id, prompt: question.prompt, len: question.explain.length };
    }
  }
  const levels = Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"].map((id) => [id, { stars: 1, points: 1 }]));
  await openSeededMap(page, levels);
  const title = {
    a1: "它是工具，不是新朋友",
    a2: "很久以前的一個問題",
    a3: "如果這樣，就那樣",
    a4: "用例子來教它",
    a5: "它變得很會說話",
    a6: "它會一本正經地講錯",
    a7: "秘密不要交給它",
    a8: "全家的 AI 約定",
  }[longest.id];
  await page.getByRole("button", { name: title, exact: true }).click();
  await finishScene(page);
  const total = QUIZZES[longest.id].length;
  for (let index = 0; index < total; index += 1) {
    const prompt = (await page.locator("h2").innerText()).trim();
    const question = QUIZZES[longest.id].find((item) => item.prompt === prompt);
    const correct = question?.choices.find((choice) => choice.correct);
    if (!correct) throw new Error(prompt);
    await page.getByRole("button", { name: correct.label, exact: true }).click();
    if (prompt === longest.prompt) break;
    await page.getByRole("button", { name: index === total - 1 ? "看結果" : "下一題" }).click();
  }
  const dock = page.locator(".quiz-dock");
  await expect(dock).toBeInViewport();
  const bottom = await dock.evaluate((el) => el.getBoundingClientRect().bottom);
  expect(bottom).toBeLessThanOrEqual(800);
  await shot(page, "wide-quiz-next-1280", false);
});

test("enter after a mouse answer opens the next question", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openA1Quiz(page);
  const first = (await page.locator("h2").innerText()).trim();
  await answerShown(page, true);
  await expect(page.locator(".quiz-dock")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("h2")).not.toHaveText(first);
  await expect(page.locator(".quiz-verdict")).toHaveCount(0);
  await shot(page, "quiz-enter-next-360");
});

async function collectA8Cheers(page: Page, right: boolean) {
  const lines: string[] = [];
  const total = QUIZZES.a8.length;
  for (let index = 0; index < total; index += 1) {
    const prompt = (await page.locator("h2").innerText()).trim();
    const choice = QUIZZES.a8.find((item) => item.prompt === prompt)?.choices.find((item) => Boolean(item.correct) === right);
    if (!choice) throw new Error(prompt);
    await page.getByRole("button", { name: choice.label, exact: true }).click();
    lines.push((await page.locator(".quiz-cheer").innerText()).trim());
    await page.getByRole("button", { name: index === total - 1 ? "看結果" : "下一題" }).click();
  }
  return lines;
}

test("chapter exam cheers are all different when every answer matches", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const early = Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "a7"].map((id) => [id, { stars: 1, points: 1 }]));
  await openSeededMap(page, early);
  await page.getByRole("button", { name: "全家的 AI 約定", exact: true }).click();
  await finishScene(page);
  const correct = await collectA8Cheers(page, true);
  expect(new Set(correct).size).toBe(7);
  await shot(page, "a8-cheer-right-360");
  await page.getByRole("button", { name: "回到地圖" }).click();
  await page.getByRole("button", { name: "全家的 AI 約定", exact: true }).click();
  await finishScene(page);
  const wrong = await collectA8Cheers(page, false);
  expect(new Set(wrong).size).toBe(7);
  await shot(page, "a8-cheer-wrong-360");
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
