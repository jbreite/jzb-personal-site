/**
 * The court's sounds, made here rather than downloaded: noise and a few tones,
 * shaped to be short and quiet.
 */
export type Sound =
  /** The ball on the floor. `hard` is 0 to 1. */
  | { readonly type: "bounce"; readonly hard: number }
  /** Through the net. */
  | { readonly type: "swish" }
  /** Off the rim. */
  | { readonly type: "clank" }
  /** A hand on the ball. */
  | { readonly type: "smack" }
  /** The crowd, for a big one. */
  | { readonly type: "roar" };

export type Synth = {
  /** Asks the browser to let it play. */
  readonly start: () => void;
  readonly play: (sound: Sound) => void;
};

type Shape = { readonly at?: number; readonly peak: number; readonly attack?: number; readonly time: number };

/** Throws where there is no audio. `changed` hears when the browser starts and stops it. */
export const makeSynth = (changed: (running: boolean) => void): Synth => {
  const ctx = new AudioContext();
  ctx.addEventListener("statechange", () => changed(ctx.state === "running"));
  // Evens out sounds that land together.
  const out = ctx.createDynamicsCompressor();
  out.connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  /** A volume that jumps to its peak and dies away over `time` seconds. */
  const envelope = ({ at = 0, peak, attack = 0.004, time }: Shape) => {
    const from = ctx.currentTime + at;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, from);
    gain.gain.exponentialRampToValueAtTime(peak, from + attack);
    gain.gain.exponentialRampToValueAtTime(0.001, from + time);
    gain.connect(out);
    return { gain, from, to: from + time };
  };

  /** Noise through a filter that slides from one pitch to another. */
  const hiss = (type: BiquadFilterType, pitch: readonly [number, number], q: number, shape: Shape) => {
    const { gain, from, to } = envelope(shape);
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(pitch[0], from);
    filter.frequency.exponentialRampToValueAtTime(pitch[1], to);
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    source.connect(filter).connect(gain);
    source.start(from, Math.random());
    source.stop(to);
    source.onended = () => gain.disconnect();
  };

  const tone = (type: OscillatorType, pitch: readonly [number, number], shape: Shape) => {
    const { gain, from, to } = envelope(shape);
    const source = ctx.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(pitch[0], from);
    source.frequency.exponentialRampToValueAtTime(pitch[1], to);
    source.connect(gain);
    source.start(from);
    source.stop(to);
    source.onended = () => gain.disconnect();
  };

  const play = (sound: Sound) => {
    switch (sound.type) {
      case "bounce": {
        const peak = 0.08 + 0.5 * Math.min(1, sound.hard);
        tone("triangle", [230, 105], { peak, time: 0.16 });
        hiss("lowpass", [1100, 300], 0.7, { peak, time: 0.05 });
        return;
      }

      case "swish":
        hiss("bandpass", [1500, 5200], 0.9, { peak: 0.22, attack: 0.05, time: 0.17 });
        hiss("bandpass", [4200, 1300], 0.8, { at: 0.08, peak: 0.26, attack: 0.03, time: 0.26 });
        return;

      case "clank":
        hiss("bandpass", [1800, 900], 1, { peak: 0.4, time: 0.06 });
        // The tones don't fit together, as in struck metal.
        [412, 987, 1631, 2543].forEach((hz, i) =>
          tone("triangle", [hz, hz * 0.985], { peak: 0.22 / (i + 1), time: 0.7 - i * 0.12 })
        );
        return;

      case "smack":
        hiss("bandpass", [2600, 700], 0.6, { peak: 0.5, attack: 0.002, time: 0.08 });
        tone("sine", [260, 80], { peak: 0.4, time: 0.16 });
        return;

      case "roar":
        hiss("bandpass", [650, 1000], 0.7, { peak: 0.4, attack: 0.18, time: 2.4 });
        hiss("bandpass", [1500, 2100], 1.1, { at: 0.05, peak: 0.2, attack: 0.3, time: 2 });
        tone("sine", [120, 48], { peak: 0.4, time: 0.4 });
        return;
    }
  };

  return {
    start: () => {
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    },
    play,
  };
};
