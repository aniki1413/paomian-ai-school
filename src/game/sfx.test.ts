import { describe, expect, it, vi } from "vitest";
import { playSfx } from "../lib/audio";
import { SFX, type SfxName } from "./sfx";

const NAMES = Object.keys(SFX) as SfxName[];

describe("synthesized sound cues", () => {
  it("keeps every note inside a short, quiet range", () => {
    for (const name of NAMES) {
      const notes = SFX[name];
      expect(notes.length).toBeGreaterThan(0);
      let end = 0;
      for (const note of notes) {
        expect(note.f).toBeGreaterThanOrEqual(150);
        expect(note.f).toBeLessThanOrEqual(2000);
        expect(note.gain).toBeLessThanOrEqual(0.15);
        end = Math.max(end, note.at + note.dur);
      }
      expect(end).toBeLessThanOrEqual(0.8);
    }
  });

  it("lets a wrong answer fall instead of buzzing", () => {
    const [first, second] = SFX.wrong;
    expect(first.f).toBeGreaterThan(second.f);
  });

  it("does not ask for an audio context while muted", () => {
    const factory = vi.fn(() => {
      throw new Error("should not build a context");
    });
    playSfx("right", { muted: true }, factory);
    expect(factory).not.toHaveBeenCalled();
  });

  it("stays quiet when this runtime has no AudioContext", () => {
    expect(typeof (globalThis as { AudioContext?: unknown }).AudioContext).toBe("undefined");
    expect(() => playSfx("tap", { muted: false })).not.toThrow();
    expect(() => playSfx("clear", { muted: false }, () => null)).not.toThrow();
  });
});
