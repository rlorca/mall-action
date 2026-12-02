/**
 * Sound-effect definitions: short NES-style patches built from the same voices as the music
 * (pulse at 4 duties, stepped triangle, long/short LFSR noise). Pure data, safe in Node.
 *
 * A voice either sweeps `from` -> `to` (Hz for tonal waves, noise period index 0..15 for noise, 0 = brightest)
 * or steps through `seq` ([midi or noise index, seconds] pairs; null = silence) like an NES sound driver.
 */

import type { SfxId } from './ids';

export type SfxWave = 'p12' | 'p25' | 'p50' | 'p75' | 'tri' | 'noise' | 'metal';

export interface SfxVoice {
  wave: SfxWave;
  /** start offset in seconds */
  at?: number;
  /** length in seconds; defaults to the sum of `seq` durations */
  dur?: number;
  /** peak level 0..1 */
  vol: number;
  /** level shape over the voice: hold = flat, lin/exp = decay to silence, pluck = each seq step decays */
  env?: 'hold' | 'lin' | 'exp' | 'pluck';
  attack?: number;
  from?: number;
  to?: number;
  curve?: 'exp' | 'lin';
  seq?: ReadonlyArray<readonly [number | null, number]>;
  /** vibrato [rate Hz, depth cents] */
  vib?: readonly [number, number];
}

export interface SfxDef {
  voices: readonly SfxVoice[];
  /** overall level multiplier (default 1) */
  gain?: number;
  /** a new trigger cuts the previous instance of the same effect */
  mono?: boolean;
}

export function voiceDuration(v: SfxVoice): number {
  if (v.dur !== undefined) return v.dur;
  return (v.seq ?? []).reduce((s, [, d]) => s + d, 0);
}

export function sfxDuration(def: SfxDef): number {
  return Math.max(0, ...def.voices.map((v) => (v.at ?? 0) + voiceDuration(v)));
}

const steps = (notes: number[], step: number): Array<[number, number]> => notes.map((n) => [n, step]);

export const SFX: Record<SfxId, SfxDef> = {
  // player pistol: bright crack + quick downward zap
  shot: {
    voices: [
      { wave: 'noise', dur: 0.07, vol: 0.7, from: 1, to: 5 },
      { wave: 'p12', dur: 0.09, vol: 0.45, from: 1400, to: 180 },
    ],
  },
  // enemy gun: lower, duller, longer
  enemyShot: {
    voices: [
      { wave: 'noise', dur: 0.11, vol: 0.6, from: 5, to: 9 },
      { wave: 'p50', dur: 0.13, vol: 0.4, from: 520, to: 90 },
    ],
  },
  jump: { voices: [{ wave: 'p25', dur: 0.16, vol: 0.45, env: 'lin', from: 230, to: 720 }] },
  kick: {
    voices: [
      { wave: 'noise', dur: 0.07, vol: 0.6, from: 7, to: 11 },
      { wave: 'tri', dur: 0.09, vol: 0.7, from: 180, to: 55 },
    ],
  },
  // elevator bell: one bright "ding" with a triangle body
  ding: {
    voices: [
      { wave: 'p12', dur: 0.9, vol: 0.35, from: 1568, to: 1568, vib: [6, 6] },
      { wave: 'tri', dur: 1.0, vol: 0.45, from: 784, to: 784 },
      { wave: 'p50', dur: 0.06, vol: 0.15, from: 3136, to: 3136 },
    ],
  },
  crush: {
    voices: [
      { wave: 'noise', dur: 0.45, vol: 0.8, from: 9, to: 14 },
      { wave: 'p50', dur: 0.32, vol: 0.35, from: 130, to: 38 },
      { wave: 'metal', at: 0.02, dur: 0.12, vol: 0.3, from: 6, to: 8 },
    ],
  },
  // falling-bomb whistle, ending in a small crash
  lampFall: {
    voices: [
      { wave: 'tri', dur: 0.85, vol: 0.5, env: 'hold', from: 2100, to: 420, vib: [9, 25] },
      { wave: 'noise', at: 0.85, dur: 0.25, vol: 0.5, from: 4, to: 8 },
    ],
  },
  glass: {
    voices: [
      { wave: 'metal', dur: 0.35, vol: 0.5, from: 1, to: 3 },
      { wave: 'noise', dur: 0.25, vol: 0.4, from: 0, to: 2 },
      { wave: 'p12', vol: 0.3, env: 'pluck', seq: steps([96, 91, 100, 94, 98, 89, 101], 0.035) },
    ],
  },
  searchTick: { mono: true, voices: [{ wave: 'p12', dur: 0.018, vol: 0.22, env: 'hold', from: 2400, to: 2400 }] },
  // package found: short brassy flourish (~1.5 s)
  fanfare: {
    voices: [
      { wave: 'p25', vol: 0.4, env: 'hold', seq: [[67, 0.09], [72, 0.09], [76, 0.09], [79, 0.18], [76, 0.09], [79, 0.18], [84, 0.7]] },
      { wave: 'p50', vol: 0.22, env: 'hold', seq: [[64, 0.09], [67, 0.09], [72, 0.09], [76, 0.18], [72, 0.09], [74, 0.18], [79, 0.7]] },
      { wave: 'tri', vol: 0.55, env: 'hold', seq: [[48, 0.27], [55, 0.27], [53, 0.18], [48, 0.7]] },
      { wave: 'noise', at: 0.72, dur: 0.6, vol: 0.25, from: 2, to: 3 },
    ],
  },
  powerup: {
    voices: [{ wave: 'p25', vol: 0.38, env: 'hold', seq: steps([60, 64, 67, 72, 62, 66, 69, 74, 64, 68, 71, 76, 67, 71, 74, 79], 0.035) }],
  },
  oneup: {
    voices: [{ wave: 'p12', vol: 0.4, env: 'pluck', seq: [[76, 0.07], [83, 0.07], [88, 0.07], [91, 0.07], [88, 0.07], [95, 0.24]] }],
  },
  // armor absorbed a hit: metallic clank + short bonk
  hurt: {
    voices: [
      { wave: 'metal', dur: 0.12, vol: 0.45, from: 4, to: 5 },
      { wave: 'p50', dur: 0.16, vol: 0.4, from: 420, to: 140, vib: [30, 60] },
    ],
  },
  death: {
    voices: [
      { wave: 'p25', dur: 1.25, vol: 0.45, env: 'lin', from: 880, to: 55, vib: [11, 90] },
      { wave: 'noise', at: 0.1, dur: 0.6, vol: 0.3, from: 8, to: 14 },
    ],
  },
  door: {
    voices: [
      { wave: 'p12', dur: 0.012, vol: 0.25, env: 'hold', from: 2000, to: 2000 },
      { wave: 'noise', at: 0.01, dur: 0.14, vol: 0.45, from: 10, to: 12 },
      { wave: 'tri', at: 0.01, dur: 0.14, vol: 0.5, from: 95, to: 65 },
    ],
  },
  blip: { mono: true, voices: [{ wave: 'p50', dur: 0.03, vol: 0.18, env: 'hold', from: 1180, to: 1180 }] },
  // cop whistle: shrill pea-whistle trill
  whistle: {
    voices: [
      { wave: 'tri', dur: 0.55, vol: 0.5, env: 'hold', attack: 0.01, from: 2500, to: 2450, vib: [28, 140] },
      { wave: 'noise', dur: 0.5, vol: 0.06, env: 'hold', from: 0, to: 0 },
    ],
  },
  // ricochet off a helmet
  ping: {
    voices: [
      { wave: 'p12', dur: 0.32, vol: 0.38, from: 3200, to: 1700, vib: [20, 20] },
      { wave: 'metal', dur: 0.04, vol: 0.3, from: 2, to: 2 },
    ],
  },
  coin: { voices: [{ wave: 'p25', vol: 0.35, env: 'pluck', seq: [[84, 0.05], [91, 0.05], [96, 0.28]] }] },
  // wet-floor slide: rising swish
  slide: {
    voices: [
      { wave: 'noise', dur: 0.42, vol: 0.35, attack: 0.06, env: 'lin', from: 7, to: 2 },
      { wave: 'p12', dur: 0.4, vol: 0.12, attack: 0.06, env: 'lin', from: 300, to: 620 },
    ],
  },
  zip: {
    voices: [
      { wave: 'p12', dur: 0.55, vol: 0.28, env: 'lin', attack: 0.03, from: 320, to: 1600, vib: [40, 35] },
      { wave: 'noise', dur: 0.55, vol: 0.12, env: 'lin', from: 1, to: 0 },
    ],
  },
  thud: {
    voices: [
      { wave: 'tri', dur: 0.11, vol: 0.7, from: 130, to: 40 },
      { wave: 'noise', dur: 0.07, vol: 0.4, from: 10, to: 13 },
    ],
  },
  // phone flash: charge-up whine then shutter click
  camera: {
    voices: [
      { wave: 'p12', dur: 0.24, vol: 0.18, env: 'hold', attack: 0.02, from: 1500, to: 5200 },
      { wave: 'noise', at: 0.25, dur: 0.06, vol: 0.5, from: 0, to: 1 },
      { wave: 'metal', at: 0.26, dur: 0.03, vol: 0.3, from: 1, to: 1 },
    ],
  },
  // mall PA "ding-dong" (descending major third, bell-like)
  chime: {
    voices: [
      { wave: 'tri', vol: 0.55, env: 'pluck', seq: [[81, 0.5], [77, 0.9]] },
      { wave: 'p12', vol: 0.15, env: 'pluck', seq: [[93, 0.5], [89, 0.9]] },
    ],
  },
  smoke: { voices: [{ wave: 'noise', dur: 0.5, vol: 0.35, attack: 0.05, env: 'exp', from: 4, to: 9 }] },
  shriek: { voices: [{ wave: 'p12', dur: 0.4, vol: 0.32, env: 'lin', from: 1000, to: 2500, vib: [17, 160] }] },
  buzzer: {
    voices: [
      { wave: 'p50', dur: 0.36, vol: 0.32, env: 'hold', from: 110, to: 110 },
      { wave: 'p25', dur: 0.36, vol: 0.25, env: 'hold', from: 116.5, to: 116.5 },
    ],
  },
  pause: { voices: [{ wave: 'p25', vol: 0.32, env: 'pluck', seq: [[84, 0.06], [79, 0.06], [84, 0.06], [91, 0.14]] }] },
  beep: { voices: [{ wave: 'p50', dur: 0.1, vol: 0.3, env: 'hold', from: 1000, to: 1000 }] },
  // siren burst: up-sweep then down-sweep
  alarm: {
    mono: true,
    voices: [
      { wave: 'p25', dur: 0.32, vol: 0.32, env: 'hold', from: 620, to: 1250, curve: 'lin', vib: [12, 15] },
      { wave: 'p25', at: 0.32, dur: 0.32, vol: 0.32, env: 'hold', from: 1250, to: 620, curve: 'lin', vib: [12, 15] },
    ],
  },
  // spring trap snaps shut
  trap: {
    voices: [
      { wave: 'metal', dur: 0.1, vol: 0.5, from: 3, to: 4 },
      { wave: 'p50', vol: 0.35, env: 'pluck', seq: [[70, 0.05], [58, 0.05], [46, 0.12]] },
      { wave: 'noise', at: 0.04, dur: 0.12, vol: 0.4, from: 6, to: 10 },
    ],
  },
};
