export type CacheStrategy = "network-first" | "cache-first" | "skip";

/** 同源導覽走網路優先，靜態圖與打包檔走快取優先。廣告測試與外站不進快取。 */
export function cacheStrategy(url: string, base: string): CacheStrategy {
  let target: URL;
  let root: URL;
  try {
    root = new URL(base, "http://127.0.0.1");
    target = new URL(url, root);
  } catch {
    return "skip";
  }
  if (target.searchParams.has("adtest")) return "skip";
  if (target.origin !== root.origin) return "skip";
  const path = target.pathname;
  if (path.includes("/assets/") || path.includes("/characters/") || path.includes("/icons/") || path.endsWith("/manifest.webmanifest")) {
    return "cache-first";
  }
  const dir = root.pathname.endsWith("/") ? root.pathname : `${root.pathname}/`;
  if (path === dir || path === `${dir}index.html`) return "network-first";
  return "skip";
}
