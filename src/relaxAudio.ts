import { arenaAudio } from "./audio";
import { renderMaterial } from "./materialSound";
// All local relaxation sounds share the game's master volume and lifecycle.
export class RelaxAudio {
  private context?: AudioContext;
  private ambient?: AudioBufferSourceNode;
  private ambientGain?: GainNode;
  private environmentKey = "";
  async unlock() {
    this.context = await arenaAudio.unlock();
  }
  async blast(
    material: string,
    count: number,
    volume: number,
    charged = false,
  ) {
    await this.capture(material, count, volume, true, charged);
  }
  async impact(material: string, count: number, volume: number) {
    await this.capture(material, count, volume, false, false);
  }
  private async capture(
    material: string,
    count: number,
    volume: number,
    blast: boolean,
    charged: boolean,
  ) {
    if (!volume || !arenaAudio.snapshot().enabled) return;
    try {
      await this.unlock();
    } catch {
      return;
    }
    const c = this.context!,
      bus = arenaAudio.getBus("effects")!;
    if (c.state !== "running") return;
    renderMaterial(c, bus, material, count, volume, blast, charged);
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
