import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve(import.meta.dirname, "..");
const dad = `data:image/png;base64,${(await readFile(path.join(root, "public/characters/dad.png"))).toString("base64")}`;
const outDir = path.join(root, "public/icons");
await mkdir(outDir, { recursive: true });

const jobs = [
  { file: "icon-192.png", size: 192, scale: 0.78, radius: 36 },
  { file: "icon-512.png", size: 512, scale: 0.78, radius: 96 },
  { file: "icon-maskable-512.png", size: 512, scale: 0.62, radius: 0 },
  { file: "apple-touch-icon-180.png", size: 180, scale: 0.78, radius: 32 },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const job of jobs) {
  await page.setViewportSize({ width: job.size, height: job.size });
  const image = Math.round(job.size * job.scale);
  await page.setContent(`<!doctype html>
    <style>
      html, body { margin: 0; }
      .plate {
        width: ${job.size}px;
        height: ${job.size}px;
        background: #f6d2ae;
        border-radius: ${job.radius}px;
        display: grid;
        place-items: center;
        overflow: hidden;
      }
      img { width: ${image}px; height: ${image}px; object-fit: contain; }
    </style>
    <div class="plate"><img src="${dad}" alt=""></div>`);
  await page.locator("img").evaluate((img) => (img.decode ? img.decode() : null));
  const png = await page.locator(".plate").screenshot({ type: "png" });
  await writeFile(path.join(outDir, job.file), png);
}
await browser.close();
