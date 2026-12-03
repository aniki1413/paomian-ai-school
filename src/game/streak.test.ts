import { describe, expect, it } from "vitest";
import { bumpStreak } from "./streak";

describe("play streak", () => {
  it("starts at one day", () => {
    expect(bumpStreak(undefined, "2026-12-03")).toEqual({ last: "2026-12-03", days: 1 });
  });

  it("stays put when the same local day is played again", () => {
    expect(bumpStreak({ last: "2026-12-03", days: 4 }, "2026-12-03")).toEqual({ last: "2026-12-03", days: 4 });
  });

  it("adds a day when today is the next local day", () => {
    expect(bumpStreak({ last: "2026-12-03", days: 4 }, "2026-12-04")).toEqual({ last: "2026-12-04", days: 5 });
  });

  it("crosses a month and a year", () => {
    expect(bumpStreak({ last: "2026-11-30", days: 2 }, "2026-12-01")).toEqual({ last: "2026-12-01", days: 3 });
    expect(bumpStreak({ last: "2026-12-31", days: 5 }, "2027-01-01")).toEqual({ last: "2027-01-01", days: 6 });
  });

  it("resets after a three-day gap", () => {
    expect(bumpStreak({ last: "2026-12-01", days: 3 }, "2026-12-04")).toEqual({ last: "2026-12-04", days: 1 });
  });
});
