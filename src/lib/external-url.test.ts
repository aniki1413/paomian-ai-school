import { describe, expect, it } from "vitest";
import { externalUrlToOpen } from "./external-url";

const page = "https://aniki1413.github.io/paomian-ai-school/";

describe("external links", () => {
  it("stays inside the app for local and same-origin links", () => {
    expect(externalUrlToOpen("/characters/dad.png", page)).toBeNull();
    expect(externalUrlToOpen("#top", page)).toBeNull();
    expect(externalUrlToOpen("https://aniki1413.github.io/paomian-ai-school/map", page)).toBeNull();
  });

  it("asks before a sponsor link can open", () => {
    expect(externalUrlToOpen("https://www.facebook.com/aniki1313", page)).toBe("https://www.facebook.com/aniki1313");
  });

  it("rejects mail and script urls", () => {
    expect(externalUrlToOpen("mailto:hi@example.com", page)).toBeNull();
    expect(externalUrlToOpen("javascript:alert(1)", page)).toBeNull();
  });
});
