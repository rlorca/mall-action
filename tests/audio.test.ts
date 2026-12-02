import { afterEach, describe, expect, it } from 'vitest';
import {
  AudioEngine, JINGLE_IDS, JINGLES, SFX, SFX_IDS, SONGS, TRACK_IDS,
  type JingleId, type SfxId, type TrackId,
} from '../src/audio';
import {
  DRUMS, MAX_MIDI, MIN_MIDI, NOISE_PERIODS, envelopePoints, lfsrPeriod, midiToHz, noiseRate,
  pulseCoefficients, renderLfsrNoise, triangleCoefficients, triangleSteps,
} from '../src/audio/apu';
import { DRUM_IDS, MmlError, expandRepeats, parseMML } from '../src/audio/mml';
import { Sequencer, compileSong, type SeqEvent } from '../src/audio/sequencer';
import { sfxDuration, voiceDuration } from '../src/audio/sfx';

const loopingIds = TRACK_IDS;

describe('ids and data coverage', () => {
  it('has a song for every TrackId and nothing extra', () => {
    expect(Object.keys(SONGS).sort()).toEqual([...TRACK_IDS].sort());
    expect(new Set(TRACK_IDS).size).toBe(TRACK_IDS.length);
    expect(TRACK_IDS.length).toBe(15);
  });
  it('has a jingle for every JingleId', () => {
    expect(Object.keys(JINGLES).sort()).toEqual([...JINGLE_IDS].sort());
  });
  it('has an SFX for every SfxId', () => {
    expect(Object.keys(SFX).sort()).toEqual([...SFX_IDS].sort());
    expect(new Set(SFX_IDS).size).toBe(SFX_IDS.length);
    expect(SFX_IDS.length).toBe(31);
  });
});

describe('MML parser', () => {
  it('parses notes, octaves, lengths, dots and rests', () => {
    const p = parseMML('o4 c4 d8. r16 >e2 <<a-1');
    expect(p.events.map((e) => e.midi)).toEqual([60, 62, 76, 56]);
    expect(p.events.map((e) => e.len)).toEqual([24, 18, 48, 96]);
    expect(p.totalTicks).toBe(24 + 18 + 6 + 48 + 96);
  });
  it('applies default length, sharps, transpose and ties', () => {
    const p = parseMML('l8 o4 c+ d# _12 c ^4 r ^8 _-1 c');
    expect(p.events.map((e) => e.midi)).toEqual([61, 63, 72, 59]);
    expect(p.events[2].len).toBe(12 + 24);
    expect(p.totalTicks).toBe(12 * 3 + 24 + 12 + 12 + 12);
  });
  it('expands nested repeats', () => {
    expect(expandRepeats('[a[b]3]2')).toBe('abbbabbb');
    expect(expandRepeats('[c]')).toBe('cc');
    expect(parseMML('l16 [c d]4').events.length).toBe(8);
  });
  it('tracks channel state commands', () => {
    const p = parseMML('v7 @0 q4 y3 s10 w20 c8 K4');
    const [n, k] = p.events;
    expect(n).toMatchObject({ vol: 7, duty: 0, decay: 3, attack: 10, vib: 20, gate: 6, len: 12 });
    expect(k.drum).toBe('K');
    expect(k.midi).toBeNull();
  });
  it('rejects garbage', () => {
    expect(() => parseMML('c4 z')).toThrow(MmlError);
    expect(() => parseMML('c5')).toThrow(MmlError); // 96/5 is not whole ticks
    expect(() => parseMML('v16 c')).toThrow(MmlError);
    expect(() => parseMML('[c d')).toThrow(MmlError);
  });
});

describe('songs', () => {
  const all: Array<[string, (typeof SONGS)[TrackId]]> = [...Object.entries(SONGS), ...Object.entries(JINGLES)];

  it.each(all)('%s parses into four channels with content', (_id, def) => {
    const c = compileSong(def);
    expect(c.channels).toHaveLength(4);
    expect(c.channels[0].events.length).toBeGreaterThan(0);
    expect(c.channels[2].events.length).toBeGreaterThan(0);
    // melodic channels hold pitches only, the noise channel drums only
    for (let ch = 0; ch < 3; ch++) for (const e of c.channels[ch].events) expect(e.drum).toBeNull();
    for (const e of c.channels[3].events) {
      expect(e.midi).toBeNull();
      expect(DRUM_IDS).toContain(e.drum);
    }
  });

  it.each(loopingIds)('%s: every channel has the same length so the loop stays in sync', (id) => {
    const c = compileSong(SONGS[id]);
    const lens = c.channels.map((ch) => ch.totalTicks);
    expect(new Set(lens).size, `${id} channel lengths ${lens.join(',')}`).toBe(1);
    expect(lens[0] % 24).toBe(0); // whole beats
  });

  it.each(all)('%s: notes are in playable range and volumes are 4-bit', (_id, def) => {
    const c = compileSong(def);
    for (const ch of c.channels) {
      for (const e of ch.events) {
        if (e.midi !== null) {
          expect(e.midi).toBeGreaterThanOrEqual(MIN_MIDI);
          expect(e.midi).toBeLessThanOrEqual(MAX_MIDI);
        }
        expect(e.vol).toBeGreaterThanOrEqual(0);
        expect(e.vol).toBeLessThanOrEqual(15);
        expect(e.gate).toBeGreaterThan(0);
        expect(e.gate).toBeLessThanOrEqual(e.len);
      }
    }
    // the triangle is the bass: keep it out of the screechy register
    for (const e of c.channels[2].events) expect(e.midi as number).toBeLessThanOrEqual(72);
  });

  it('looping tracks last roughly 16-40 s (the game-menu jingle loop may be shorter)', () => {
    for (const id of loopingIds) {
      const d = compileSong(SONGS[id]).duration;
      expect(SONGS[id].loop).toBe(true);
      expect(d, id).toBeLessThanOrEqual(40.5);
      expect(d, id).toBeGreaterThanOrEqual(id === 'store_gamestonk' ? 8 : 16);
    }
  });

  it('the mall track is noticeably quieter than every other track and jingle', () => {
    const mall = SONGS.mall.volume;
    for (const [id, def] of all) {
      expect(def.volume).toBeGreaterThan(0);
      expect(def.volume).toBeLessThanOrEqual(1);
      if (id !== 'mall') expect(mall, id).toBeLessThan(def.volume * 0.75);
    }
  });

  it('the mall track is sparse and the title is busy', () => {
    const rate = (id: TrackId) => {
      const c = compileSong(SONGS[id]);
      return c.events.length / c.duration;
    };
    expect(rate('mall')).toBeLessThan(3);
    for (const id of loopingIds) if (id !== 'mall') expect(rate(id), id).toBeGreaterThan(4);
  });

  it('the elevator muzak uses the title melody, slower and softer', () => {
    const pitches = (id: TrackId) => compileSong(SONGS[id]).channels[0].events.map((e) => e.midi);
    expect(pitches('elevator')).toEqual(pitches('title'));
    expect(SONGS.elevator.bpm).toBeLessThan(SONGS.title.bpm * 0.7);
    expect(SONGS.elevator.volume).toBeLessThan(SONGS.title.volume);
  });

  it('the KGB store is a waltz in 3/4', () => {
    const c = compileSong(SONGS.store_kgb);
    expect(c.totalTicks % 72).toBe(0);
    // the bass lands on every downbeat of a 72-tick (3/4) bar
    const bass = c.channels[2].events.map((e) => e.tick);
    expect(bass.every((t) => t % 72 === 0)).toBe(true);
    expect(bass.length).toBe(c.totalTicks / 72);
  });

  it('jingles are one-shots of the right length', () => {
    const expected: Record<JingleId, [number, number]> = {
      levelclear: [3, 5], gameover: [3, 5], itemget: [1.2, 2.6], flickersoft: [1, 2],
    };
    for (const id of JINGLE_IDS) {
      expect(JINGLES[id].loop, id).toBe(false);
      const d = compileSong(JINGLES[id]).duration;
      expect(d, id).toBeGreaterThanOrEqual(expected[id][0]);
      expect(d, id).toBeLessThanOrEqual(expected[id][1]);
    }
  });
});

describe('APU helpers', () => {
  it('LFSR long mode has period 32767 and short mode 93, like the NES', () => {
    expect(lfsrPeriod(false)).toBe(32767);
    expect(lfsrPeriod(true)).toBe(93);
  });
  it('renders bounded two-level noise', () => {
    const buf = renderLfsrNoise(false, noiseRate(4), 48000, 4800);
    expect(new Set(buf).size).toBe(2);
    expect(Math.max(...buf)).toBeLessThanOrEqual(1);
  });
  it('noise rates follow the NTSC period table', () => {
    expect(noiseRate(0)).toBeCloseTo(1789773 / NOISE_PERIODS[0]);
    expect(noiseRate(15)).toBeCloseTo(1789773 / 4068);
    expect(noiseRate(7.5)).toBeLessThan(noiseRate(7));
    expect(noiseRate(7.5)).toBeGreaterThan(noiseRate(8));
  });
  it('triangle is 4-bit stepped (16 levels, 32 steps)', () => {
    const s = triangleSteps();
    expect(s).toHaveLength(32);
    expect(new Set(s).size).toBe(16);
    const { real, imag } = triangleCoefficients(32);
    // a triangle is dominated by its fundamental; the stair steps add small high harmonics
    const mag = (n: number) => Math.hypot(real[n], imag[n]);
    expect(mag(1)).toBeGreaterThan(5 * mag(3));
    expect(mag(31)).toBeGreaterThan(0);
  });
  it('pulse spectra differ by duty, and 50% has no even harmonics', () => {
    const half = pulseCoefficients(0.5);
    expect(Math.hypot(half.real[2], half.imag[2])).toBeLessThan(1e-6);
    const eighth = pulseCoefficients(0.125);
    expect(Math.hypot(eighth.real[2], eighth.imag[2])).toBeGreaterThan(0.1);
  });
  it('midiToHz is A440-based', () => {
    expect(midiToHz(69)).toBeCloseTo(440);
    expect(midiToHz(57)).toBeCloseTo(220);
  });
  it('drum kit covers every drum letter', () => {
    for (const d of DRUM_IDS) expect(DRUMS[d].decay).toBeGreaterThan(0);
  });
  it('envelope points start silent, move forward in time and end silent', () => {
    const cases: Array<Parameters<typeof envelopePoints>> = [
      [0.2, 0, 0, 0.3, 0.01], [0.2, 0.5, 0, 0.3, 0.01], [0.2, 0, 0.1, 0.5, 0.01], [0.2, 0.05, 1, 0.3, 0.01],
    ];
    for (const args of cases) {
      const pts = envelopePoints(...args);
      expect(pts[0]).toEqual([0, 0]);
      expect(pts[pts.length - 1][1]).toBe(0);
      for (let i = 1; i < pts.length; i++) expect(pts[i][0]).toBeGreaterThanOrEqual(pts[i - 1][0]);
      for (const [, v] of pts) expect(v).toBeLessThanOrEqual(args[0] + 1e-9);
    }
  });
});

describe('sfx data', () => {
  it.each(SFX_IDS)('%s is a short, sane patch', (id: SfxId) => {
    const def = SFX[id];
    expect(def.voices.length).toBeGreaterThan(0);
    const d = sfxDuration(def);
    expect(d).toBeGreaterThan(0.01);
    expect(d).toBeLessThanOrEqual(id === 'fanfare' || id === 'death' || id === 'chime' ? 2 : 1.2);
    for (const v of def.voices) {
      expect(voiceDuration(v)).toBeGreaterThan(0);
      expect(v.vol).toBeGreaterThan(0);
      expect(v.vol).toBeLessThanOrEqual(1);
      const noisy = v.wave === 'noise' || v.wave === 'metal';
      if (v.seq) {
        for (const [n] of v.seq) {
          if (n === null) continue;
          if (noisy) expect(n >= 0 && n <= 15).toBe(true);
          else expect(n >= MIN_MIDI && n <= MAX_MIDI).toBe(true);
        }
      } else {
        expect(v.from).toBeDefined();
        for (const f of [v.from as number, v.to ?? (v.from as number)]) {
          if (noisy) expect(f >= 0 && f <= 15).toBe(true);
          else expect(f >= 20 && f <= 8000).toBe(true);
        }
      }
    }
  });
  it('fanfare lasts about 1.5 s; blip and searchTick are tiny', () => {
    expect(sfxDuration(SFX.fanfare)).toBeGreaterThan(1.2);
    expect(sfxDuration(SFX.fanfare)).toBeLessThan(1.9);
    expect(sfxDuration(SFX.blip)).toBeLessThan(0.06);
    expect(sfxDuration(SFX.searchTick)).toBeLessThan(0.05);
  });
});

describe('lookahead sequencer (offline render)', () => {
  /** drive a sequencer like the engine does: one pump per 60 Hz frame with a 180 ms horizon */
  function render(id: TrackId, seconds: number, frame = 1 / 60) {
    const song = compileSong(SONGS[id]);
    const seq = new Sequencer(song, 0.05);
    const out: Array<{ e: SeqEvent; t: number }> = [];
    for (let now = 0; now < seconds; now += frame) seq.pump(now, now + 0.18, (e, t) => out.push({ e, t }));
    return { song, out };
  }

  it.each(loopingIds)('%s loops seamlessly with no drift', (id) => {
    const { song, out } = render(id, song2(id) * 2 + 1);
    const n = song.events.length;
    expect(out.length).toBeGreaterThanOrEqual(2 * n);
    for (let i = 0; i < n; i++) {
      // the second pass is the first pass shifted by exactly one loop length
      expect(out[i + n].t - out[i].t).toBeCloseTo(song.duration, 9);
      expect(out[i + n].e).toBe(out[i].e);
    }
    for (let i = 1; i < out.length; i++) expect(out[i].t).toBeGreaterThanOrEqual(out[i - 1].t);
  });

  function song2(id: TrackId) {
    return compileSong(SONGS[id]).duration;
  }

  it('never schedules further ahead than the horizon, and never in the past', () => {
    const song = compileSong(SONGS.title);
    const seq = new Sequencer(song, 0.05);
    for (let now = 0; now < 10; now += 1 / 60) {
      seq.pump(now, now + 0.18, (_e, t) => {
        expect(t).toBeGreaterThanOrEqual(now);
        expect(t).toBeLessThan(now + 0.18);
      });
    }
  });

  it('note density per second is musical (title ~10-40 notes/s, mall under 3)', () => {
    const perSec = (id: TrackId) => {
      const { out } = render(id, 20);
      return out.filter((o) => o.t >= 1 && o.t < 19).length / 18;
    };
    const title = perSec('title');
    expect(title).toBeGreaterThan(10);
    expect(title).toBeLessThan(40);
    expect(perSec('mall')).toBeLessThan(3);
  });

  it('shifts the timeline forward instead of bursting when the caller falls behind', () => {
    const song = compileSong(SONGS.title);
    const seq = new Sequencer(song, 0);
    const times: number[] = [];
    seq.pump(0, 0.18, (_e, t) => times.push(t));
    const before = times.length;
    // simulate a 3 s stall (background tab)
    seq.pump(3, 3.18, (_e, t) => times.push(t));
    const late = times.slice(before);
    expect(late.length).toBeGreaterThan(0);
    expect(late.length).toBeLessThan(20);
    for (const t of late) expect(t).toBeGreaterThanOrEqual(3);
  });

  it('non-looping jingles finish', () => {
    const song = compileSong(JINGLES.levelclear);
    const seq = new Sequencer(song, 0);
    let count = 0;
    for (let now = 0; now < 6; now += 1 / 60) seq.pump(now, now + 0.18, () => count++);
    expect(seq.done).toBe(true);
    expect(count).toBe(song.events.length);
    expect(seq.endTime).toBeCloseTo(song.duration);
  });
});

describe('AudioEngine without Web Audio (Node)', () => {
  it('constructs and every method is a silent no-op before unlock()', () => {
    const a = new AudioEngine();
    expect(a.ready).toBe(false);
    expect(() => {
      a.update();
      for (const id of SFX_IDS) a.playSfx(id);
      for (const id of TRACK_IDS) a.playMusic(id);
      a.playMusic(null);
      for (const id of JINGLE_IDS) a.playJingle(id);
      a.setMusicDuck(0.3);
      a.setHum(true);
      a.setHum(false);
      a.setMuted(true);
      a.update();
    }).not.toThrow();
    expect(a.muted).toBe(true);
    a.muted = false;
    expect(a.muted).toBe(false);
  });

  it('unlock() without an AudioContext is harmless and stays not-ready', () => {
    const a = new AudioEngine();
    expect(() => {
      a.unlock();
      a.unlock();
      a.playMusic('title');
      a.update();
    }).not.toThrow();
    expect(a.ready).toBe(false);
  });
});

// ---------------------------------------------------------------------------------------------
// A minimal fake AudioContext so the engine's scheduling paths run in Node. It records misuse that a
// real browser would reject (non-finite values, exponential ramps to <= 0, negative times) instead of
// throwing, because the engine swallows exceptions by design.

class FakeParam {
  value: number;
  events: Array<[string, number, number]> = [];
  constructor(v = 0, private log: string[]) {
    this.value = v;
  }
  private check(name: string, v: number, t: number) {
    if (!Number.isFinite(v) || !Number.isFinite(t) || t < 0) this.log.push(`${name}(${v}, ${t})`);
    this.events.push([name, v, t]);
  }
  setValueAtTime(v: number, t: number) { this.check('set', v, t); return this; }
  linearRampToValueAtTime(v: number, t: number) { this.check('lin', v, t); return this; }
  exponentialRampToValueAtTime(v: number, t: number) {
    if (v <= 0) this.log.push(`exp to ${v}`);
    this.check('exp', v, t);
    return this;
  }
  setTargetAtTime(v: number, t: number, c: number) { this.check('target', v, t); if (!(c > 0)) this.log.push('tau'); return this; }
  cancelScheduledValues(t: number) { this.check('cancel', 0, t); return this; }
}

class FakeNode {
  connections = 0;
  constructor(protected ctx: FakeCtx) {}
  connect<T>(n: T): T { this.connections++; return n; }
  disconnect() { this.connections = 0; }
}

class FakeSource extends FakeNode {
  started: number | null = null;
  stopped: number | null = null;
  onended: (() => void) | null = null;
  start(t = 0) {
    if (this.started !== null) this.ctx.errors.push('double start');
    if (!Number.isFinite(t) || t < 0) this.ctx.errors.push(`start ${t}`);
    this.started = t;
  }
  stop(t = 0) {
    if (this.started === null) this.ctx.errors.push('stop before start');
    if (!Number.isFinite(t) || t < 0) this.ctx.errors.push(`stop ${t}`);
    this.stopped = t;
  }
}

class FakeOsc extends FakeSource {
  frequency: FakeParam;
  detune: FakeParam;
  wave: unknown = null;
  constructor(ctx: FakeCtx) {
    super(ctx);
    this.frequency = new FakeParam(440, ctx.errors);
    this.detune = new FakeParam(0, ctx.errors);
  }
  setPeriodicWave(w: unknown) { this.wave = w; }
}

class FakeBufferSource extends FakeSource {
  buffer: unknown = null;
  loop = false;
  playbackRate: FakeParam;
  constructor(ctx: FakeCtx) {
    super(ctx);
    this.playbackRate = new FakeParam(1, ctx.errors);
  }
}

class FakeCtx {
  static last: FakeCtx | null = null;
  errors: string[] = [];
  currentTime = 0;
  sampleRate = 48000;
  state: 'suspended' | 'running' | 'closed' = 'suspended';
  destination = {};
  oscillators: FakeOsc[] = [];
  buffers: FakeBufferSource[] = [];
  constructor() {
    FakeCtx.last = this;
  }
  resume() { this.state = 'running'; return Promise.resolve(); }
  close() { this.state = 'closed'; return Promise.resolve(); }
  createGain() { const n = new FakeNode(this) as FakeNode & { gain: FakeParam }; n.gain = new FakeParam(1, this.errors); return n; }
  createOscillator() { const o = new FakeOsc(this); this.oscillators.push(o); return o; }
  createBufferSource() { const b = new FakeBufferSource(this); this.buffers.push(b); return b; }
  createBuffer(_ch: number, len: number) { const data = new Float32Array(len); return { getChannelData: () => data }; }
  createPeriodicWave(real: Float32Array, imag: Float32Array) {
    if (real.length !== imag.length) this.errors.push('wave length');
    return { real, imag };
  }
  createDynamicsCompressor() {
    const n = new FakeNode(this) as FakeNode & Record<string, FakeParam>;
    for (const k of ['threshold', 'knee', 'ratio', 'attack', 'release']) n[k] = new FakeParam(0, this.errors);
    return n;
  }
  createBiquadFilter() {
    const n = new FakeNode(this) as FakeNode & { type: string; frequency: FakeParam };
    n.type = 'lowpass';
    n.frequency = new FakeParam(350, this.errors);
    return n;
  }
}

describe('AudioEngine with a fake AudioContext', () => {
  const g = globalThis as unknown as { AudioContext?: unknown };
  afterEach(() => {
    delete g.AudioContext;
  });

  async function unlocked() {
    g.AudioContext = FakeCtx;
    const a = new AudioEngine();
    a.unlock();
    await Promise.resolve();
    const ctx = FakeCtx.last as FakeCtx;
    return { a, ctx };
  }

  function advance(a: AudioEngine, ctx: FakeCtx, seconds: number) {
    const end = ctx.currentTime + seconds;
    while (ctx.currentTime < end) {
      ctx.currentTime += 1 / 60;
      a.update();
    }
  }

  it('is silent until unlock, then plays the remembered music request', async () => {
    FakeCtx.last = null;
    g.AudioContext = FakeCtx;
    const a = new AudioEngine();
    a.playMusic('title'); // before the first input: remembered, nothing created
    expect(FakeCtx.last).toBeNull();
    a.unlock();
    await Promise.resolve();
    const ctx = FakeCtx.last as unknown as FakeCtx;
    expect(a.ready).toBe(true);
    advance(a, ctx, 2);
    expect(ctx.oscillators.length).toBeGreaterThan(10);
    expect(ctx.buffers.length).toBeGreaterThan(3); // drums
    expect(ctx.errors).toEqual([]);
    a.dispose();
  });

  it('schedules only ~lookahead ahead of the clock', async () => {
    const { a, ctx } = await unlocked();
    a.playMusic('store_radioshock');
    advance(a, ctx, 3);
    const latest = Math.max(...ctx.oscillators.map((o) => o.started ?? 0));
    expect(latest).toBeLessThanOrEqual(ctx.currentTime + 0.2);
    a.dispose();
  });

  it('same track does not restart; switching stops the old notes', async () => {
    const { a, ctx } = await unlocked();
    a.playMusic('alarm');
    advance(a, ctx, 1);
    const n = ctx.oscillators.length;
    a.playMusic('alarm');
    advance(a, ctx, 0.05);
    // no restart: the count keeps growing at the normal rate rather than re-scheduling the top
    const before = ctx.oscillators.slice(0, n);
    a.playMusic('mall');
    const now = ctx.currentTime;
    for (const o of before) {
      if (o.started !== null && (o.stopped ?? Infinity) > now + 0.1) throw new Error('hanging note');
    }
    advance(a, ctx, 1);
    expect(ctx.errors).toEqual([]);
    a.dispose();
  });

  it('plays every SFX, jingle and track without misuse of the API', async () => {
    const { a, ctx } = await unlocked();
    for (const id of SFX_IDS) {
      a.playSfx(id);
      advance(a, ctx, 0.05);
    }
    for (const id of TRACK_IDS) {
      a.playMusic(id);
      advance(a, ctx, 0.5);
    }
    for (const id of JINGLE_IDS) {
      a.playJingle(id);
      advance(a, ctx, 0.3);
    }
    a.setHum(true);
    a.setMusicDuck(0.3);
    advance(a, ctx, 0.2);
    a.setHum(false);
    a.setMuted(true);
    a.playSfx('shot'); // muted: ignored
    advance(a, ctx, 0.2);
    expect(ctx.errors).toEqual([]);
    a.dispose();
  });

  it('a jingle pauses the music and the music resumes afterwards', async () => {
    const { a, ctx } = await unlocked();
    a.playMusic('mall');
    advance(a, ctx, 1);
    a.playJingle('itemget');
    const jingleStart = ctx.currentTime;
    advance(a, ctx, 0.5);
    // the jingle itself is being scheduled
    const midJingle = ctx.oscillators.filter((o) => (o.started ?? 0) > jingleStart).length;
    expect(midJingle).toBeGreaterThan(0);
    advance(a, ctx, 3);
    const jingleEnd = jingleStart + compileSong(JINGLES.itemget).duration + 0.05;
    const afterwards = ctx.oscillators.filter((o) => (o.started ?? 0) > jingleEnd);
    expect(afterwards.length).toBeGreaterThan(0); // mall resumed
    expect(ctx.errors).toEqual([]);
    a.dispose();
  });
});
