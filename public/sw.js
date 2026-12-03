function cacheStrategy(url, base) {
  let target;
  let root;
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

const CACHE = "paomian-ai-school-v13";

async function precache() {
  const cache = await caches.open(CACHE);
  const shell = await fetch("./");
  await cache.put("./", shell.clone());
  const html = await shell.text();
  const urls = new Set(["./manifest.webmanifest"]);
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const href = match[1];
    if (!href || href.startsWith("data:") || href.includes("adtest=")) continue;
    urls.add(href);
  }
  for (const name of ["dad", "mom", "lizhang", "ligan", "ohru", "ohru-wink", "ohru-eyes-closed", "idee", "goose"]) {
    urls.add(`./characters/${name}.png`);
  }
  for (const name of ["icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon-180.png"]) {
    urls.add(`./icons/${name}`);
  }
  await Promise.all(
    [...urls].map(async (url) => {
      try {
        const response = await fetch(url);
        if (!response.ok) return;
        const type = response.headers.get("content-type") || "";
        const looksLikeImage = /\/(icons|characters)\//.test(url) || /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(url);
        if (looksLikeImage && type.includes("text/html")) return;
        await cache.put(url, response);
      } catch {
        // 單一檔案失敗不要讓整個安裝停住。
      }
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has("adtest")) return;
  let strategy = cacheStrategy(request.url, self.registration.scope);
  if (request.mode === "navigate") strategy = "network-first";
  if (strategy === "skip") return;
  if (strategy === "network-first") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put("./", copy)).catch(() => {});
          return response;
        })
        .catch(async () => (await caches.match("./")) || (await caches.match(request)) || Response.error()),
    );
    return;
  }
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        return response;
      });
    }),
  );
});
