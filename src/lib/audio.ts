import { HAPTICS, SFX, type HapticName, type SfxName } from "../game/sfx";

export type AudioFactory = () => AudioContext | null;

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

function audioCtor(): typeof AudioContext | undefined {
  if (typeof window === "undefined") return undefined;
  return window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
}

let shared: AudioContext | null = null;

function defaultFactory(): AudioContext | null {
  const Ctor = audioCtor();
  if (!Ctor) return null;
  if (!shared || shared.state === "closed") shared = new Ctor();
  return shared;
}

/** muted 或這台沒有 AudioContext 時直接返回，不會建立 context。 */
export function playSfx(name: SfxName, options: { muted: boolean }, factory: AudioFactory = defaultFactory) {
  try {
    if (options.muted) return;
    if (!audioCtor()) return;
    const ctx = factory();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    for (const note of SFX[name]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.f, now + note.at);
      const start = now + note.at;
      const end = start + note.dur;
      const peak = Math.max(note.gain, 0.0001);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, Math.max(end, start + 0.02));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(end + 0.02);
    }
  } catch {
    return;
  }
}

export function buzz(name: HapticName, enabled: boolean) {
  try {
    if (!enabled) return;
    navigator.vibrate?.([...HAPTICS[name]]);
  } catch {
    return;
  }
}

export function hapticsSupported() {
  return typeof navigator !== "undefined" && "vibrate" in navigator;
}
