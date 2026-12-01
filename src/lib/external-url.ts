/**
 * 離開這一頁的 http(s) 網址。站內連結回傳 null。
 * 與股海 externalUrlToOpen 同一條規則：外部連結先確認再開。
 */
export function externalUrlToOpen(href: string, pageHref: string): string | null {
  if (!href || href.startsWith("#")) return null;
  let url: URL;
  let page: URL;
  try {
    page = new URL(pageHref);
    url = new URL(href, page);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.origin === page.origin) return null;
  return url.toString();
}

export function safeHttpsUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}
