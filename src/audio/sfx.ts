// Sound effects, each a handful of synth tones.
import type { SfxName } from '../rules/types';
import type { Tone } from './engine';

const p = (freq: number, length: number, volume = 0.18, extra: Partial<Tone> = {}): Tone =>
  ({ voice: 'pulse', freq, length, volume, duty: 0.25, ...extra });
const t = (freq: number, length: number, volume = 0.3, extra: Partial<Tone> = {}): Tone =>
  ({ voice: 'triangle', freq, length, volume, ...extra });
const n = (freq: number, length: number, volume = 0.2, extra: Partial<Tone> = {}): Tone =>
  ({ voice: 'noise', freq, length, volume, hold: 0.2, ...extra });

const run = (notes: readonly number[], step: number, length: number, volume = 0.16, duty = 0.25): Tone[] =>
  notes.map((freq, i) => p(freq, length, volume, { at: i * step, duty }));

export const SFX: Record<SfxName, readonly Tone[]> = {
  shot: [p(950, 0.09, 0.14, { to: 180 }), n(9000, 0.05, 0.1)],
  enemyShot: [p(420, 0.13, 0.13, { to: 90, duty: 0.125 }), n(4000, 0.07, 0.1)],
  jump: [p(220, 0.16, 0.12, { to: 620, duty: 0.5 })],
  land: [t(120, 0.07, 0.35, { to: 60 }), n(900, 0.05, 0.12)],
  ding: [t(1318.5, 0.6, 0.28, { hold: 0.05 }), p(2637, 0.35, 0.05, { hold: 0.02, duty: 0.5 })],
  crush: [n(700, 0.38, 0.35, { to: 150 }), t(110, 0.3, 0.45, { to: 35 })],
  lamp: [p(1500, 0.35, 0.1, { to: 260, duty: 0.125 })],
  glass: [n(15000, 0.09, 0.25), n(11000, 0.14, 0.18, { at: 0.07 }), p(3100, 0.08, 0.07, { at: 0.03 }), p(2500, 0.1, 0.06, { at: 0.12 }), n(13000, 0.18, 0.1, { at: 0.17 })],
  tick: [p(1760, 0.025, 0.08, { duty: 0.5 })],
  powerup: run([392, 523, 659, 784, 1047, 1319], 0.045, 0.07),
  hurt: [n(2500, 0.12, 0.22), p(300, 0.18, 0.14, { to: 80 })],
  death: [...run([659, 622, 587, 554, 523, 392], 0.09, 0.11, 0.17, 0.5), t(196, 0.45, 0.35, { at: 0.55, to: 55 })],
  door: [t(180, 0.08, 0.35, { to: 90 }), t(240, 0.1, 0.3, { at: 0.09, to: 130 })],
  blip: [p(880, 0.045, 0.11, { duty: 0.5 })],
  whistle: [p(2350, 0.18, 0.11, { vibrato: 32, hold: 0.9 }), p(2350, 0.34, 0.12, { at: 0.23, vibrato: 32, hold: 0.9 })],
  ping: [p(2794, 0.09, 0.09, { duty: 0.125, hold: 0.05 }), p(4186, 0.14, 0.05, { at: 0.01, duty: 0.125, hold: 0.02 })],
  coin: [p(988, 0.06, 0.13, { duty: 0.5 }), p(1319, 0.22, 0.13, { at: 0.055, duty: 0.5, hold: 0.2 })],
  zip: [n(3000, 0.55, 0.1, { to: 11000, hold: 0.8 }), p(260, 0.55, 0.05, { to: 780, duty: 0.125, hold: 0.8 })],
  thud: [t(95, 0.16, 0.55, { to: 40 }), n(600, 0.1, 0.22)],
  chime: [t(784, 0.4, 0.22, { hold: 0.2 }), t(659, 0.4, 0.22, { at: 0.24, hold: 0.2 }), t(523, 0.65, 0.24, { at: 0.48, hold: 0.2 })],
  smoke: [n(1800, 0.45, 0.2, { to: 300, hold: 0.35 })],
  shriek: [p(900, 0.16, 0.16, { to: 1900, vibrato: 24 }), p(1900, 0.3, 0.15, { at: 0.15, to: 700, vibrato: 18 })],
  buzzer: [p(110, 0.42, 0.2, { duty: 0.5, hold: 0.95 }), p(117, 0.42, 0.16, { duty: 0.5, hold: 0.95 })],
  pause: run([988, 740, 988], 0.06, 0.07, 0.12, 0.5),
  beep: [p(1175, 0.13, 0.16, { duty: 0.5, hold: 0.8 })],
  splash: [n(5200, 0.3, 0.14, { to: 1500, hold: 0.3 })],
  extraLife: run([659, 784, 1319, 1047, 1175, 1568], 0.085, 0.1),
  shutter: [n(420, 3.8, 0.13, { to: 330, hold: 0.92 }), t(55, 3.8, 0.2, { hold: 0.92 })],
  shutterClick: [n(2200, 0.03, 0.1)],
  konami: run([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.06, 0.09, 0.17),
};
