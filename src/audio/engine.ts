// A tiny NES-flavoured synthesiser on Web Audio. Silent until unlocked by the
// first input, and quietly does nothing where audio is not available.

export type Voice = 'pulse' | 'triangle' | 'noise';

export interface Tone {
  voice: Voice;
  /** Hertz; for noise, how bright the hiss is. */
  freq: number;
  /** Seconds from now. */
  at?: number;
  length: number;
  volume: number;
  duty?: number;
  /** Glide to this frequency over the note. */
  to?: number;
  /** Fraction of the length held before fading. */
  hold?: number;
  vibrato?: number;
}

export class AudioEngine {
  context: AudioContext | null = null;
  music!: GainNode;
  effects!: GainNode;
  private master!: GainNode;
  private waves = new Map<number, PeriodicWave>();
  private noise: AudioBuffer | null = null;
  private failed = false;
  muted = false;

  /** Call from a user gesture. Safe to call repeatedly. */
  unlock(): void {
    if (this.failed) return;
    try {
      if (!this.context) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) {
          this.failed = true;
          return;
        }
        const context = new Ctor();
        this.master = context.createGain();
        this.master.gain.value = this.muted ? 0 : 0.85;
        const limiter = context.createDynamicsCompressor();
        this.master.connect(limiter).connect(context.destination);
        this.music = context.createGain();
        this.music.gain.value = 0.5;
        this.music.connect(this.master);
        this.effects = context.createGain();
        this.effects.gain.value = 0.75;
        this.effects.connect(this.master);
        this.noise = this.makeNoise(context);
        this.context = context;
      }
      if (this.context.state === 'suspended') void this.context.resume().catch(() => {});
    } catch {
      this.failed = true;
      this.context = null;
    }
  }

  get ready(): boolean {
    return !!this.context && this.context.state === 'running';
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.context) this.master.gain.value = muted ? 0 : 0.85;
  }

  /** The NES noise channel: a pseudo-random one-bit stream. */
  private makeNoise(context: AudioContext): AudioBuffer {
    const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = buffer.getChannelData(0);
    let register = 1;
    for (let i = 0; i < data.length; i++) {
      if (i % 4 === 0) {
        const bit = (register ^ (register >> 1)) & 1;
        register = (register >> 1) | (bit << 14);
      }
      data[i] = register & 1 ? 0.7 : -0.7;
    }
    return buffer;
  }

  private pulse(context: AudioContext, duty: number): PeriodicWave {
    let wave = this.waves.get(duty);
    if (!wave) {
      const n = 32;
      const real = new Float32Array(n);
      const imag = new Float32Array(n);
      for (let k = 1; k < n; k++) {
        real[k] = Math.sin(2 * Math.PI * k * duty) / (Math.PI * k);
        imag[k] = (1 - Math.cos(2 * Math.PI * k * duty)) / (Math.PI * k);
      }
      wave = context.createPeriodicWave(real, imag);
      this.waves.set(duty, wave);
    }
    return wave;
  }

  play(tone: Tone, bus: GainNode = this.effects, absolute?: number): void {
    const context = this.context;
    if (!context || context.state !== 'running') return;
    try {
      const start = absolute ?? context.currentTime + (tone.at ?? 0) + 0.005;
      const end = start + tone.length;
      const gain = context.createGain();
      const hold = tone.hold ?? 0.6;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(tone.volume, start + 0.004);
      gain.gain.setValueAtTime(tone.volume, start + Math.max(0.005, tone.length * hold));
      gain.gain.linearRampToValueAtTime(0, end);
      gain.connect(bus);
      let source: AudioScheduledSourceNode;
      if (tone.voice === 'noise') {
        const src = context.createBufferSource();
        src.buffer = this.noise;
        src.loop = true;
        src.playbackRate.setValueAtTime(Math.max(0.02, tone.freq / 4000), start);
        if (tone.to) src.playbackRate.linearRampToValueAtTime(Math.max(0.02, tone.to / 4000), end);
        source = src;
      } else {
        const osc = context.createOscillator();
        if (tone.voice === 'triangle') osc.type = 'triangle';
        else osc.setPeriodicWave(this.pulse(context, tone.duty ?? 0.5));
        osc.frequency.setValueAtTime(tone.freq, start);
        if (tone.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, tone.to), end);
        if (tone.vibrato) {
          const lfo = context.createOscillator();
          const depth = context.createGain();
          lfo.frequency.value = tone.vibrato;
          depth.gain.value = tone.freq * 0.04;
          lfo.connect(depth).connect(osc.frequency);
          lfo.start(start);
          lfo.stop(end);
        }
        source = osc;
      }
      source.connect(gain);
      source.start(start);
      source.stop(end + 0.02);
      source.onended = () => gain.disconnect();
    } catch {
      // Audio trouble must never stop the game.
    }
  }
}
