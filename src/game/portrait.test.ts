import { describe, expect, it } from "vitest";
import { EPISODES } from "./episodes";
import { portraitFile, showEyelidBar } from "./portrait";

describe("OHRU expressions", () => {
  it("uses the wink drawing when the cat opens the other eye", () => {
    const beat = EPISODES.find((episode) => episode.id === "a2")?.beats.find((item) =>
      item.text.includes("再睜另一隻眼"),
    );
    expect(beat?.speaker).toBe("ohru");
    expect(beat?.emotion).toBe("wink");
    expect(portraitFile("ohru", "wink", "ohru.png")).toBe("ohru-wink.png");
  });

  it("uses the closed-eye drawing and does not add a lid bar", () => {
    expect(portraitFile("ohru", "eyesClosed", "ohru.png")).toBe("ohru-eyes-closed.png");
    expect(showEyelidBar("ohru", "eyesClosed")).toBe(false);
    expect(showEyelidBar("goose", "eyesClosed")).toBe(false);
    expect(portraitFile("goose", "eyesClosed", "goose.png")).toBe("goose.png");
  });
});
