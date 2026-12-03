import { describe, expect, it } from "vitest";
import workerSource from "../../public/sw.js?raw";
import { cacheStrategy, type CacheStrategy } from "./sw-strategy";

function strategyFromServiceWorker(): (url: string, base: string) => CacheStrategy {
  const source = workerSource;
  const start = source.indexOf("function cacheStrategy");
  const end = source.indexOf("const CACHE", start);
  const body = source.slice(start, end);
  return new Function(`${body}; return cacheStrategy;`)() as (url: string, base: string) => CacheStrategy;
}

const base = "https://school.example/paomian-ai-school/";

describe("service worker cache strategy", () => {
  const cases: Array<[string, CacheStrategy]> = [
    ["https://school.example/paomian-ai-school/", "network-first"],
    ["https://school.example/paomian-ai-school/index.html", "network-first"],
    ["https://school.example/paomian-ai-school/assets/index-abc.js", "cache-first"],
    ["https://school.example/paomian-ai-school/characters/dad.png", "cache-first"],
    ["https://school.example/paomian-ai-school/icons/icon-192.png", "cache-first"],
    ["https://school.example/paomian-ai-school/manifest.webmanifest", "cache-first"],
    ["https://school.example/paomian-ai-school/?adtest=1", "skip"],
    ["https://school.example/paomian-ai-school/assets/app.js?adtest=1", "skip"],
    ["https://cdn.example/characters/dad.png", "skip"],
    ["https://school.example/paomian-ai-school/favicon.svg", "skip"],
  ];

  it("classifies shell, static files, ads, and other sites", () => {
    for (const [url, expected] of cases) expect(cacheStrategy(url, base)).toBe(expected);
  });

  it("matches the copy inside public/sw.js", () => {
    const fromWorker = strategyFromServiceWorker();
    for (const [url] of cases) expect(fromWorker(url, base)).toBe(cacheStrategy(url, base));
  });
});
