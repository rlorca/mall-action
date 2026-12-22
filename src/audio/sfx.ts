/** Sound effects as data: short layers on the four NES-like voices. */
import type { SfxName } from '../game/events';

export type Voice = 'p12' | 'p25' | 'p50' | 'tri' | 'noise';

export interface Layer {
  voice: Voice;
  /** Start and end frequency in Hz (for noise: playback rate x 1000). */
  f: readonly [number, number];
  /** Delay and duration in seconds. */
  at: number;
  len: number;
  vol: number;
}

const L = (voice: Voice, from: number, to: number, at: number, len: number, vol: number): Layer => ({
  voice, f: [from, to], at, len, vol,
});

const arpeggio = (voice: Voice, notes: readonly number[], each: number, vol: number, tail = 0): Layer[] =>
  notes.map((n, i) => L(voice, n, n, i * each, i === notes.length - 1 ? each + tail : each, vol));

export const SFX: Record<SfxName, readonly Layer[]> = {
  shot: [L('p25', 900, 220, 0, 0.09, 0.5), L('noise', 900, 500, 0, 0.05, 0.3)],
  enemyShot: [L('p12', 500, 150, 0, 0.12, 0.5), L('noise', 500, 300, 0, 0.06, 0.3)],
  jump: [L('p50', 260, 620, 0, 0.13, 0.35)],
  ding: [L('p50', 1318, 1318, 0, 0.12, 0.4), L('p50', 1046, 1046, 0.11, 0.35, 0.35)],
  crush: [L('noise', 350, 60, 0, 0.35, 0.7), L('tri', 140, 40, 0, 0.3, 0.8)],
  lampFall: [L('p12', 800, 200, 0, 0.25, 0.3)],
  glass: [L('noise', 2600, 1800, 0, 0.18, 0.55), L('p12', 2400, 1900, 0, 0.08, 0.3), L('p12', 1900, 2600, 0.07, 0.08, 0.25)],
  tick: [L('p25', 700, 700, 0, 0.03, 0.3)],
  fanfare: [...arpeggio('p50', [523, 659, 784, 1046], 0.09, 0.45, 0.4), ...arpeggio('tri', [262, 330, 392, 523], 0.09, 0.7, 0.4)],
  powerup: arpeggio('p25', [392, 523, 659, 784, 1046, 1318], 0.05, 0.4, 0.08),
  hurt: [L('p50', 300, 90, 0, 0.16, 0.45), L('noise', 800, 300, 0, 0.08, 0.3)],
  death: [...arpeggio('p50', [659, 554, 440, 330, 247], 0.1, 0.45, 0.2), L('noise', 400, 80, 0.05, 0.4, 0.35)],
  door: [L('tri', 180, 120, 0, 0.1, 0.8), L('noise', 260, 200, 0.02, 0.08, 0.3)],
  blip: [L('p25', 1200, 1200, 0, 0.025, 0.22)],
  whistle: [L('p50', 2100, 2300, 0, 0.12, 0.35), L('p50', 2300, 2100, 0.14, 0.3, 0.35)],
  ping: [L('p12', 2000, 2000, 0, 0.05, 0.35), L('p12', 1500, 1500, 0.04, 0.1, 0.25)],
  coins: [L('p50', 988, 988, 0, 0.06, 0.35), L('p50', 1319, 1319, 0.06, 0.2, 0.35)],
  slide: [L('noise', 200, 420, 0, 0.5, 0.2)],
  zip: [L('p12', 300, 950, 0, 1.5, 0.2), L('noise', 1200, 2400, 0, 1.5, 0.12)],
  chime: [L('tri', 784, 784, 0, 0.35, 0.8), L('tri', 622, 622, 0.3, 0.5, 0.8)],
  smoke: [L('noise', 700, 120, 0, 0.3, 0.45)],
  shriek: [L('p25', 1200, 1900, 0, 0.18, 0.45), L('p25', 1900, 1100, 0.18, 0.22, 0.45)],
  buzzer: [L('p50', 110, 110, 0, 0.3, 0.5), L('p50', 116, 116, 0, 0.3, 0.4)],
  pause: arpeggio('p25', [784, 659, 784, 659], 0.05, 0.35),
  beep: [L('p50', 880, 880, 0, 0.12, 0.45)],
  itemget: [...arpeggio('p25', [392, 440, 466, 494], 0.13, 0.4), L('p25', 523, 523, 0.52, 0.55, 0.45), L('tri', 262, 262, 0.52, 0.55, 0.8)],
  thud: [L('tri', 130, 45, 0, 0.16, 0.9), L('noise', 180, 90, 0, 0.1, 0.45)],
  flash: [L('noise', 3000, 2000, 0, 0.05, 0.3), L('p12', 1800, 2600, 0.05, 0.06, 0.25)],
  oneup: arpeggio('p50', [659, 784, 1318, 1046, 1175, 1568], 0.09, 0.4, 0.1),
  secret: arpeggio('p25', [784, 740, 622, 440, 415, 659, 831, 1046], 0.09, 0.4, 0.25),
  jingle: arpeggio('p50', [523, 659, 784, 1046], 0.1, 0.4, 0.2),
};
