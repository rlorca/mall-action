/**
 * Pure NES-APU imitation helpers: waveform spectra, LFSR noise, drum kit, envelopes.
 * No Web Audio here, so everything is testable in Node.
 */

import type { DrumId } from './mml';

export const NES_CPU_HZ = 1789773;
/** NTSC noise timer periods (CPU cycles per LFSR shift), index 0 = brightest, 15 = lowest. */
export const NOISE_PERIODS = [4, 8, 16, 32, 64, 96, 128, 160, 202, 254, 380, 508, 762, 1016, 2034, 4068] as const;
/** Pulse duty cycles selectable with @0..@3. */
export const DUTIES = [0.125, 0.25, 0.5, 0.75] as const;
/** Lowest/highest MIDI notes the channels are allowed to play (roughly the NES usable range). */
export const MIN_MIDI = 24; // C1, 32.7 Hz (triangle bass floor)
export const MAX_MIDI = 108; // C8
/** Frame rate used for y (decay) and s (swell) envelope units. */
export const FRAME_HZ = 60;

export const HARMONICS = 96;

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** LFSR shift rate (Hz) for a (possibly fractional) noise period index. */
export function noiseRate(index: number): number {
  const i = Math.max(0, Math.min(15, index));
  const lo = Math.floor(i);
  const hi = Math.min(15, lo + 1);
  const f = i - lo;
  const rLo = NES_CPU_HZ / NOISE_PERIODS[lo];
  const rHi = NES_CPU_HZ / NOISE_PERIODS[hi];
  return rLo * Math.pow(rHi / rLo, f);
}

/** Fourier series (cos = real, sin = imag) of a band-limited pulse with the given duty. */
export function pulseCoefficients(duty: number, harmonics = HARMONICS): { real: Float32Array; imag: Float32Array } {
  const real = new Float32Array(harmonics + 1);
  const imag = new Float32Array(harmonics + 1);
  for (let n = 1; n <= harmonics; n++) {
    const k = 2 / (n * Math.PI);
    real[n] = k * Math.sin(2 * Math.PI * n * duty);
    imag[n] = k * (1 - Math.cos(2 * Math.PI * n * duty));
  }
  return { real, imag };
}

/** The NES triangle: a 32-step, 4-bit quantised triangle (15..0..15). Returns the 32 step levels in -1..1. */
export function triangleSteps(): number[] {
  const out: number[] = [];
  for (let k = 0; k < 32; k++) {
    const level = k < 16 ? 15 - k : k - 16; // 15..0, 0..15
    out.push(level / 7.5 - 1);
  }
  return out;
}

/** Exact Fourier series of the stair-stepped triangle (piecewise-constant over 32 steps). */
export function triangleCoefficients(harmonics = HARMONICS): { real: Float32Array; imag: Float32Array } {
  const steps = triangleSteps();
  const N = steps.length;
  const real = new Float32Array(harmonics + 1);
  const imag = new Float32Array(harmonics + 1);
  for (let n = 1; n <= harmonics; n++) {
    let re = 0;
    let im = 0;
    for (let k = 0; k < N; k++) {
      // integral of x_k * e^{-i 2 pi n t} over [k/N, (k+1)/N], times 2 for a one-sided series
      const a = (2 * Math.PI * n * k) / N;
      const b = (2 * Math.PI * n * (k + 1)) / N;
      re += (steps[k] * (Math.sin(b) - Math.sin(a))) / (Math.PI * n);
      im += (steps[k] * (Math.cos(a) - Math.cos(b))) / (Math.PI * n);
    }
    real[n] = re;
    imag[n] = im;
  }
  return { real, imag };
}

/**
 * Render NES noise: a 15-bit LFSR clocked at `shiftRate`, sample-and-held at `sampleRate`.
 * Long mode taps bit 1 (32767-step white-ish hiss); short mode taps bit 6 (93-step metallic buzz).
 */
export function renderLfsrNoise(short: boolean, shiftRate: number, sampleRate: number, length: number): Float32Array {
  const out = new Float32Array(length);
  let reg = 1;
  const tap = short ? 6 : 1;
  const inc = shiftRate / sampleRate;
  let phase = 0;
  for (let s = 0; s < length; s++) {
    out[s] = reg & 1 ? -0.8 : 0.8;
    phase += inc;
    while (phase >= 1) {
      phase -= 1;
      const fb = (reg ^ (reg >> tap)) & 1;
      reg = (reg >> 1) | (fb << 14);
    }
  }
  return out;
}

/** Period of the LFSR sequence (used by tests to prove long/short modes behave like the NES). */
export function lfsrPeriod(short: boolean): number {
  const tap = short ? 6 : 1;
  let reg = 1;
  const seen = new Map<number, number>();
  for (let n = 0; n < 40000; n++) {
    if (seen.has(reg)) return n - (seen.get(reg) as number);
    seen.set(reg, n);
    const fb = (reg ^ (reg >> tap)) & 1;
    reg = (reg >> 1) | (fb << 14);
  }
  return -1;
}

export interface DrumDef {
  short: boolean;
  /** noise period index at the hit, and where it sweeps to */
  from: number;
  to: number;
  /** decay time in seconds (to silence) */
  decay: number;
  /** relative level 0..1 */
  level: number;
  attack?: number;
}

/** Noise-channel drum kit. */
export const DRUMS: Record<DrumId, DrumDef> = {
  K: { short: false, from: 9, to: 13.5, decay: 0.11, level: 1.0 },
  S: { short: false, from: 5, to: 6.5, decay: 0.16, level: 0.75 },
  H: { short: false, from: 0, to: 0, decay: 0.035, level: 0.32 },
  O: { short: false, from: 1, to: 1, decay: 0.17, level: 0.3 },
  C: { short: false, from: 2, to: 3, decay: 0.9, level: 0.42 },
  M: { short: true, from: 3, to: 3, decay: 0.045, level: 0.3 },
  T: { short: false, from: 8, to: 11, decay: 0.15, level: 0.8 },
  B: { short: false, from: 2, to: 3, decay: 0.12, level: 0.25, attack: 0.02 },
};

/**
 * Gain envelope for one note as [time offset s, value] breakpoints, linear segments between them.
 * peak: gain at full; attack: s; decayTime: s from peak to 0 (0 = sustain); dur: sounding time; release: s.
 * The first point is always (0, 0) so notes never click on.
 */
export function envelopePoints(peak: number, attack: number, decayTime: number, dur: number, release: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [[0, 0]];
  const a = Math.max(0.002, Math.min(attack, dur));
  const levelAt = (t: number): number => {
    if (t <= a) return peak * (t / a);
    if (decayTime <= 0) return peak;
    return peak * Math.max(0, 1 - (t - a) / decayTime);
  };
  pts.push([a, levelAt(a)]);
  if (decayTime > 0 && a + decayTime < dur) {
    pts.push([a + decayTime, 0]);
    return pts;
  }
  if (dur > a) pts.push([dur, levelAt(dur)]);
  pts.push([Math.max(dur, a) + release, 0]);
  return pts;
}
