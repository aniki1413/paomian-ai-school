import { describe, expect, it } from "vitest";
import { RULE_EXAMPLES } from "./examples";

describe("rule examples", () => {
  it("uses five different hear and say lines, with no snack placeholder", () => {
    expect(RULE_EXAMPLES).toHaveLength(5);
    const hears = RULE_EXAMPLES.map((example) => example.hear);
    const says = RULE_EXAMPLES.map((example) => example.say);
    expect(new Set(hears).size).toBe(5);
    expect(new Set(says).size).toBe(5);
    expect(new Set([...hears, ...says]).size).toBe(10);
    for (const example of RULE_EXAMPLES) {
      expect(example.hear).not.toContain("肚子餓");
      expect(example.say).not.toContain("肚子餓");
      expect(example.hear).not.toContain("洗手");
      expect(example.say).not.toContain("洗手");
      expect(example.icon.length).toBeGreaterThan(0);
    }
    const bare = hears.map((hear) => hear.replace(/^例如：/, ""));
    for (let i = 0; i < bare.length; i += 1) {
      for (let j = 0; j < bare.length; j += 1) {
        if (i === j) continue;
        expect(bare[i].includes(bare[j])).toBe(false);
      }
    }
  });
});
