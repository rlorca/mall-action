/**
 * Web Audio playback imitating the NES: two pulse waves, a triangle and noise.
 * Silent until unlock() is called from a user gesture; every failure is swallowed
 * so the game runs fine without sound.
 */
import { freq, parseTrack, SONGS, type NoteEvent, type Song, type Track } from './songs';
import { SFX, type Layer, type Voice } from './sfx';
import { playSplashJingle } from '../splash/jingle';
import type { SfxName } from '../game/events';
import type { MusicName } from '../game/music';

const LOOKAHEAD = 0.15;
const MASTER = 0.55;

interface Playing {
  name: MusicName;
  song: Song;
  tracks: { voice: 'p1' | 'p2' | 'tri' | 'noise'; track: Track; byStep: Map<number, NoteEvent[]> }[];
  steps: number;
  step: number;
  nextAt: number;
  out: GainNode;
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private waves!: Record<'p12' | 'p25' | 'p50' | 'tri', PeriodicWave>;
  private noise!: AudioBuffer;
  private playing: Playing | null = null;
  private wanted: MusicName | null = null;
  private humNodes: { osc: OscillatorNode; gain: GainNode } | null = null;
  private muted = false;
  private ducked = false;
  private failed = false;

  /** Call from a key, pointer or gamepad press. Safe to call repeatedly. */
  unlock(): void {
    if (this.failed) return;
    try {
      if (!this.ctx) this.create();
      if (this.ctx!.state === 'suspended') void this.ctx!.resume().catch(() => {});
    } catch {
      this.failed = true;
      this.ctx = null;
    }
  }

  get ready(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  private create(): void {
    const ctx = new AudioContext();
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : MASTER;
    this.master.connect(ctx.destination);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.55;
    this.musicBus.connect(this.master);
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.7;
    this.sfxBus.connect(this.master);

    const pulse = (duty: number) => {
      const n = 40;
      const re = new Float32Array(n);
      const im = new Float32Array(n);
      for (let k = 1; k < n; k++) {
        re[k] = Math.sin(2 * Math.PI * k * duty) / (Math.PI * k);
        im[k] = (1 - Math.cos(2 * Math.PI * k * duty)) / (Math.PI * k);
      }
      return ctx.createPeriodicWave(re, im);
    };
    // The NES triangle is a 4-bit staircase, not a smooth ramp.
    const stair = () => {
      const samples = Array.from({ length: 32 }, (_, i) => (i < 16 ? 15 - i : i - 16) / 7.5 - 1);
      const n = 32;
      const re = new Float32Array(n);
      const im = new Float32Array(n);
      for (let k = 1; k < n; k++) {
        for (let i = 0; i < 32; i++) {
          re[k]! += (samples[i]! * Math.cos((2 * Math.PI * k * i) / 32)) / 16;
          im[k]! += (samples[i]! * Math.sin((2 * Math.PI * k * i) / 32)) / 16;
        }
      }
      return ctx.createPeriodicWave(re, im);
    };
    this.waves = { p12: pulse(0.125), p25: pulse(0.25), p50: pulse(0.5), tri: stair() };

    // NES-style noise from a 15-bit shift register.
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lfsr = 1;
    let value = 1;
    for (let i = 0; i < data.length; i++) {
      if (i % 8 === 0) {
        const bit = (lfsr ^ (lfsr >> 1)) & 1;
        lfsr = (lfsr >> 1) | (bit << 14);
        value = lfsr & 1 ? 1 : -1;
      }
      data[i] = value * 0.8;
    }
    this.noise = buffer;
    this.ctx = ctx;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx) this.master.gain.value = muted ? 0 : MASTER;
  }

  /** Turn the music down while paused. */
  duck(on: boolean): void {
    if (this.ducked === on) return;
    this.ducked = on;
    if (this.ctx) this.musicBus.gain.value = on ? 0.15 : 0.55;
  }

  music(name: MusicName | null): void {
    this.wanted = name;
  }

  private startSong(name: MusicName): void {
    const ctx = this.ctx!;
    const song = SONGS[name];
    const out = ctx.createGain();
    out.gain.value = song.volume;
    out.connect(this.musicBus);
    const tracks: Playing['tracks'] = [];
    for (const voice of ['p1', 'p2', 'tri', 'noise'] as const) {
      const text = song[voice];
      if (!text) continue;
      const track = parseTrack(text, voice === 'noise');
      const byStep = new Map<number, NoteEvent[]>();
      for (const n of track.notes) byStep.set(n.at, [...(byStep.get(n.at) ?? []), n]);
      tracks.push({ voice, track, byStep });
    }
    this.playing = {
      name, song, tracks, out, step: 0, nextAt: ctx.currentTime + 0.05,
      steps: Math.max(...tracks.map((t) => t.track.steps)),
    };
  }

  private stopSong(): void {
    if (!this.playing) return;
    this.playing.out.gain.value = 0;
    this.playing.out.disconnect();
    this.playing = null;
  }

  private tone(wave: PeriodicWave, from: number, to: number, at: number, len: number, vol: number, out: AudioNode): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(from, at);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, at + len);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(vol, at + 0.004);
    gain.gain.linearRampToValueAtTime(vol * 0.7, at + len * 0.8);
    gain.gain.linearRampToValueAtTime(0, at + len);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + len + 0.02);
  }

  private burst(rate: number, toRate: number, at: number, len: number, vol: number, out: AudioNode): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    src.playbackRate.setValueAtTime(rate, at);
    src.playbackRate.exponentialRampToValueAtTime(toRate, at + len);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + len);
    src.connect(gain).connect(out);
    src.start(at);
    src.stop(at + len + 0.02);
  }

  private playNote(p: Playing, voice: 'p1' | 'p2' | 'tri' | 'noise', n: NoteEvent, at: number): void {
    if (voice === 'noise') {
      const [rate, len, vol] = n.note === 'k' ? [0.12, 0.09, 0.5] : n.note === 's' ? [0.7, 0.11, 0.26] : [2.4, 0.035, 0.12];
      this.burst(rate, rate * 0.6, at, len, vol, p.out);
      return;
    }
    const f = freq(n.note as number);
    const len = n.len * p.song.step * 0.95;
    if (voice === 'tri') this.tone(this.waves.tri, f, f, at, len, 0.42, p.out);
    else {
      const duty = (voice === 'p1' ? p.song.duty1 : p.song.duty2) ?? 0.5;
      const wave = duty === 0.125 ? this.waves.p12 : duty === 0.25 ? this.waves.p25 : this.waves.p50;
      this.tone(wave, f, f, at, len, voice === 'p1' ? 0.17 : 0.1, p.out);
    }
  }

  /** Call once per rendered frame: schedules whatever is due soon. */
  update(): void {
    if (!this.ctx || !this.ready) return;
    try {
      if ((this.playing?.name ?? null) !== this.wanted) {
        this.stopSong();
        if (this.wanted) this.startSong(this.wanted);
      }
      const p = this.playing;
      if (!p) return;
      // Recover after the tab was hidden.
      if (p.nextAt < this.ctx.currentTime - 0.2) p.nextAt = this.ctx.currentTime + 0.05;
      while (p.nextAt < this.ctx.currentTime + LOOKAHEAD) {
        if (p.step >= p.steps) {
          if (!p.song.loop) return;
          p.step = 0;
        }
        for (const t of p.tracks) {
          for (const n of t.byStep.get(p.step) ?? []) this.playNote(p, t.voice, n, p.nextAt);
        }
        p.step++;
        p.nextAt += p.song.step;
      }
    } catch {
      this.playing = null;
    }
  }

  private layer(l: Layer, start: number): void {
    const at = start + l.at;
    if (l.voice === 'noise') this.burst(l.f[0] / 1000, l.f[1] / 1000, at, l.len, l.vol, this.sfxBus);
    else this.tone(this.waves[l.voice as Exclude<Voice, 'noise'>], l.f[0], l.f[1], at, l.len, l.vol * 0.45, this.sfxBus);
  }

  sfx(name: SfxName): void {
    if (!this.ctx || !this.ready) return;
    try {
      const start = this.ctx.currentTime + 0.005;
      for (const l of SFX[name]) this.layer(l, start);
    } catch {
      /* sound is optional */
    }
  }

  splashJingle(): void {
    if (!this.ctx || !this.ready) return;
    try {
      playSplashJingle(this.ctx, this.sfxBus);
    } catch {
      /* sound is optional */
    }
  }

  /** The low motor hum while riding a car. */
  hum(on: boolean): void {
    if (!this.ctx || !this.ready) return;
    if (on === (this.humNodes !== null)) return;
    try {
      if (on) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.setPeriodicWave(this.waves.tri);
        osc.frequency.value = 58;
        gain.gain.value = 0.3;
        osc.connect(gain).connect(this.sfxBus);
        osc.start();
        this.humNodes = { osc, gain };
      } else {
        this.humNodes!.osc.stop();
        this.humNodes!.gain.disconnect();
        this.humNodes = null;
      }
    } catch {
      this.humNodes = null;
    }
  }
}
