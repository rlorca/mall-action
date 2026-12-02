/**
 * Song compilation and the lookahead scheduler, both pure (no Web Audio) so Node tests can drive them
 * with a fake clock. The engine feeds `pump()` with AudioContext.currentTime.
 */

import { parseMML, TICKS_PER_BEAT, type NoteEvent, type ParsedChannel } from './mml';

/** Channel order: pulse 1, pulse 2, triangle, noise. */
export const CHANNEL_NAMES = ['pulse1', 'pulse2', 'triangle', 'noise'] as const;
export type ChannelIndex = 0 | 1 | 2 | 3;

export interface SongDef {
  /** display name, e.g. for a sound test */
  name: string;
  bpm: number;
  /** music-bus gain for this track, 0..1 */
  volume: number;
  loop: boolean;
  /** MML for [pulse1, pulse2, triangle, noise] */
  channels: readonly [string, string, string, string];
}

export interface SeqEvent {
  tick: number;
  ch: ChannelIndex;
  note: NoteEvent;
}

export interface CompiledSong {
  def: SongDef;
  channels: ParsedChannel[];
  /** all channels merged and sorted by tick */
  events: SeqEvent[];
  totalTicks: number;
  secPerTick: number;
  /** seconds for one pass */
  duration: number;
}

const CHANNEL_DEFAULTS = [
  { octave: 4, length: 4, vol: 12, duty: 2, gate: 7 },
  { octave: 4, length: 4, vol: 10, duty: 1, gate: 7 },
  { octave: 3, length: 4, vol: 15, duty: 2, gate: 7 },
  { octave: 4, length: 8, vol: 10, duty: 0, gate: 8 },
];

export function compileSong(def: SongDef): CompiledSong {
  const channels = def.channels.map((src, i) => parseMML(src, CHANNEL_DEFAULTS[i]));
  const events: SeqEvent[] = [];
  channels.forEach((c, ch) => {
    for (const note of c.events) events.push({ tick: note.tick, ch: ch as ChannelIndex, note });
  });
  events.sort((a, b) => a.tick - b.tick || a.ch - b.ch);
  const totalTicks = Math.max(1, ...channels.map((c) => c.totalTicks));
  const secPerTick = 60 / def.bpm / TICKS_PER_BEAT;
  return { def, channels, events, totalTicks, secPerTick, duration: totalTicks * secPerTick };
}

const cache = new Map<SongDef, CompiledSong>();
export function compileCached(def: SongDef): CompiledSong {
  let c = cache.get(def);
  if (!c) {
    c = compileSong(def);
    cache.set(def, c);
  }
  return c;
}

export type EmitFn = (e: SeqEvent, time: number, song: CompiledSong) => void;

/**
 * Walks a compiled song on an absolute clock. Call `pump(now, horizon)` often; it emits every event whose
 * start time is before `horizon`, looping seamlessly (the loop point is computed from the start time, so
 * there is no drift). If the caller fell behind (tab throttled, context suspended) the timeline is shifted
 * forward instead of emitting a burst of stale notes.
 */
export class Sequencer {
  private cursor = 0;
  private iteration = 0;
  private start: number;
  done = false;

  constructor(readonly song: CompiledSong, startTime: number) {
    this.start = startTime;
  }

  /** Absolute end of a non-looping song (or of the current pass of a looping one). */
  get endTime(): number {
    return this.start + (this.iteration + 1) * this.song.duration;
  }

  pump(now: number, horizon: number, emit: EmitFn): number {
    const { events, totalTicks, secPerTick } = this.song;
    const loop = this.song.def.loop;
    let emitted = 0;
    if (events.length === 0) {
      if (!loop) this.done = true;
      return 0;
    }
    for (let guard = 0; guard < 8192 && !this.done; guard++) {
      if (this.cursor >= events.length) {
        if (!loop) {
          this.done = true;
          break;
        }
        this.cursor = 0;
        this.iteration++;
      }
      const e = events[this.cursor];
      let t = this.start + (this.iteration * totalTicks + e.tick) * secPerTick;
      if (t >= horizon) break;
      if (t < now) {
        const shift = now + 0.02 - t;
        this.start += shift;
        t += shift;
      }
      emit(e, t, this.song);
      emitted++;
      this.cursor++;
    }
    return emitted;
  }
}
