/** All music, as data. Original tunes. A step is a sixteenth note; test/audio.test.ts checks that every channel adds up. */
import type { MusicId } from '../game/game';

export type Wave = 'p12' | 'p25' | 'p50' | 'tri';
export type Env = 'pluck' | 'hold' | 'pad' | 'bell';
export interface Channel { wave: Wave; vol: number; env: Env; notes: string }
export interface Song {
  bpm: number;
  /** Overall level: the mall itself is much quieter than its shops. */
  vol: number;
  loop: boolean;
  channels: Channel[];
  /** One character per step: k kick, s snare, h hat, o open hat, t tom, c clap, . rest. Repeats to fill the song. */
  drums: string;
}

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export function midi(note: string): number {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(note);
  if (!m) throw new Error('bad note ' + note);
  return NAMES.indexOf(m[1]!) + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
}
const noteName = (n: number): string => NAMES[((n % 12) + 12) % 12]! + (Math.floor(n / 12) - 1);
export const freq = (n: number): number => 440 * 2 ** ((n - 69) / 12);

export interface Note { step: number; midi: number; len: number }
/** "C4:4 D4 -:2 | ..." - a note or rest with its length in steps (default 2). Bars are decoration. */
export function parseNotes(s: string): { notes: Note[]; length: number } {
  const notes: Note[] = [];
  let step = 0;
  for (const tok of s.split(/\s+/)) {
    if (!tok || tok === '|') continue;
    const [name, l] = tok.split(':');
    const len = l ? Number(l) : 2;
    if (!(len > 0)) throw new Error('bad length in ' + tok);
    if (name !== '-') notes.push({ step, midi: midi(name!), len });
    step += len;
  }
  return { notes, length: step };
}

const QUALITY: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], '5': [0, 7, 12], sus: [0, 5, 7] };
function chord(name: string, oct: number): number[] {
  const m = /^([A-G][#b]?)(.*)$/.exec(name)!;
  const root = midi(m[1]! + oct);
  return (QUALITY[m[2]!] ?? QUALITY['']!).map((i) => root + i);
}
/** Plays a pattern of chord-tone indices over each chord; '.' rests, digits past the chord go up an octave. */
function arp(chords: string, oct: number, pattern: string, len = 2): string {
  return chords.split(' ').map((c) => {
    const tones = chord(c, oct);
    return [...pattern].map((p) => {
      if (p === '.') return '-:' + len;
      const i = Number(p);
      return noteName(tones[i % tones.length]! + 12 * Math.floor(i / tones.length)) + ':' + len;
    }).join(' ');
  }).join(' ');
}
const rep = (s: string, n: number): string => new Array<string>(n).fill(s).join(' ');
const ch = (wave: Wave, vol: number, env: Env, notes: string): Channel => ({ wave, vol, env, notes });

const TITLE_CHORDS = 'Dm Bb C Dm Gm F A A7';
export const SONGS: Record<Exclude<MusicId, 'none'>, Song> = {
  title: {
    bpm: 136, vol: 0.9, loop: true, drums: 'k.h.s.h.k.k.s.hhk.h.s.h.k.k.s.ss',
    channels: [
      ch('p25', 0.55, 'hold', 'D4:3 F4:1 A4:4 D5:6 C5 | A#4:4 D5:4 F5:6 D5 | E5:3 D5:1 C5:4 G4:4 C5:4 | D5:12 -:4 | G4:3 A4:1 A#4:4 D5:6 A#4 | A4:4 C5:4 F5:6 E5 | E5:4 C#5:4 A4:4 E5:4 | A5:12 G5 E5'),
      ch('p12', 0.28, 'pluck', arp(TITLE_CHORDS, 3, '0123210123210123', 1)),
      ch('tri', 0.8, 'pluck', arp(TITLE_CHORDS, 2, '0..00.0.3..00.2.', 1)),
    ],
  },
  mall: {
    bpm: 58, vol: 0.26, loop: true, drums: '.',
    channels: [
      ch('p50', 0.2, 'pad', 'E4:16 | G4:16 | C5:16 | A4:16 | B4:16 | G4:16 | A4:16 | G4:16'),
      ch('p12', 0.2, 'bell', '-:24 B5:8 | -:36 E6:4 -:8 | G5:4 -:24 | -:8 D6:8 -:4'),
      ch('tri', 0.6, 'pad', 'C3:12 G2:4 | E3:16 | A2:12 E3:4 | F2:16 | E2:12 B2:4 | C3:16 | D3:12 A2:4 | G2:16'),
    ],
  },
  alarm: {
    bpm: 152, vol: 0.85, loop: true, drums: 'k.hhs.hkk.hhs.sh',
    channels: [
      ch('p25', 0.42, 'pluck', rep('E4:1 E4:1 -:1 G4:1 E4 A#4 | A4 G4 E4 D4 |', 2) + ' ' + rep('F4:1 F4:1 -:1 G#4:1 F4 B4 | A#4 G#4 F4 D#4 |', 1) + ' E4:1 E4:1 -:1 G4:1 E4 A#4 | B4 A#4 A4 G4'),
      // The siren.
      ch('p50', 0.2, 'hold', rep('B5:4 F5:4', 8)),
      ch('tri', 0.85, 'pluck', arp('Em Em Fm Em', 2, '0.0030.10.00302.', 1)),
    ],
  },
  elevator: {
    // The title theme, moved to F major and slowed to the speed of a mezzanine.
    bpm: 96, vol: 0.85, loop: true, drums: 'k..h..h.k..h..h.',
    channels: [
      ch('p50', 0.3, 'hold', 'F4:3 A4:1 C5:4 F5:6 E5 | D5:4 F5:4 A5:6 F5 | G5:3 F5:1 E5:4 C5:4 E5:4 | F5:12 -:4 | A#4:3 C5:1 D5:4 F5:6 D5 | C5:4 E5:4 A5:6 G5 | G5:4 E5:4 C5:4 G5:4 | F5:12 -:4'),
      ch('p12', 0.16, 'pluck', arp('FM7 Bb C7 FM7 Bb Am7 C7 FM7', 4, '..1.2..1..2.1...', 1)),
      ch('tri', 0.7, 'pluck', arp('FM7 Bb C7 FM7 Bb Am7 C7 FM7', 2, '0..0..2.0..0..2.', 1)),
    ],
  },
  forever12: {
    bpm: 120, vol: 0.75, loop: true, drums: 'k.o.s.o.k.o.s.oh',
    channels: [
      ch('p25', 0.42, 'hold', 'E5:3 E5:3 D5 C5 A4:6 | -:2 A4 C5 F5:4 E5 C5:4 | E5:3 E5:3 G5 E5 C5:6 | D5:3 D5:3 B4 G4:4 B4:4 | C5 E5 A5:4 G5 E5 C5:4 | F5:6 E5 C5:4 A4:4 | G4 C5 E5 G5 E5:4 C5:4 | B4:4 D5:4 G5:6 -:2'),
      ch('p12', 0.24, 'pluck', arp('Am7 F C G', 4, '.2..2.2..2..2.21', 1)),
      ch('tri', 0.85, 'pluck', arp('Am F C G', 2, '0.303.300.303.32', 1)),
    ],
  },
  radioshock: {
    bpm: 144, vol: 0.8, loop: true, drums: 'k..hk..hs..hk.h.',
    channels: [
      ch('p12', 0.4, 'pluck', arp('Em C D Bm Em C Am B', 4, '0213243514231201', 1)),
      ch('p50', 0.24, 'pluck', 'B5:1 -:3 B5:1 -:1 G5:1 -:9 | C6:1 -:3 E6:1 -:11 | A5:1 -:1 A5:1 -:1 F#5:1 -:11 | D6:1 -:7 B5:1 -:7 | E6:1 -:3 D6:1 -:3 B5:1 -:7 | G5:1 -:1 G5:1 -:1 G5:1 -:11 | C6:1 -:5 A5:1 -:9 | F#5:1 -:3 A5:1 -:3 D#6:1 -:7'),
      ch('tri', 0.8, 'pluck', arp('Em C D Bm Em C Am B', 2, '0.0...0.0..0..0.', 1)),
    ],
  },
  kgb: {
    // Three in a bar: twelve steps.
    bpm: 156, vol: 1.3, loop: true, drums: 'k...h...h...',
    channels: [
      ch('p12', 0.45, 'bell', 'E5:4 A5:4 B5:4 | C6:6 B5 A5:4 | F5:4 A5:4 D6:4 | C6:8 B5:4 | G#5:4 B5:4 E6:4 | D6:6 C6 B5:4 | C6:4 B5:4 G#5:4 | A5:12 | C6:4 E6:4 D6:4 | C6:6 A5 F5:4 | B5:4 D6:4 C6:4 | B5:6 G5 E5:4 | A5:4 F5:4 D5:4 | E5:4 G#5:4 B5:4 | A5:8 E5:4 | A5:12'),
      ch('p50', 0.14, 'pluck', arp('Am Am Dm Am E E E Am F F G Em Dm E Am Am', 4, '.12', 4)),
      ch('tri', 0.75, 'pluck', arp('Am Am Dm Am E E E Am F F G Em Dm E Am Am', 2, '0..', 4)),
    ],
  },
  hotspy: {
    bpm: 138, vol: 0.85, loop: true, drums: 'k.h.s.h.k.h.s.hh',
    channels: [
      ch('p25', 0.42, 'pluck', 'C5 F5 A5 F5 C6:4 A5:4 | A#5 G5 E5 G5 C5:4 E5:4 | F5:1 G5:1 F5 E5 F5 A5:4 C6:4 | G5:12 -:4 | D5 A#5 F5 A#5 D6:4 A#5:4 | C6 A5 F5 A5 C6:4 A5:4 | A#5 A5 G5 E5 D5 E5 G5 A#5 | A5:4 F5:4 F5:4 -:4'),
      ch('p50', 0.2, 'pluck', arp('F C7 F C7 Bb F C7 F', 4, '..1...2...1...2.', 1)),
      ch('tri', 0.85, 'pluck', arp('F C7 F C7 Bb F C7 F', 2, '0...2...0...2...', 1)),
    ],
  },
  lockpicker: {
    bpm: 118, vol: 0.75, loop: true, drums: 'k.sssk.sk.ssk.ssk.sssk.sk.k.ssss',
    channels: [
      ch('p25', 0.45, 'hold', 'A#4:3 A#4:1 D5:4 F5:4 D5:4 | D#5:3 D5:1 C5:4 A#4:8 | C5:3 C5:1 D#5:4 G5:4 F5:4 | D5:6 C5 A#4:4 F4:4 | A#4:3 A#4:1 D5:4 F5:4 A#5:4 | G5:3 F5:1 D#5:4 G5:8 | F5:4 D#5:4 D5:4 C5:4 | A#4:8 F4:4 A#4:4'),
      ch('p50', 0.22, 'hold', 'F4:4 A#4:4 D5:4 A#4:4 | G4:4 A4:4 F4:8 | G4:4 C5:4 D#5:4 D5:4 | A#4:8 F4:8 | F4:4 A#4:4 D5:4 F5:4 | D#5:4 A#4:4 D#5:8 | D5:4 C5:4 A#4:4 A4:4 | F4:8 D4:4 F4:4'),
      ch('tri', 0.9, 'pluck', arp('Bb Cm Eb Bb Bb Eb F Bb', 2, '0...2...0...2...', 1)),
    ],
  },
  sambaddy: {
    bpm: 128, vol: 0.8, loop: true, drums: 'k.h.s.hkk.k.s.h.',
    channels: [
      ch('p50', 0.36, 'hold', rep('E3:1 E3:1 G3 E3 A3:3 E3:1 B3 A3 G3 | E3:1 E3:1 G3 E3 D4:3 B3:1 A3 G3 A3 |', 2) + ' A3:1 A3:1 C4 A3 D4:3 A3:1 E4 D4 C4 | A3:1 A3:1 C4 A3 G4:3 E4:1 D4 C4 D4 | ' + 'B3:4 B3 D4 A3:4 A3 C4 | E3:6 G3 A3 B3 D4 D#4'),
      ch('p25', 0.3, 'hold', '-:32 | E5:4 G5 A5 B5:8 | D6:3 B5:3 A5 G5:4 E5:4 | -:32 | F#5:4 D5:4 E5:4 C5:4 | E5:12 -:4'),
      ch('tri', 0.9, 'pluck', rep(arp('E5', 2, '00.0.0000.0.0.00', 1), 4) + ' ' + rep(arp('A5', 2, '00.0.0000.0.0.00', 1), 2) + ' ' + arp('B5', 2, '00000000', 1) + ' ' + arp('A5', 2, '00000000', 1) + ' ' + arp('E5', 2, '0.0.0.0.0.0.0.0.', 1)),
    ],
  },
  crookstone: {
    bpm: 126, vol: 1, loop: true, drums: 'k..hc..hk.ch..c.',
    channels: [
      ch('p50', 0.3, 'hold', '-:4 A4:4 C5:3 E5:5 | D5:6 B4:6 -:4 | -:4 G4:4 B4:3 D5:5 | C#5:10 -:6 | -:4 F5:4 E5:3 C5:5 | B4:6 G#4:6 -:4 | A4:4 C5:4 E5:3 G5:5 | F#5:10 -:6'),
      ch('p12', 0.2, 'pluck', arp('Dm7 G7 CM7 A7 Dm7 E7 Am7 D7', 3, '1..1..2...1..3..', 1)),
      ch('tri', 0.75, 'pluck', arp('Dm7 G7 CM7 A7 Dm7 E7 Am7 D7', 2, '0..0..2.2..2..0.', 1)),
    ],
  },
  imagine: {
    bpm: 76, vol: 0.62, loop: true, drums: 'h.......h.....h.',
    channels: [
      ch('p50', 0.24, 'pad', 'C5:8 G5:8 | F#5:16 | E5:8 B4:8 | D5:16 | C5:8 E5:8 | F#5:8 A5:8 | G5:16 | B4:16'),
      ch('p12', 0.24, 'bell', arp('CM7 D Em7 G CM7 D Em7 Bm', 4, '0.1.2.3.4.3.2.1.', 1)),
      ch('tri', 0.65, 'pad', 'C3:16 | D3:16 | E3:16 | G2:16 | C3:16 | D3:16 | E3:16 | B2:16'),
    ],
  },
  spenders: {
    bpm: 164, vol: 0.7, loop: true, drums: 'k.s.k.ssk.s.kss.',
    channels: [
      ch('p25', 0.42, 'pluck', 'A4 A4 C5 A4 E5 E5 D5 C5 | B4 B4 D5 B4 G#4 B4 D5 F5 | E5 E5 C5 E5 A5 A5 G5 E5 | F5:4 E5:4 D5:4 B4:4 | A4 A4 C5 E5 A5 A5 B5 C6 | B5 A5 G#5 F5 E5 D5 B4 G#4 | C5 C5 B4 C5 D5 D5 F5 D5 | E5:6 E5 A4:8'),
      ch('p12', 0.24, 'pluck', arp('Am E7 Am Dm Am E7 F Am', 3, '.1.1.1.1.1.1.1.1', 1)),
      ch('tri', 0.85, 'pluck', arp('Am E7 Am Dm Am E7 F Am', 2, '0.0.2.2.0.0.2.3.', 1)),
    ],
  },
  gamestonk: {
    bpm: 172, vol: 0.65, loop: true, drums: 'k.h.s.h.k.hks.h.',
    channels: [
      ch('p12', 0.45, 'pluck', 'G5 C6 E6 C6 G5 E5 G5:4 | A5 C6 F6 C6 A5:4 F5:4 | G5 B5 D6 G6 F6 D6 B5 G5 | E6:4 C6:4 G5:4 C6:4 | E6 E6 -:2 D6 C6 -:2 A5 C6 | F6 F6 -:2 E6 C6 -:2 A5 F5 | G5:1 A5:1 B5:1 C6:1 D6 E6 F6 D6 B5 G5 | C6:4 G5 E5 C5:4 -:4'),
      ch('p25', 0.22, 'pluck', arp('C F G C Am F G C', 4, '0120120101201201', 1)),
      ch('tri', 0.85, 'pluck', arp('C F G C Am F G C', 2, '0.3.0.3.0.3.2.3.', 1)),
    ],
  },
  booth: {
    bpm: 124, vol: 0.85, loop: true, drums: 'k.h.c.hkk.h.c.hh',
    channels: [
      ch('p25', 0.46, 'hold', 'C#5:3 E5:3 F#5:4 E5 C#5:4 | D5:3 D5:3 F#5:4 A5:6 | G#5:3 F#5:3 E5:4 C#5 E5:4 | F#5:3 E5:3 B4:4 -:2 E5 F#5 | A5:3 G#5:3 F#5:4 E5 C#5:4 | F#5:3 A5:3 B5:4 A5:6 | C#6:3 B5:3 A5:4 G#5 E5:4 | F#5:3 G#5:3 A5:6 -:4'),
      ch('p12', 0.24, 'pluck', arp('F#m7 D A E', 4, '0.12.12.0.12.121', 1)),
      ch('tri', 0.9, 'pluck', arp('F#m D A E', 2, '0..0..0.3..0..2.', 1)),
    ],
  },
  clear: {
    bpm: 140, vol: 0.85, loop: false, drums: 'k.h.s.h.k.k.s.hh',
    channels: [
      ch('p25', 0.5, 'hold', 'G4 C5 E5 G5:4 E5 G5:4 | A5:3 A5:1 G5:4 F5:4 D5:4 | B4 D5 G5 B5:4 A5 G5:4 | C6:12 -:4 | A5:3 B5:1 C6:4 A5:4 F5:4 | G5:3 A5:1 G5:4 E5:4 C5:4 | D5 E5 F5 G5 A5:4 B5:4 | C6:16'),
      ch('p50', 0.24, 'hold', arp('C F G C F C G C', 4, '01212121')),
      ch('tri', 0.85, 'pluck', arp('C F G C F C G C', 2, '0..02.0.0..02.3.', 1)),
    ],
  },
  gameover: {
    bpm: 84, vol: 0.75, loop: false, drums: '.',
    channels: [
      ch('p25', 0.4, 'hold', '-:16 | E5:6 D5 C5:4 B4:4 | A4:6 G4 F4:4 A4:4 | G#4:8 B4:8 | A4:16'),
      ch('p50', 0.18, 'pad', '-:16 | C5:8 A4:8 | F4:8 D4:8 | E4:16 | E4:16'),
      ch('tri', 0.75, 'pad', '-:16 | A2:16 | D3:16 | E2:16 | A2:16'),
    ],
  },
};
