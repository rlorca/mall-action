import type { MusicId } from '../game/game';
import type { Sfx } from '../game/run';
import { SONGS, freq, midi, parseNotes, type Env, type Note, type Wave } from './songs';

type Voice = Wave | 'noise' | 'buzz';
interface Playing { id: MusicId; gain: GainNode; start: number; stepS: number; length: number; loop: boolean; next: number; tracks: { wave: Wave; vol: number; env: Env; notes: Note[]; length: number }[]; drums: string }
const LOOKAHEAD = 0.15;
const LEVEL = 0.9;

/** Four NES-like voices (two pulses, triangle, noise) over Web Audio. Every method is safe with no audio at all. */
export class Audio {
  private ctx: AudioContext | null = null;
  private failed = false;
  private master!: GainNode;
  private music!: GainNode;
  private fx!: GainNode;
  private waves = new Map<Wave, PeriodicWave>();
  private noise!: AudioBuffer;
  private buzz!: AudioBuffer;
  private playing: Playing | null = null;
  private wanted: MusicId = 'none';
  private humGain: GainNode | null = null;
  private humOsc: OscillatorNode[] = [];
  private quiet = false;
  muted = false;

  /** Call from a user gesture. Starts the context, or gives up quietly. */
  unlock(): void {
    if (this.failed) return;
    if (this.ctx) {
      if (this.ctx.state === 'suspended' && !document.hidden) void this.ctx.resume().catch(() => undefined);
      return;
    }
    try {
      const ctx = new AudioContext();
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : LEVEL;
      const squash = ctx.createDynamicsCompressor();
      this.master.connect(squash).connect(ctx.destination);
      this.music = ctx.createGain();
      this.music.gain.value = 0.5;
      this.music.connect(this.master);
      this.fx = ctx.createGain();
      this.fx.gain.value = 0.7;
      this.fx.connect(this.master);
      for (const [name, duty] of [['p12', 0.125], ['p25', 0.25], ['p50', 0.5]] as const) this.waves.set(name, pulse(ctx, duty));
      this.waves.set('tri', triangle(ctx));
      this.noise = lfsr(ctx, 1);
      this.buzz = lfsr(ctx, 6);
      this.ctx = ctx;
      void ctx.resume().catch(() => undefined);
      document.addEventListener('visibilitychange', () => void (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => undefined));
      setInterval(() => this.schedule(), 40);
    } catch {
      this.failed = true;
    }
  }
  setMuted(m: boolean): void {
    this.muted = m;
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : LEVEL, this.ctx.currentTime, 0.01);
  }
  /** Call every frame with what should be playing. */
  update(id: MusicId, quiet: boolean, hum: boolean): void {
    this.wanted = id;
    if (!this.ctx) return;
    if (quiet !== this.quiet) {
      this.quiet = quiet;
      this.music.gain.setTargetAtTime(quiet ? 0.14 : 0.5, this.ctx.currentTime, 0.05);
    }
    if (this.playing?.id !== id && !(id === 'none' && !this.playing)) this.start(id);
    if (hum && !this.humGain) this.startHum();
    else if (!hum && this.humGain) {
      this.humGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      for (const o of this.humOsc) o.stop(this.ctx.currentTime + 0.3);
      this.humOsc = [];
      this.humGain = null;
    }
  }
  private startHum(): void {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.gain.setTargetAtTime(0.16, ctx.currentTime, 0.05);
    g.connect(this.fx);
    for (const f of [55, 82.5]) {
      const o = ctx.createOscillator();
      o.setPeriodicWave(this.waves.get('tri')!);
      o.frequency.value = f;
      o.connect(g);
      o.start();
      this.humOsc.push(o);
    }
    this.humGain = g;
  }
  private start(id: MusicId): void {
    const ctx = this.ctx!;
    if (this.playing) {
      const old = this.playing.gain;
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
      setTimeout(() => old.disconnect(), 300);
      this.playing = null;
    }
    if (id === 'none') return;
    const song = SONGS[id];
    const gain = ctx.createGain();
    gain.gain.value = song.vol;
    gain.connect(this.music);
    const tracks = song.channels.map((c) => ({ wave: c.wave, vol: c.vol, env: c.env, ...parseNotes(c.notes) }));
    this.playing = { id, gain, start: ctx.currentTime + 0.06, stepS: 15 / song.bpm, length: Math.max(...tracks.map((t) => t.length)), loop: song.loop, next: 0, tracks, drums: song.drums };
  }
  private schedule(): void {
    const ctx = this.ctx;
    const p = this.playing;
    if (!ctx || !p || ctx.state !== 'running' || this.wanted !== p.id) return;
    while (p.start + p.next * p.stepS < ctx.currentTime + LOOKAHEAD) {
      if (!p.loop && p.next >= p.length) return;
      const at = p.start + p.next * p.stepS;
      // After a long stall, skip ahead rather than playing the backlog at once.
      if (at > ctx.currentTime - 0.05)
        for (const t of p.tracks) {
          const s = p.next % t.length;
          for (const n of t.notes) if (n.step === s) this.tone(p.gain, t.wave, freq(n.midi), at, n.len * p.stepS, t.vol, t.env);
        }
      const d = p.drums[p.next % p.drums.length];
      if (at > ctx.currentTime - 0.05 && d !== '.') this.drum(p.gain, d!, at);
      p.next++;
    }
  }
  private drum(out: AudioNode, d: string, at: number): void {
    if (d === 'k') this.slide(out, 'tri', 150, 45, at, 0.11, 0.8);
    else if (d === 't') this.slide(out, 'tri', 220, 90, at, 0.12, 0.6);
    else if (d === 's') this.hit(out, 'noise', 0.9, at, 0.12, 0.34);
    else if (d === 'c') this.hit(out, 'noise', 1.4, at, 0.07, 0.24);
    else if (d === 'h') this.hit(out, 'noise', 3, at, 0.03, 0.14);
    else if (d === 'o') this.hit(out, 'noise', 3, at, 0.11, 0.13);
  }
  private tone(out: AudioNode, wave: Wave, f: number, at: number, dur: number, vol: number, env: Env, to = f): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.setPeriodicWave(this.waves.get(wave)!);
    o.frequency.setValueAtTime(f, at);
    if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + dur);
    const g = ctx.createGain();
    const v = vol * (wave === 'tri' ? 0.6 : 0.3);
    let end = at + dur;
    if (env === 'pad') {
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(v, at + Math.min(0.4, dur * 0.35));
      g.gain.linearRampToValueAtTime(0, (end = at + dur * 1.15));
    } else if (env === 'bell') {
      g.gain.setValueAtTime(v, at);
      g.gain.exponentialRampToValueAtTime(0.0008, (end = at + Math.max(0.5, dur * 1.8)));
    } else if (env === 'pluck') {
      g.gain.setValueAtTime(v, at);
      g.gain.setTargetAtTime(0, at + Math.min(0.02, dur * 0.3), Math.max(0.03, dur * 0.35));
      end = at + dur * 1.1;
    } else {
      g.gain.setValueAtTime(v, at);
      g.gain.linearRampToValueAtTime(v * 0.6, at + dur * 0.8);
      g.gain.linearRampToValueAtTime(0, at + dur * 0.97);
      if (dur > 0.35) {
        // Late vibrato, the lead player's one luxury.
        const lfo = ctx.createOscillator();
        const depth = ctx.createGain();
        lfo.frequency.value = 6;
        depth.gain.setValueAtTime(0, at);
        depth.gain.linearRampToValueAtTime(f * 0.008, at + 0.3);
        lfo.connect(depth).connect(o.frequency);
        lfo.start(at);
        lfo.stop(end + 0.02);
      }
    }
    o.connect(g).connect(out);
    o.start(at);
    o.stop(end + 0.02);
  }
  private slide(out: AudioNode, wave: Wave, a: number, b: number, at: number, dur: number, vol: number): void {
    this.tone(out, wave, a, at, dur, vol, 'pluck', b);
  }
  private hit(out: AudioNode, v: 'noise' | 'buzz', rate: number, at: number, dur: number, vol: number): void {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = v === 'noise' ? this.noise : this.buzz;
    s.loop = true;
    s.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
    s.connect(g).connect(out);
    s.start(at, (at * 7) % 0.5);
    s.stop(at + dur + 0.02);
  }
  /** Notes with frame offsets, such as the studio jingle. */
  notes(list: readonly { at: number; note: string; frames: number; voice: 'lead' | 'harmony' | 'bass' }[]): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.02;
    for (const n of list) this.tone(this.fx, n.voice === 'bass' ? 'tri' : 'p25', freq(midi(n.note)), t + n.at / 60, n.frames / 60, n.voice === 'lead' ? 0.6 : 0.4, 'hold');
  }
  sfx(id: Sfx): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    for (const [v, a, b, at, dur, vol] of EFFECTS[id]) {
      if (v === 'noise' || v === 'buzz') this.hit(this.fx, v, a, t + at, dur, vol);
      else this.slide(this.fx, v, a, b, t + at, dur, vol);
    }
  }
}

/** [voice, from Hz (or noise rate), to Hz, start s, length s, volume] */
type Blip = readonly [Voice, number, number, number, number, number];
const run = (v: Wave, notes: string, each: number, vol: number, last = each): Blip[] =>
  notes.split(' ').map((n, i, all) => [v, freq(midi(n)), freq(midi(n)), i * each, i === all.length - 1 ? last : each, vol] as const);
export const EFFECTS: Record<Sfx, readonly Blip[]> = {
  shot: [['p25', 1200, 180, 0, 0.1, 0.55], ['noise', 1.6, 0, 0, 0.05, 0.3]],
  enemyShot: [['p50', 620, 110, 0, 0.14, 0.5], ['noise', 0.9, 0, 0, 0.06, 0.25]],
  jump: [['p50', 220, 620, 0, 0.16, 0.4]],
  ding: [['p50', 1319, 1319, 0, 0.35, 0.45], ['p50', 1047, 1047, 0.16, 0.5, 0.4]],
  crush: [['noise', 0.4, 0, 0, 0.35, 0.8], ['tri', 140, 30, 0, 0.3, 0.9], ['buzz', 0.6, 0, 0.05, 0.2, 0.4]],
  lampFall: [['p25', 1400, 260, 0, 0.32, 0.35]],
  glass: [['noise', 3.2, 0, 0, 0.18, 0.5], ['p12', 3100, 2300, 0.02, 0.1, 0.3], ['p12', 2600, 1900, 0.08, 0.12, 0.25]],
  tick: [['p12', 900, 900, 0, 0.025, 0.35]],
  fanfare: [...run('p25', 'G4 C5 E5 G5 E5 G5 C6', 0.09, 0.6, 0.5), ...run('p50', 'E4 G4 C5 E5 C5 E5 G5', 0.09, 0.35, 0.5), ['tri', 131, 131, 0.54, 0.5, 0.7]],
  powerup: run('p25', 'C5 E5 G5 C6 G5 C6 E6', 0.055, 0.5, 0.2),
  itemGet: [...run('p25', 'A4 B4 C#5 D5 E5 F#5 G#5 A5', 0.08, 0.5, 0.8), ...run('p50', 'C#4 D4 E4 F#4 G#4 A4 B4 C#5', 0.08, 0.3, 0.8), ['tri', 110, 110, 0.56, 0.8, 0.7]],
  extraLife: run('p50', 'E5 G5 E6 C6 D6 G6', 0.075, 0.5, 0.25),
  hurt: [['p50', 440, 110, 0, 0.18, 0.5], ['buzz', 1, 0, 0, 0.12, 0.35]],
  death: [['p25', 880, 440, 0, 0.14, 0.55], ['p25', 660, 330, 0.14, 0.14, 0.55], ['p25', 494, 220, 0.28, 0.16, 0.55], ['p50', 330, 60, 0.44, 0.5, 0.55], ['noise', 0.5, 0, 0.44, 0.3, 0.4]],
  door: [['noise', 0.7, 0, 0, 0.06, 0.4], ['tri', 170, 110, 0.03, 0.09, 0.7], ['noise', 0.5, 0, 0.12, 0.07, 0.35]],
  blip: [['p25', 740, 740, 0, 0.03, 0.32]],
  whistle: [['p50', 2300, 2500, 0, 0.09, 0.4], ['p50', 2200, 2500, 0.1, 0.09, 0.4], ['p50', 2300, 2600, 0.22, 0.3, 0.45]],
  ping: [['p12', 2637, 2637, 0, 0.16, 0.45], ['p12', 3520, 3520, 0.02, 0.12, 0.3]],
  coin: [['p50', 988, 988, 0, 0.06, 0.45], ['p50', 1319, 1319, 0.06, 0.26, 0.45]],
  zip: [['p12', 320, 1500, 0, 1.4, 0.28], ['noise', 2.4, 0, 0, 1.3, 0.12]],
  slide: [['p12', 1300, 300, 0, 0.45, 0.35]],
  thud: [['tri', 130, 40, 0, 0.14, 1], ['noise', 0.35, 0, 0, 0.1, 0.45]],
  chime: [['p50', 784, 784, 0, 0.4, 0.4], ['p50', 659, 659, 0.3, 0.4, 0.4], ['p50', 523, 523, 0.6, 0.7, 0.4]],
  smoke: [['noise', 0.6, 0, 0, 0.5, 0.5], ['p50', 300, 80, 0, 0.3, 0.3]],
  shriek: [['p25', 1100, 1900, 0, 0.12, 0.6], ['p25', 1900, 1500, 0.12, 0.35, 0.6]],
  buzzer: [['p50', 116, 116, 0, 0.16, 0.55], ['p50', 110, 110, 0.2, 0.28, 0.55]],
  pause: run('p25', 'E5 C5 E5 C5', 0.05, 0.4),
  nothing: [['p50', 260, 180, 0, 0.12, 0.35], ['p50', 180, 120, 0.12, 0.16, 0.35]],
  camera: [['noise', 2.6, 0, 0, 0.03, 0.5], ['noise', 1.4, 0, 0.07, 0.05, 0.4], ['p12', 1760, 2637, 0.12, 0.2, 0.25]],
  countdown: [['p50', 660, 660, 0, 0.12, 0.5]],
  spyDown: [['p25', 520, 130, 0, 0.22, 0.5], ['noise', 0.8, 0, 0, 0.08, 0.35]],
  shutter: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => ['buzz', 0.5 + (i % 3) * 0.1, 0, i * 0.16, 0.12, 0.35] as const),
  engine: [['buzz', 0.3, 0, 0, 0.5, 0.5], ['tri', 50, 120, 0.4, 0.9, 1], ['buzz', 0.5, 0, 0.5, 0.8, 0.35]],
  toy: [['p12', 1568, 1568, 0, 0.04, 0.4], ['p12', 1175, 1175, 0.07, 0.04, 0.4], ['p12', 1568, 1568, 0.14, 0.04, 0.4]],
  secret: run('p25', 'G5 F#5 D#5 A4 G#4 E5 G#5 C6', 0.09, 0.5, 0.3),
  start: run('p25', 'C5 G5 C6', 0.07, 0.5, 0.3),
  alarm: [0, 1, 2].flatMap((i) => [['p50', 600, 1100, i * 0.5, 0.25, 0.5], ['p50', 1100, 600, i * 0.5 + 0.25, 0.25, 0.5]] as Blip[]),
};

function pulse(ctx: AudioContext, duty: number): PeriodicWave {
  const n = 48;
  const real = new Float32Array(n);
  const imag = new Float32Array(n);
  for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
  return ctx.createPeriodicWave(real, imag, { disableNormalization: true });
}
/** The NES triangle has 16 volume steps, which adds a little buzz on top. */
function triangle(ctx: AudioContext): PeriodicWave {
  const n = 40;
  const real = new Float32Array(n);
  const imag = new Float32Array(n);
  for (let k = 1; k < n; k++) {
    let s = 0;
    for (let i = 0; i < 32; i++) s += ((i < 16 ? i : 31 - i) / 7.5 - 1) * Math.cos((2 * Math.PI * k * (i + 0.5)) / 32);
    real[k] = (s / 16) * (Math.sin((Math.PI * k) / 32) / ((Math.PI * k) / 32));
  }
  return ctx.createPeriodicWave(real, imag, { disableNormalization: true });
}
/** The console's 15-bit shift register; tap 6 gives the short metallic loop. */
function lfsr(ctx: AudioContext, tap: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let r = 1;
  const hold = Math.max(1, Math.round(ctx.sampleRate / 16000));
  for (let i = 0; i < len; i++) {
    if (i % hold === 0) r = (r >> 1) | (((r ^ (r >> tap)) & 1) << 14);
    d[i] = r & 1 ? 0.6 : -0.6;
  }
  return buf;
}
