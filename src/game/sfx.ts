export type Note = { f: number; at: number; dur: number; type: OscillatorType; gain: number };
export type SfxName = "tap" | "right" | "wrong" | "star1" | "star2" | "star3" | "clear" | "unlock" | "badge";

export const SFX: Record<SfxName, Note[]> = {
  tap: [{ f: 660, at: 0, dur: 0.04, type: "sine", gain: 0.06 }],
  right: [
    { f: 523.25, at: 0, dur: 0.12, type: "triangle", gain: 0.14 },
    { f: 659.25, at: 0.09, dur: 0.12, type: "triangle", gain: 0.14 },
    { f: 783.99, at: 0.18, dur: 0.22, type: "triangle", gain: 0.14 },
  ],
  wrong: [
    { f: 246.94, at: 0, dur: 0.14, type: "sine", gain: 0.12 },
    { f: 196, at: 0.12, dur: 0.24, type: "sine", gain: 0.1 },
  ],
  star1: [{ f: 587.33, at: 0, dur: 0.16, type: "triangle", gain: 0.12 }],
  star2: [{ f: 739.99, at: 0, dur: 0.16, type: "triangle", gain: 0.12 }],
  star3: [{ f: 880, at: 0, dur: 0.2, type: "triangle", gain: 0.13 }],
  clear: [523.25, 659.25, 783.99, 1046.5].map((f, i) => ({
    f,
    at: i * 0.1,
    dur: i === 3 ? 0.36 : 0.14,
    type: "triangle" as const,
    gain: 0.13,
  })),
  unlock: [1046.5, 1318.51, 1567.98].map((f, i) => ({
    f,
    at: i * 0.07,
    dur: 0.1,
    type: "sine" as const,
    gain: 0.08,
  })),
  badge: [783.99, 987.77, 1174.66, 1567.98].map((f, i) => ({
    f,
    at: i * 0.08,
    dur: 0.12,
    type: "triangle" as const,
    gain: 0.1,
  })),
};

export const HAPTICS = { right: [18], wrong: [30, 40, 30], clear: [20, 40, 20, 40, 80], badge: [20, 30, 20] } as const;

export type HapticName = keyof typeof HAPTICS;
