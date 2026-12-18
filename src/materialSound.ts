// Distinct resonances, debris and envelopes rather than a shared pitch sweep.
export const materialSounds = {
  ceramic: {
    notes: [740, 1230, 2080],
    tail: 0.19,
    noise: 1700,
    grit: 0.22,
    body: 135,
    wave: "triangle",
  },
  ice: {
    notes: [2450, 3670, 5210],
    tail: 0.55,
    noise: 6500,
    grit: 0.13,
    body: 220,
    wave: "sine",
  },
  jade: {
    notes: [880, 1320, 1760],
    tail: 0.85,
    noise: 2800,
    grit: 0.015,
    body: 280,
    wave: "sine",
  },
  gold: {
    notes: [1450, 2317, 3920],
    tail: 0.65,
    noise: 4100,
    grit: 0.045,
    body: 190,
    wave: "triangle",
  },
  jelly: {
    notes: [420, 560, 310],
    tail: 0.22,
    noise: 420,
    grit: 0.025,
    body: 85,
    wave: "sine",
  },
  lava: {
    notes: [95, 143, 210],
    tail: 0.65,
    noise: 480,
    grit: 0.45,
    body: 55,
    wave: "triangle",
  },
} as const;

export function renderMaterial(
  c: BaseAudioContext,
  bus: AudioNode,
  material: string,
  count: number,
  volume: number,
  blast = false,
  charged = false,
) {
  const p =
    materialSounds[material as keyof typeof materialSounds] ||
    materialSounds.ceramic;
  const now = c.currentTime;
  const strength =
    Math.min(1.5, 0.8 + count / 40 + (charged ? 0.2 : 0)) *
    volume *
    (blast ? 1 : 0.55);
  const tone = (
    hz: number,
    end: number,
    at: number,
    duration: number,
    level: number,
    wave: OscillatorType,
  ) => {
    const osc = c.createOscillator(),
      gain = c.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(hz, at);
    osc.frequency.exponentialRampToValueAtTime(end, at + duration);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(level * strength, at + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(at);
    osc.stop(at + duration + 0.01);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  };
  // Material body carries the punch; crystalline materials retain their bright attack.
  tone(
    p.body * 1.6,
    p.body * 0.55,
    now,
    material === "lava" ? 0.65 : 0.23,
    blast ? (material === "lava" ? 0.3 : 0.12) : 0.045,
    "sine",
  );
  const hits = Math.min(6, 2 + Math.ceil(count / 5));
  for (let i = 0; i < hits; i++) {
    const hz = p.notes[i % p.notes.length];
    const at =
      now +
      i * (material === "gold" ? 0.065 : material === "jelly" ? 0.055 : 0.023);
    tone(
      hz,
      material === "jelly" ? hz * 0.19 : hz * 0.97,
      at,
      p.tail,
      0.13 / Math.sqrt(hits),
      p.wave,
    );
    if (material === "gold" || material === "jade")
      tone(hz * 2.71, hz * 2.7, at, p.tail * 0.55, 0.025, "sine");
  }
  const duration = material === "lava" ? 0.8 : material === "ice" ? 0.32 : 0.16;
  const buffer = c.createBuffer(
    1,
    Math.ceil(c.sampleRate * duration),
    c.sampleRate,
  );
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++)
    data[i] =
      (Math.random() * 2 - 1) * Math.exp(-i / ((c.sampleRate * duration) / 4));
  const source = c.createBufferSource(),
    filter = c.createBiquadFilter(),
    gain = c.createGain();
  source.buffer = buffer;
  filter.type =
    material === "lava" || material === "jelly" ? "lowpass" : "highpass";
  filter.frequency.value = p.noise;
  gain.gain.value = p.grit * strength;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(bus);
  source.start(now);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
  };
}
