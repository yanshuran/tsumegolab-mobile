import { App as NativeApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import {
  cues,
  midiHz,
  musicTracks,
  normalizeSound,
  soundDefaults,
  trackFor,
  type AudioScene,
  type SoundCue,
  type SoundSettings,
} from "./audioScore";
const storageKey = "goArena:sound:v1";
class ArenaAudio {
  private context?: AudioContext;
  private master?: GainNode;
  private buses?: { music: GainNode; effects: GainNode; ambience: GainNode };
  private musicVoices = new Set<OscillatorNode>();
  private musicEnvelopes = new Map<OscillatorNode, GainNode>();
  private voices = new Set<OscillatorNode>();
  private listeners = new Set<() => void>();
  private overlays = new Set<string>();
  private lastCue = new Map<SoundCue, number>();
  private scene: AudioScene = "lobby";
  private step = 0;
  private nextBeat = 0;
  private clock?: ReturnType<typeof setInterval>;
  private hidden = false;
  private settings: SoundSettings;
  constructor() {
    try {
      this.settings = normalizeSound(
        JSON.parse(localStorage.getItem(storageKey) || "null"),
      );
    } catch {
      this.settings = { ...soundDefaults };
    }
  }
  snapshot = () => this.settings;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  update(patch: Partial<SoundSettings>) {
    const previous = this.settings;
    this.settings = normalizeSound({ ...previous, ...patch });
    try {
      localStorage.setItem(storageKey, JSON.stringify(this.settings));
    } catch {}
    if (previous.track !== this.settings.track) this.resetMusic();
    this.apply();
    this.listeners.forEach((fn) => fn());
  }
  async unlock() {
    if (!this.context) {
      const c = new AudioContext();
      this.context = c;
      const master = c.createGain(),
        compressor = c.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.18;
      master.connect(compressor);
      compressor.connect(c.destination);
      this.master = master;
      this.buses = {
        music: c.createGain(),
        effects: c.createGain(),
        ambience: c.createGain(),
      };
      Object.values(this.buses).forEach((g) => g.connect(master));
      this.apply();
      this.nextBeat = c.currentTime + 0.1;
      this.clock = setInterval(() => this.scheduleMusic(), 100);
    }
    if (!this.hidden && this.context.state === "suspended")
      await this.context.resume();
    return this.context;
  }
  getBus(kind: "effects" | "ambience") {
    return this.buses?.[kind];
  }
  private ramp(node: GainNode | undefined, value: number) {
    if (!node || !this.context) return;
    const now = this.context.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(value, now, 0.075);
  }
  private apply() {
    const s = this.settings;
    this.ramp(this.master, s.enabled && !this.hidden ? s.master : 0);
    const sceneLevel =
      this.scene === "lobby"
        ? 1
        : this.scene === "play"
          ? 0.42
          : this.scene === "zen"
            ? 0.48
            : 0.62;
    this.ramp(
      this.buses?.music,
      s.music * sceneLevel * (this.overlays.size ? 0.35 : 1),
    );
    this.ramp(this.buses?.effects, s.effects);
    this.ramp(this.buses?.ambience, s.ambience);
    if (!s.enabled || s.music === 0) this.resetMusic();
  }
  setScene(scene: AudioScene) {
    const previous = trackFor(this.scene, this.settings.track);
    this.scene = scene;
    if (previous !== trackFor(scene, this.settings.track)) this.resetMusic();
    this.apply();
  }
  overlay(key: string, open: boolean) {
    if (open) this.overlays.add(key);
    else this.overlays.delete(key);
    this.apply();
  }
  hasOverlay(key: string) {
    return this.overlays.has(key);
  }
  private resetMusic() {
    const now = this.context?.currentTime || 0;
    this.musicVoices.forEach((osc) => {
      const gain = this.musicEnvelopes.get(osc)?.gain;
      if (gain) {
        gain.cancelScheduledValues(now);
        gain.setTargetAtTime(0.0001, now, 0.02);
      }
      try {
        osc.stop(now + 0.08);
      } catch {}
    });
    this.musicVoices.clear();
    this.step = 0;
    this.nextBeat = (this.context?.currentTime || 0) + 0.15;
  }
  private tone(
    frequency: number,
    when: number,
    duration: number,
    gain: number,
    type: OscillatorType,
    music: boolean,
    end?: number,
    attack = 0.008,
  ) {
    const c = this.context,
      bus = music ? this.buses?.music : this.buses?.effects;
    if (!c || !bus || this.voices.size > 80) return;
    const osc = c.createOscillator(),
      envelope = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, when);
    if (end) osc.frequency.exponentialRampToValueAtTime(end, when + duration);
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.linearRampToValueAtTime(
      gain,
      when + Math.min(attack, duration / 3),
    );
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(envelope);
    envelope.connect(bus);
    osc.start(when);
    osc.stop(when + duration + 0.02);
    this.voices.add(osc);
    if (music) {
      this.musicVoices.add(osc);
      this.musicEnvelopes.set(osc, envelope);
    }
    osc.onended = () => {
      osc.disconnect();
      envelope.disconnect();
      this.voices.delete(osc);
      this.musicVoices.delete(osc);
      this.musicEnvelopes.delete(osc);
    };
  }
  private scheduleMusic() {
    const c = this.context,
      s = this.settings;
    if (
      !c ||
      c.state !== "running" ||
      this.hidden ||
      !s.enabled ||
      s.music === 0 ||
      s.master === 0
    )
      return;
    if (this.nextBeat < c.currentTime) this.nextBeat = c.currentTime + 0.05;
    const track = musicTracks[trackFor(this.scene, s.track)],
      beat = 60 / track.bpm;
    while (this.nextBeat < c.currentTime + 0.2) {
      const i = this.step % track.melody.length,
        degree = track.melody[i],
        at = this.nextBeat;
      if (degree !== null) {
        const hz = midiHz(track.root + degree),
          duration = track.timbre === "soft" ? 2.5 : 1.7;
        this.tone(
          hz,
          at,
          duration,
          0.12,
          "sine",
          true,
          undefined,
          track.timbre === "soft" ? 0.12 : 0.008,
        );
        this.tone(hz * 2, at, duration * 0.6, 0.027, "sine", true);
        if (track.timbre === "bell")
          this.tone(hz * 3, at, 0.8, 0.012, "sine", true);
        // A quiet delayed reflection gives the pluck a little space without a long tail.
        this.tone(hz, at + 0.24, 0.95, 0.018, "sine", true);
      }
      if (i % 8 === 0) {
        const root = track.root - 12 + ([0, 7, 9, 4][Math.floor(i / 8)] || 0);
        this.tone(
          midiHz(root),
          at,
          beat * 6,
          0.055,
          "sine",
          true,
          undefined,
          0.5,
        );
        this.tone(
          midiHz(root + 7),
          at + 0.08,
          beat * 5,
          0.025,
          "sine",
          true,
          undefined,
          0.5,
        );
      }
      this.step++;
      this.nextBeat += beat;
    }
  }
  play(cue: SoundCue) {
    const c = this.context;
    if (
      !c ||
      c.state !== "running" ||
      this.hidden ||
      !this.settings.enabled ||
      !this.settings.effects
    )
      return;
    const now = c.currentTime,
      cooldown = cue === "click" || cue === "stone" ? 0.055 : 0.15;
    if (now - (this.lastCue.get(cue) ?? -1) < cooldown) return;
    this.lastCue.set(cue, now);
    cues[cue].forEach((n) =>
      this.tone(
        n.frequency,
        now + n.offset,
        n.duration,
        n.gain,
        n.type,
        false,
        n.end,
      ),
    );
  }
  private async visibility(active: boolean) {
    this.hidden = !active;
    this.apply();
    if (!active) {
      this.resetMusic();
      await this.context?.suspend();
    } else if (this.context) {
      try {
        await this.context.resume();
      } catch {}
      this.nextBeat = this.context.currentTime + 0.15;
    }
  }
  install() {
    const onGesture = () => {
      if (this.settings.enabled) void this.unlock().catch(() => {});
    };
    const onClick = (e: Event) => {
      const target =
        e.target instanceof Element
          ? e.target.closest<HTMLButtonElement>("button:not(:disabled)")
          : null;
      if (
        !target ||
        target.dataset.sound === "manual" ||
        target.dataset.sound === "none"
      )
        return;
      if (this.settings.enabled)
        void this.unlock()
          .then(() => this.play("click"))
          .catch(() => {});
    };
    const onVisibility = () => {
      void this.visibility(!document.hidden);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey) {
        try {
          this.settings = normalizeSound(JSON.parse(e.newValue || "null"));
          this.resetMusic();
          this.apply();
          this.listeners.forEach((fn) => fn());
        } catch {}
      }
    };
    document.addEventListener("pointerdown", onGesture, { passive: true });
    document.addEventListener("keydown", onGesture);
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("storage", onStorage);
    let nativeDispose: (() => void) | undefined,
      disposed = false;
    if (Capacitor.isNativePlatform())
      void NativeApp.addListener("appStateChange", (state) => {
        void this.visibility(state.isActive);
      }).then((handle) => {
        if (disposed) void handle.remove();
        else
          nativeDispose = () => {
            void handle.remove();
          };
      });
    return () => {
      disposed = true;
      nativeDispose?.();
      document.removeEventListener("pointerdown", onGesture);
      document.removeEventListener("keydown", onGesture);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("storage", onStorage);
      if (this.clock) clearInterval(this.clock);
      this.resetMusic();
      void this.context?.close();
    };
  }
}
export const arenaAudio = new ArenaAudio();
export const openSoundSettings = () =>
  window.dispatchEvent(new Event("arena:open-sound"));
