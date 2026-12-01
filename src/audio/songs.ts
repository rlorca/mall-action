// All original compositions, written as tracker-style strings for four NES-like
// voices: two pulse waves, a triangle and noise.
//
// A track is a list of tokens: NOTE:length in grid steps ("C#5:2"), "r" for a
// rest. Noise tokens are k (kick), s (snare), h (hat) and c (crash).
import type { TrackId } from '../rules/music';
import type { JingleName } from '../rules/types';

export interface Song {
  bpm: number;
  /** Grid steps per beat. */
  grid: number;
  volume: number;
  /** Pulse duty cycles for the two pulse voices. */
  duty: [number, number];
  p1: string;
  p2: string;
  tri: string;
  noise: string;
  /** Envelope: how much of each note's length it rings for. */
  hold?: [number, number];
}

export interface NoteEvent {
  step: number;
  length: number;
  /** MIDI note number, or a drum letter for the noise voice. */
  note: number | 'k' | 's' | 'h' | 'c';
}

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function midi(name: string): number {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  return SEMITONES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
}

export function parseTrack(track: string): { events: NoteEvent[]; length: number } {
  const events: NoteEvent[] = [];
  let step = 0;
  for (const token of track.split(/[\s|]+/).filter(Boolean)) {
    const [name, len] = token.split(':');
    const length = len ? Number(len) : 1;
    if (!(length > 0)) throw new Error(`bad length in ${token}`);
    if (name !== 'r') {
      events.push({ step, length, note: name === 'k' || name === 's' || name === 'h' || name === 'c' ? name : midi(name) });
    }
    step += length;
  }
  return { events, length: step };
}

const repeat = (phrase: string, times: number): string => Array(times).fill(phrase).join(' ');
/** The same rhythmic figure over a series of roots: "@" is the root, "^" its octave. */
const figure = (pattern: string, roots: readonly string[]): string =>
  roots.map((root) => {
    const up = `${root.slice(0, -1)}${Number(root.slice(-1)) + 1}`;
    return pattern.replaceAll('@', root).replaceAll('^', up);
  }).join(' ');
/** Arpeggiate chords: each chord is three notes, played in the given order. */
const arps = (chords: readonly string[], order: readonly number[], len = 1): string =>
  chords.map((chord) => {
    const notes = chord.split(',');
    return order.map((i) => `${notes[i]}:${len}`).join(' ');
  }).join(' ');

const TITLE_MELODY = [
  'G4:2 C5:2 E5:2 G5:6 E5:2 G5:2', 'A5:6 G5:2 F5:4 E5:4', 'D5:2 E5:2 F5:2 A5:6 G5:2 F5:2', 'G5:12 r:4',
  'G4:2 C5:2 E5:2 G5:6 A5:2 B5:2', 'C6:6 B5:2 A5:4 F5:4', 'E5:2 F5:2 G5:4 D5:4 B4:4', 'C5:12 r:4',
].join(' ');

export const SONGS: Record<TrackId, Song> = {
  // A heroic march for the title screen.
  title: {
    bpm: 126, grid: 4, volume: 0.9, duty: [0.25, 0.5], p1: TITLE_MELODY,
    p2: arps(['E4,G4,C5', 'F4,A4,C5', 'F4,A4,D5', 'G4,B4,D5', 'E4,G4,C5', 'F4,A4,C5', 'G4,B4,D5', 'E4,G4,C5'], [0, 1, 2, 1, 0, 1, 2, 1], 2),
    tri: figure('@:3 @:1 ^:2 @:2 @:3 @:1 ^:2 @:2', ['C3', 'F2', 'D3', 'G2', 'C3', 'F2', 'G2', 'C3']),
    noise: repeat('k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:1 h:1', 8),
  },
  // The mall itself: quiet soft pads, slow bass and a rare bell.
  mall: {
    bpm: 62, grid: 2, volume: 0.34, duty: [0.125, 0.5], hold: [0.5, 1],
    p1: 'r:8 r:6 E6:2 r:8 r:8 r:4 B5:1 r:3 r:8 r:8 r:2 G5:2 r:4',
    p2: 'E4:8 G4:8 D4:8 F#4:8 C4:8 E4:8 B3:8 D4:8',
    tri: 'C3:8 r:8 B2:8 r:8 A2:8 r:8 G2:8 r:4 B2:4',
    noise: 'r:64',
  },
  // Alarm: a tense spy groove with a siren figure.
  alarm: {
    bpm: 160, grid: 4, volume: 0.8, duty: [0.25, 0.125],
    p1: [repeat('E5:4 A#5:4', 4), 'B4:2 r:2 B4:1 B4:1 D5:2 E5:4 r:4', 'G5:2 r:2 F#5:2 r:2 F5:4 E5:4', repeat('B5:4 F5:4', 2), 'E5:2 D#5:2 D5:2 C#5:2 C5:2 B4:2 A#4:2 A4:2', repeat('E5:4 A#5:4', 4)].join(' '),
    p2: repeat('r:2 E4:1 r:1 r:2 G4:1 r:1 r:2 F#4:1 r:1 r:2 F4:1 r:1', 8),
    tri: figure('@:2 @:2 ^:2 @:2 @:1 @:1 ^:2 @:2 ^:2', ['E2', 'E2', 'E2', 'G2', 'E2', 'C3', 'B2', 'A#2']),
    noise: repeat('k:2 h:1 h:1 s:2 h:1 k:1 k:2 h:2 s:2 h:1 h:1', 8),
  },
  // The title theme, gone soft and syncopated for the lift.
  elevator: {
    bpm: 94, grid: 4, volume: 0.55, duty: [0.5, 0.5], hold: [0.85, 0.5],
    p1: ['r:2 G4:3 C5:3 E5:4 D5:4', 'C5:6 A4:2 r:2 C5:6', 'r:2 D5:3 F5:3 A5:4 G5:4', 'F5:3 E5:3 D5:6 r:4'].join(' '),
    p2: 'r:3 E4:2 r:3 G4:2 r:6 r:3 F4:2 r:3 A4:2 r:6 r:3 F4:2 r:3 A4:2 r:6 r:3 F4:2 r:3 B4:2 r:6',
    tri: figure('@:6 ^:2 @:6 ^:2', ['C3', 'A2', 'D3', 'G2']),
    noise: repeat('h:3 h:1 r:2 h:2', 8),
  },
  // Disco strut.
  forever: {
    bpm: 118, grid: 4, volume: 0.75, duty: [0.25, 0.125],
    p1: ['E5:2 r:1 E5:1 G5:2 A5:2 r:2 G5:2 E5:2 D5:2', 'E5:3 D5:1 C5:2 A4:6 r:4', 'C5:2 r:1 C5:1 D5:2 E5:2 r:2 G5:2 A5:2 C6:2', 'B5:3 A5:1 G5:2 E5:6 r:4'].join(' '),
    p2: repeat('r:2 C5:1 r:3 C5:1 r:1 r:2 E5:1 r:3 E5:1 r:1', 4),
    tri: figure('@:2 ^:2 @:2 ^:2 @:2 ^:2 @:2 ^:2', ['A2', 'F2', 'D2', 'E2']),
    noise: repeat('k:2 h:2 s:2 h:2 k:2 h:2 s:2 h:1 h:1', 4),
  },
  // Bleepy arpeggios.
  radio: {
    bpm: 134, grid: 4, volume: 0.65, duty: [0.125, 0.25],
    p1: [arps(['A4,C5,E5', 'G4,B4,D5', 'F4,A4,C5', 'E4,G#4,B4'], [0, 1, 2, 1, 2, 0, 1, 2, 0, 1, 2, 1, 2, 1, 0, 1]),
      arps(['A5,E5,C5', 'B5,G5,D5', 'C6,A5,F5', 'B5,G#5,E5'], [0, 2, 1, 2, 0, 2, 1, 2, 0, 1, 2, 1, 0, 1, 2, 0])].join(' '),
    p2: repeat('r:4 E5:2 r:6 D5:2 r:2 r:4 C5:2 r:6 B4:2 r:2', 4),
    tri: figure('@:4 r:2 @:2 ^:4 r:4', ['A2', 'G2', 'F2', 'E2', 'A2', 'G2', 'F2', 'E2']),
    noise: repeat('h:1 h:1 r:1 h:1 s:2 h:2 h:1 h:1 r:1 h:1 s:2 r:2', 8),
  },
  // A music-box waltz in three-four.
  kgb: {
    bpm: 152, grid: 2, volume: 0.65, duty: [0.125, 0.125], hold: [0.55, 0.35],
    p1: ['D5:2 F5:2 A5:2', 'G5:4 F5:1 E5:1', 'F5:2 E5:2 D5:2', 'C#5:4 A4:2', 'D5:2 F5:2 A5:2', 'A#5:4 A5:1 G5:1', 'A5:2 E5:2 C#5:2', 'D5:6',
      'F5:2 A5:2 C6:2', 'A#5:4 G5:2', 'E5:2 G5:2 A#5:2', 'A5:4 F5:2', 'G5:2 A#5:2 D6:2', 'C#6:4 A5:2', 'E5:2 G5:2 C#5:2', 'D5:4 r:2'].join(' '),
    p2: repeat('r:2 A4:2 A4:2 r:2 A#4:2 A#4:2 r:2 A4:2 A4:2 r:2 G4:2 G4:2', 4),
    tri: figure('@:2 r:4', ['D3', 'G2', 'D3', 'A2', 'D3', 'G2', 'A2', 'D3', 'F2', 'G2', 'C3', 'F2', 'G2', 'A2', 'A2', 'D3']),
    noise: 'r:96',
  },
  // Boardwalk polka.
  hotspy: {
    bpm: 140, grid: 4, volume: 0.75, duty: [0.5, 0.25],
    p1: ['F5:2 A5:2 C6:2 A5:2 F5:2 A5:2 C6:4', 'D6:2 C6:2 A#5:2 A5:2 G5:4 E5:4', 'G5:2 A#5:2 C6:2 A#5:2 G5:2 E5:2 C5:4', 'F5:1 G5:1 A5:2 G5:2 E5:2 F5:4 r:4',
      'A5:2 A5:1 A#5:1 C6:4 A5:2 F5:2 D5:4', 'A#5:2 A#5:1 C6:1 D6:4 A#5:2 G5:2 D5:4', 'C6:2 B5:2 C6:2 E6:2 D6:2 C6:2 A#5:2 G5:2', 'A5:4 C6:4 F5:4 r:4'].join(' '),
    p2: repeat('r:2 A4:2 r:2 A4:2 r:2 A4:2 r:2 A4:2 r:2 G4:2 r:2 G4:2 r:2 G4:2 r:2 G4:2', 4),
    tri: figure('@:2 r:2 ^:2 r:2 @:2 r:2 ^:2 r:2', ['F2', 'C3', 'C3', 'F2', 'D3', 'G2', 'C3', 'F2']),
    noise: repeat('k:2 s:2 k:2 s:2', 16),
  },
  // Stadium march.
  footlock: {
    bpm: 112, grid: 4, volume: 0.8, duty: [0.5, 0.25],
    p1: ['A#4:3 A#4:1 D5:4 F5:4 A#5:4', 'G5:6 F5:2 D#5:4 G5:4', 'F5:3 F5:1 D5:4 A#4:4 D5:4', 'C5:8 r:2 C5:2 D5:2 D#5:2',
      'F5:3 F5:1 F5:4 G5:4 A5:4', 'A#5:6 G5:2 D#5:4 G5:4', 'F5:4 D5:4 C5:4 A4:4', 'A#4:8 r:8'].join(' '),
    p2: repeat('r:4 F4:2 r:2 r:4 F4:2 r:2 r:4 G4:2 r:2 r:4 G4:2 r:2', 4),
    tri: figure('@:4 ^:4 @:4 ^:4', ['A#2', 'D#2', 'A#2', 'F2', 'F2', 'D#2', 'F2', 'A#2']),
    noise: repeat('k:2 h:1 h:1 s:2 s:1 s:1 k:2 k:2 s:1 s:1 s:1 s:1', 8),
  },
  // Rock riff.
  sambaddy: {
    bpm: 128, grid: 4, volume: 0.75, duty: [0.25, 0.25],
    p1: [repeat('E4:2 E4:1 r:1 G4:2 E4:1 r:1 A4:2 A#4:1 A4:1 G4:2 D4:2', 3), 'E4:2 E4:1 r:1 B4:2 A4:2 G4:2 F#4:2 E4:4',
      repeat('B5:4 A5:2 G5:2 E5:4 D5:2 E5:2', 2), 'G5:4 A5:4 B5:4 D6:4', 'E6:8 r:8'].join(' '),
    p2: [repeat('B3:2 B3:1 r:1 D4:2 B3:1 r:1 E4:2 F4:1 E4:1 D4:2 A3:2', 4), repeat('E4:4 r:4 G4:4 r:4', 4)].join(' '),
    tri: figure('@:2 @:2 @:2 @:2 @:2 @:2 ^:2 @:2', ['E2', 'E2', 'E2', 'E2', 'C3', 'C3', 'D3', 'E2']),
    noise: repeat('k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2', 8),
  },
  // Lounge bossa nova.
  crook: {
    bpm: 102, grid: 4, volume: 0.6, duty: [0.5, 0.5], hold: [0.8, 0.45],
    p1: ['r:2 F5:3 E5:3 D5:2 A4:6', 'r:2 D5:3 F5:3 E5:2 B4:6', 'r:2 E5:3 G5:3 B5:2 G5:6', 'A5:3 G5:3 E5:4 C5:6',
      'r:2 A5:3 G5:3 F5:2 D5:6', 'r:2 B5:3 A5:3 G5:2 F5:6', 'E5:6 B4:4 D5:6', 'C5:10 r:6'].join(' '),
    p2: repeat('r:3 F4:3 r:2 F4:2 r:6 r:3 F4:3 r:2 F4:2 r:6 r:3 E4:3 r:2 E4:2 r:6 r:3 E4:3 r:2 C#4:2 r:6', 2),
    tri: figure('@:6 @:2 ^:6 @:2', ['D3', 'G2', 'C3', 'A2', 'D3', 'G2', 'C3', 'C3']),
    noise: repeat('h:3 h:3 h:2 h:2 h:3 h:3', 8),
  },
  // Dreamy synth pads.
  sharper: {
    bpm: 70, grid: 4, volume: 0.55, duty: [0.5, 0.125], hold: [1, 0.8],
    p1: 'B4:16 C#5:8 A4:8 G#4:16 B4:8 E5:8 D#5:16 C#5:16 B4:8 G#4:8 A4:16',
    p2: arps(['E5,G#5,B5', 'A5,C#6,E6', 'C#5,E5,G#5', 'B4,E5,G#5', 'G#4,B4,D#5', 'A4,C#5,E5', 'E5,G#5,B5', 'F#5,A5,C#6'], [0, 1, 2, 1, 0, 1, 2, 1], 2),
    tri: 'E3:16 A2:16 C#3:16 E3:16 G#2:16 A2:16 E3:16 F#2:16',
    noise: repeat('r:12 h:4', 8),
  },
  // Surf groove with tremolo picking.
  spenders: {
    bpm: 150, grid: 4, volume: 0.7, duty: [0.125, 0.25],
    p1: ['E5:1 E5:1 E5:1 E5:1 F5:1 F5:1 G#5:1 G#5:1 A5:1 A5:1 G#5:1 G#5:1 F5:1 F5:1 E5:2',
      'B4:1 B4:1 C5:1 C5:1 D5:1 D5:1 E5:1 E5:1 F5:4 E5:4', 'A5:1 A5:1 A5:1 A5:1 B5:1 B5:1 C6:1 C6:1 B5:1 B5:1 A5:1 A5:1 G#5:2 F5:2',
      'E5:2 D5:1 D5:1 C5:2 B4:1 B4:1 E5:4 r:4'].join(' '),
    p2: repeat('r:2 G#4:2 r:2 G#4:2 r:2 B4:2 r:2 B4:2', 4),
    tri: figure('@:3 @:1 ^:2 @:2 @:2 ^:2 @:2 ^:2', ['E2', 'E2', 'A2', 'E2']),
    noise: repeat('k:2 h:2 s:2 k:1 k:1 h:2 k:2 s:2 h:2', 4),
  },
  // Hyper game-menu jingle.
  gamestonk: {
    bpm: 172, grid: 4, volume: 0.65, duty: [0.25, 0.125],
    p1: ['C5:1 E5:1 G5:1 C6:1 r:1 G5:1 C6:2 D6:2 B5:2 G5:4', 'A5:1 C6:1 E6:2 D6:1 C6:1 A5:2 G5:4 r:4',
      'F5:1 A5:1 C6:1 F6:1 r:1 C6:1 F6:2 E6:2 C6:2 A5:4', 'G5:2 A5:2 B5:2 D6:2 C6:4 r:4'].join(' '),
    p2: arps(['E4,G4,C5', 'E4,A4,C5', 'F4,A4,C5', 'G4,B4,D5'], [0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2]),
    tri: figure('@:2 ^:2 @:2 ^:2 @:2 ^:2 @:1 @:1 ^:2', ['C3', 'A2', 'F2', 'G2']),
    noise: repeat('k:1 h:1 h:1 k:1 s:1 h:1 k:1 h:1', 8),
  },
  // The listening booth's B side: bright pop.
  bonus: {
    bpm: 120, grid: 4, volume: 0.8, duty: [0.5, 0.25],
    p1: ['G5:3 E5:3 C5:2 D5:4 E5:4', 'D5:3 B4:3 G4:2 B4:4 D5:4', 'C5:2 E5:2 A5:4 G5:2 E5:2 C5:4', 'A4:2 C5:2 F5:4 E5:2 D5:6',
      'G5:3 E5:3 C5:2 D5:4 G5:4', 'B5:3 A5:3 G5:2 D5:8', 'E5:2 A5:2 C6:4 B5:2 A5:2 G5:4', 'F5:4 A5:4 G5:8'].join(' '),
    p2: arps(['E4,G4,C5', 'D4,G4,B4', 'E4,A4,C5', 'F4,A4,C5', 'E4,G4,C5', 'D4,G4,B4', 'E4,A4,C5', 'F4,A4,C5'], [0, 1, 2, 1, 0, 1, 2, 1], 2),
    tri: figure('@:3 @:3 ^:2 @:3 @:3 ^:2', ['C3', 'G2', 'A2', 'F2', 'C3', 'G2', 'A2', 'F2']),
    noise: repeat('k:2 h:2 s:2 h:1 k:1 r:1 k:1 h:2 s:2 h:2', 8),
  },
};

export const JINGLES: Record<JingleName, Song> = {
  clear: {
    bpm: 138, grid: 4, volume: 1, duty: [0.25, 0.5],
    p1: 'C5:2 E5:2 G5:2 C6:4 r:2 A5:2 B5:2 C6:3 B5:1 C6:2 D6:2 E6:10',
    p2: 'E4:2 G4:2 C5:2 E5:4 r:2 F5:2 G5:2 A5:3 G5:1 A5:2 B5:2 C6:10',
    tri: 'C3:6 G2:6 F2:6 G2:6 C3:10',
    noise: 's:1 s:1 s:1 s:1 k:2 r:6 s:2 s:2 k:3 r:1 s:1 s:1 s:2 c:10',
  },
  gameover: {
    bpm: 84, grid: 4, volume: 1, duty: [0.5, 0.25],
    p1: 'G5:4 D#5:4 C5:4 B4:2 C5:2 G#4:6 G4:10', p2: 'D#5:4 C5:4 G4:4 F4:4 D#4:6 D4:10',
    tri: 'C3:4 G#2:4 F2:4 G2:4 F2:6 C2:10', noise: 'r:32',
  },
  itemget: {
    bpm: 120, grid: 4, volume: 1, duty: [0.25, 0.25],
    p1: 'A4:1 C#5:1 E5:1 A5:1 B4:1 D5:1 F#5:1 B5:1 C#5:1 E5:1 G#5:1 C#6:1 E6:8', p2: 'r:2 A4:4 B4:4 E5:2 C#6:8',
    tri: 'A2:4 B2:4 C#3:4 A3:8', noise: 'r:12 c:8',
  },
  package: {
    bpm: 150, grid: 4, volume: 1, duty: [0.25, 0.5],
    p1: 'F5:1 F5:1 F5:1 F5:3 D5:2 E5:2 F5:2 E5:1 F5:9', p2: 'C5:1 C5:1 C5:1 C5:3 A#4:2 C5:2 C5:2 C5:1 C5:9',
    tri: 'F3:6 A#2:2 C3:2 F3:12', noise: 'k:1 k:1 k:1 s:3 s:4 s:2 s:1 c:9',
  },
};
