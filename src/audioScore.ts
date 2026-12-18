export type SoundCue =
  | "click"
  | "open"
  | "close"
  | "navigate"
  | "stone"
  | "success"
  | "reward"
  | "error"
  | "start"
  | "storm"
  | "complete";
export type MusicTrack = "auto" | "sakura" | "bamboo" | "stars";
export type AudioScene = "lobby" | "play" | "blast" | "zen" | "clean";
export type SoundSettings = {
  enabled: boolean;
  master: number;
  music: number;
  effects: number;
  ambience: number;
  track: MusicTrack;
};
export const soundDefaults: SoundSettings = {
  enabled: true,
  master: 0.7,
  music: 0.3,
  effects: 0.6,
  ambience: 0.35,
  track: "auto",
};
export function normalizeSound(value: unknown): SoundSettings {
  const v =
    value && typeof value === "object" ? (value as Partial<SoundSettings>) : {};
  const volume = (key: "master" | "music" | "effects" | "ambience") =>
    typeof v[key] === "number" && Number.isFinite(v[key])
      ? Math.max(0, Math.min(1, v[key]!))
      : soundDefaults[key];
  return {
    enabled: typeof v.enabled === "boolean" ? v.enabled : true,
    master: volume("master"),
    music: volume("music"),
    effects: volume("effects"),
    ambience: volume("ambience"),
    track: ["auto", "sakura", "bamboo", "stars"].includes(v.track || "")
      ? v.track!
      : "auto",
  };
}
export const musicTracks = {
  sakura: {
    name: "樱庭对弈",
    bpm: 76,
    root: 62,
    timbre: "pluck",
    melody: [
      0,
      null,
      4,
      7,
      null,
      9,
      7,
      null,
      4,
      null,
      2,
      null,
      0,
      null,
      null,
      null,
      7,
      null,
      9,
      12,
      null,
      9,
      7,
      null,
      4,
      2,
      null,
      4,
      0,
      null,
      null,
      null,
    ],
  },
  bamboo: {
    name: "竹影听风",
    bpm: 56,
    root: 60,
    timbre: "soft",
    melody: [
      0,
      null,
      null,
      7,
      null,
      null,
      4,
      null,
      2,
      null,
      null,
      null,
      0,
      null,
      null,
      null,
      9,
      null,
      null,
      7,
      null,
      null,
      4,
      null,
      2,
      null,
      0,
      null,
      null,
      null,
      null,
      null,
    ],
  },
  stars: {
    name: "星海落子",
    bpm: 66,
    root: 65,
    timbre: "bell",
    melody: [
      12,
      null,
      7,
      null,
      9,
      null,
      4,
      null,
      7,
      null,
      2,
      null,
      4,
      null,
      null,
      null,
      9,
      null,
      12,
      null,
      14,
      null,
      12,
      null,
      7,
      null,
      9,
      null,
      4,
      null,
      null,
      null,
    ],
  },
} as const;
export function trackFor(scene: AudioScene, track: MusicTrack) {
  return track !== "auto"
    ? track
    : scene === "zen"
      ? "bamboo"
      : scene === "clean"
        ? "stars"
        : "sakura";
}
export const midiHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
type CueNote = {
  offset: number;
  frequency: number;
  duration: number;
  gain: number;
  type: OscillatorType;
  end?: number;
};
const note = (
  frequency: number,
  offset = 0,
  duration = 0.12,
  gain = 0.12,
  type: OscillatorType = "sine",
  end?: number,
): CueNote => ({ offset, frequency, duration, gain, type, end });
export const cues: Record<SoundCue, CueNote[]> = {
  click: [
    note(680, 0, 0.055, 0.07, "triangle", 350),
    note(1700, 0, 0.025, 0.018),
  ],
  open: [note(587, 0, 0.16, 0.06), note(880, 0.065, 0.22, 0.055)],
  close: [note(784, 0, 0.1, 0.045), note(523, 0.05, 0.15, 0.035)],
  navigate: [note(440, 0, 0.13, 0.045), note(660, 0.045, 0.17, 0.04)],
  stone: [
    note(920, 0, 0.075, 0.11, "triangle", 320),
    note(1900, 0, 0.04, 0.025),
  ],
  success: [note(659, 0, 0.14, 0.075), note(880, 0.08, 0.22, 0.065)],
  reward: [
    note(587, 0, 0.2, 0.07),
    note(740, 0.09, 0.22, 0.06),
    note(880, 0.18, 0.3, 0.06),
    note(1175, 0.29, 0.4, 0.045),
  ],
  error: [note(240, 0, 0.13, 0.06, "sine", 160)],
  start: [
    note(392, 0, 0.16, 0.065),
    note(587, 0.1, 0.2, 0.06),
    note(784, 0.2, 0.3, 0.05),
  ],
  storm: [
    note(110, 0, 0.55, 0.1, "sine", 55),
    note(392, 0.08, 0.4, 0.06),
    note(587, 0.16, 0.45, 0.05),
    note(880, 0.24, 0.6, 0.04),
  ],
  complete: [
    note(523, 0, 0.3, 0.065),
    note(659, 0.13, 0.35, 0.06),
    note(784, 0.26, 0.4, 0.055),
    note(1047, 0.4, 0.6, 0.04),
  ],
};
