// Chooses and schedules the music, plays effects for game events, and runs the
// elevator motor hum.
import { musicFor, riding, type TrackId } from '../rules/music';
import type { Game, GameEvent } from '../rules/types';
import type { AudioEngine } from './engine';
import { SFX } from './sfx';
import { JINGLES, parseTrack, SONGS, type NoteEvent, type Song } from './songs';

const AHEAD = 0.18;

const hertz = (note: number): number => 440 * Math.pow(2, (note - 69) / 12);

interface Parsed {
  song: Song;
  voices: Array<{ name: 'p1' | 'p2' | 'tri' | 'noise'; events: NoteEvent[] }>;
  length: number;
  stepSeconds: number;
}

function parse(song: Song): Parsed {
  const voices = (['p1', 'p2', 'tri', 'noise'] as const).map((name) => ({ name, ...parseTrack(song[name]) }));
  return {
    song,
    voices,
    length: Math.max(...voices.map((v) => v.length)),
    stepSeconds: 60 / song.bpm / song.grid,
  };
}

export class AudioDirector {
  private track: TrackId | null = null;
  private playing: Parsed | null = null;
  private bus: GainNode | null = null;
  private nextStep = 0;
  private nextTime = 0;
  private hum: { osc: OscillatorNode; gain: GainNode } | null = null;
  private duckUntil = 0;
  private readonly cache = new Map<TrackId, Parsed>();
  private readonly engine: AudioEngine;

  constructor(engine: AudioEngine) {
    this.engine = engine;
  }

  handle(event: GameEvent): void {
    if (!this.engine.ready) return;
    if (event.type === 'sfx') {
      for (const tone of SFX[event.name]) this.engine.play(tone);
    } else if (event.type === 'jingle') {
      this.jingle(parse(JINGLES[event.name]));
    }
  }

  private jingle(p: Parsed): void {
    const context = this.engine.context!;
    const start = context.currentTime + 0.05;
    for (let step = 0; step < p.length; step++) this.scheduleStep(p, step, start + step * p.stepSeconds, this.engine.effects);
    this.duckUntil = start + p.length * p.stepSeconds;
  }

  private scheduleStep(p: Parsed, step: number, at: number, bus: GainNode): void {
    const { song } = p;
    for (const voice of p.voices) {
      for (const e of voice.events) {
        if (e.step !== step) continue;
        const length = e.length * p.stepSeconds;
        if (typeof e.note !== 'number') {
          const drum = { k: [500, 0.09, 0.3], s: [5000, 0.1, 0.17], h: [14000, 0.03, 0.07], c: [9000, 0.5, 0.15] }[e.note];
          this.engine.play({ voice: 'noise', freq: drum[0], length: drum[1], volume: drum[2] * song.volume, hold: 0.1 }, bus, at);
          if (e.note === 'k') this.engine.play({ voice: 'triangle', freq: 130, to: 45, length: 0.09, volume: 0.35 * song.volume }, bus, at);
          continue;
        }
        if (voice.name === 'tri') {
          this.engine.play({ voice: 'triangle', freq: hertz(e.note), length: length * 0.95, volume: 0.3 * song.volume, hold: 0.75 }, bus, at);
        } else {
          const second = voice.name === 'p2';
          this.engine.play({
            voice: 'pulse', freq: hertz(e.note), length: length * 0.95, volume: (second ? 0.065 : 0.12) * song.volume,
            duty: song.duty[second ? 1 : 0], hold: song.hold?.[second ? 1 : 0] ?? 0.65,
          }, bus, at);
        }
      }
    }
  }

  /** Keep the music matched to the game. Call once per rendered frame. */
  update(g: Game | null, override?: TrackId | null): void {
    const context = this.engine.context;
    if (!context || !this.engine.ready) return;
    const want = override !== undefined ? override : g ? musicFor(g) : null;
    if (want !== this.track) {
      this.track = want;
      // A fresh bus per track lets the old one fade without lingering notes.
      const old = this.bus;
      if (old) {
        old.gain.setTargetAtTime(0, context.currentTime, 0.03);
        setTimeout(() => old.disconnect(), 400);
      }
      this.bus = null;
      this.playing = null;
      if (want) {
        let p = this.cache.get(want);
        if (!p) this.cache.set(want, (p = parse(SONGS[want])));
        this.playing = p;
        this.bus = context.createGain();
        this.bus.connect(this.engine.music);
        this.nextStep = 0;
        this.nextTime = context.currentTime + 0.08;
      }
    }
    if (this.playing && this.bus) {
      const level = g?.overlay === 'pause' ? 0.28 : context.currentTime < this.duckUntil ? 0.15 : 1;
      this.bus.gain.setTargetAtTime(level, context.currentTime, 0.05);
      // After a stall (hidden tab) carry on from now instead of catching up.
      if (this.nextTime < context.currentTime - 0.2) this.nextTime = context.currentTime + 0.05;
      while (this.nextTime < context.currentTime + AHEAD) {
        this.scheduleStep(this.playing, this.nextStep, this.nextTime, this.bus);
        this.nextStep = (this.nextStep + 1) % this.playing.length;
        this.nextTime += this.playing.stepSeconds;
      }
    }
    this.updateHum(!!g && riding(g));
  }

  private updateHum(on: boolean): void {
    const context = this.engine.context!;
    if (!this.hum) {
      if (!on) return;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 58;
      gain.gain.value = 0;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 220;
      osc.connect(filter).connect(gain).connect(this.engine.effects);
      osc.start();
      this.hum = { osc, gain };
    }
    this.hum.gain.gain.setTargetAtTime(on ? 0.2 : 0, context.currentTime, 0.08);
  }
}
