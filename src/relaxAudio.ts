import { arenaAudio } from "./audio";
// All local relaxation sounds share the game's master volume and lifecycle.
export class RelaxAudio {
  private context?: AudioContext;
  private ambient?: AudioBufferSourceNode;
  private ambientGain?: GainNode;
  private environmentKey = "";
  async unlock() {
    this.context = await arenaAudio.unlock();
  }
  async blast(count: number, volume: number, charged = false) {
    if (!volume || !arenaAudio.snapshot().enabled) return;
    try {
      await this.unlock();
    } catch {
      return;
    }
    const c = this.context!,
      bus = arenaAudio.getBus("effects")!,
      now = c.currentTime;
    const power = Math.min(1.5, 0.8 + count / 40 + (charged ? 0.2 : 0));
    // Low impact, ceramic debris, and delayed cracks form one bounded burst.
    const low = c.createOscillator(),
      lowGain = c.createGain();
    low.frequency.setValueAtTime(150, now);
    low.frequency.exponentialRampToValueAtTime(45, now + 0.28);
    lowGain.gain.setValueAtTime(0.0001, now);
    lowGain.gain.linearRampToValueAtTime(0.26 * volume * power, now + 0.008);
    lowGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    low.connect(lowGain);
    lowGain.connect(bus);
    low.start(now);
    low.stop(now + 0.44);
    low.onended = () => {
      low.disconnect();
      lowGain.disconnect();
    };
    const buffer = c.createBuffer(
        1,
        Math.floor(c.sampleRate * 0.5),
        c.sampleRate,
      ),
      data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.15));
    const noise = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      gain = c.createGain();
    noise.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = 2100;
    filter.Q.value = 0.65;
    gain.gain.setValueAtTime(0.3 * volume * power, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    noise.start(now);
    noise.onended = () => {
      noise.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    for (let i = 0; i < 5; i++) {
      const osc = c.createOscillator(),
        g = c.createGain(),
        t = now + 0.025 + i * 0.032;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1600 + i * 370, t);
      osc.frequency.exponentialRampToValueAtTime(480 + i * 80, t + 0.13);
      g.gain.setValueAtTime(0.065 * volume * power, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.2);
      osc.onended = () => {
        osc.disconnect();
        g.disconnect();
      };
    }
  }
  impact(material: string, count: number, volume: number) {
    const c = this.context;
    if (!c || c.state !== "running" || !volume) return;
    const pitches: Record<string, number> = {
      ceramic: 900,
      ice: 1800,
      jade: 1300,
      gold: 2300,
      jelly: 230,
      lava: 100,
    };
    for (let i = 0; i < Math.min(5, Math.ceil(count / 3)); i++) {
      const osc = c.createOscillator(),
        gain = c.createGain(),
        t = c.currentTime + i * 0.025;
      osc.type = material === "jelly" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(
        (pitches[material] || 900) * (1 + i * 0.16),
        t,
      );
      osc.frequency.exponentialRampToValueAtTime(
        material === "jelly" ? 70 : 300,
        t + 0.18,
      );
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(volume * 0.035, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(gain);
      gain.connect(arenaAudio.getBus("effects")!);
      osc.start(t);
      osc.stop(t + 0.25);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
    }
  }
  environment(kind: string, volume: number) {
    const key = kind + ":" + volume;
    if (key === this.environmentKey && this.ambient) return;
    this.environmentKey = key;
    this.ambient?.stop();
    this.ambient?.disconnect();
    this.ambientGain?.disconnect();
    this.ambient = undefined;
    const c = this.context;
    if (!c || kind === "none" || !volume) return;
    const buffer = c.createBuffer(1, c.sampleRate * 4, c.sampleRate),
      data = buffer.getChannelData(0);
    let smooth = 0;
    for (let i = 0; i < data.length; i++) {
      smooth = (smooth + (Math.random() * 2 - 1) * 0.03) / 1.03;
      data[i] =
        smooth *
        (kind === "sea"
          ? 0.5 + 0.5 * Math.sin(((i / c.sampleRate) * Math.PI) / 2)
          : 1);
      if (kind === "fire" && Math.random() < 0.0007) data[i] += 0.35;
    }
    const source = c.createBufferSource(),
      gain = c.createGain(),
      filter = c.createBiquadFilter();
    source.buffer = buffer;
    source.loop = true;
    filter.type = "lowpass";
    filter.frequency.value =
      kind === "wind" ? 450 : kind === "water" ? 2200 : 1100;
    gain.gain.value = volume * 0.45;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(arenaAudio.getBus("ambience")!);
    source.start();
    source.onended = () => filter.disconnect();
    this.ambient = source;
    this.ambientGain = gain;
  }
  suspend() {
    this.environment("none", 0);
  }
  close() {
    this.ambient?.stop();
    this.ambient?.disconnect();
    this.ambientGain?.disconnect();
  }
}
