/**
 * Original compositions, one step per token. Notes like C4 or F#3, "-" holds,
 * "." rests, "|" is just a bar line. Noise track: k = kick, s = snare, h = hat.
 */
import type { MusicName } from '../game/music';

export interface Song {
  /** Seconds per step. */
  step: number;
  loop: boolean;
  /** Relative loudness. */
  volume: number;
  duty1?: 0.125 | 0.25 | 0.5;
  duty2?: 0.125 | 0.25 | 0.5;
  p1?: string;
  p2?: string;
  tri?: string;
  noise?: string;
}

const times = (n: number, pattern: string) => Array.from({ length: n }, () => pattern).join(' | ');

export const SONGS: Record<MusicName, Song> = {
  // Heroic theme.
  title: {
    step: 0.19, loop: true, volume: 1, duty1: 0.25, duty2: 0.5,
    p1: 'G4 - C5 - E5 - G5 - | F5 - E5 D5 C5 - - - | A4 - D5 - F5 - A5 - | G5 - F5 E5 D5 - - - | E5 - E5 F5 G5 - C6 - | A5 - G5 F5 E5 - D5 - | C5 - E5 G5 C6 - B5 A5 | G5 - - - G4 G4 G4 .',
    p2: 'E4 G4 E4 G4 E4 G4 E4 G4 | A3 C4 A3 C4 E4 G4 E4 G4 | F4 A4 F4 A4 F4 A4 F4 A4 | D4 G4 D4 G4 B3 D4 G4 B4 | G4 C5 G4 C5 E4 G4 E4 G4 | F4 A4 F4 A4 D4 F4 D4 F4 | E4 G4 E4 G4 F4 A4 F4 A4 | D4 G4 B4 D5 . . . .',
    tri: 'C3 - C3 - C3 - G2 - | A2 - A2 - C3 - C3 - | D3 - D3 - D3 - A2 - | G2 - G2 - G2 - B2 - | C3 - C3 - A2 - A2 - | F2 - F2 - D3 - D3 - | C3 - C3 - F2 - F2 - | G2 - G2 - G2 - . .',
    noise: times(7, 'k . h . s . h .') + ' | k k k . s s s s',
  },
  // The mall itself: a quiet, sparse bed of pads, slow bass and a rare bell.
  mall: {
    step: 0.42, loop: true, volume: 0.35, duty1: 0.5, duty2: 0.125,
    p1: 'E4 - - - - - - - | G4 - - - - - - - | F4 - - - - - - - | D4 - - - - - - -',
    p2: '. . . . . . . . | . . . . B5 - . . | . . . . . . . . | . . . . . . E6 -',
    tri: 'C3 - - - - - - - | A2 - - - - - - - | F2 - - - - - - - | G2 - - - - - - -',
  },
  // A faster spy groove with a siren on top.
  alarm: {
    step: 0.105, loop: true, volume: 1, duty1: 0.125, duty2: 0.25,
    p1: 'A5 - - - E5 - - - A5 - - - E5 - - - | A#5 - - - F5 - - - A#5 - - - F5 - - -',
    p2: 'E3 . E3 F3 . E3 G3 . E3 . E3 F3 . A#3 A3 . | E3 . E3 F3 . E3 G3 . E3 . B3 A#3 . A3 G3 F3',
    tri: 'E2 E2 . E2 F2 . E2 . G2 G2 . G2 F2 . E2 D#2 | E2 E2 . E2 F2 . E2 . A#2 A2 . G2 F2 . E2 D#2',
    noise: times(4, 'k h s h k k s h'),
  },
  // The theme, rearranged for a lift.
  elevator: {
    step: 0.21, loop: true, volume: 0.6, duty1: 0.5, duty2: 0.5,
    p1: 'E4 - G4 - C5 - E5 - | D5 - C5 B4 A4 - - - | F4 - A4 - D5 - F5 - | E5 - D5 C5 B4 - - -',
    p2: '. E4 . E4 . G4 . G4 | . C4 . C4 . E4 . E4 | . F4 . F4 . A4 . A4 | . D4 . D4 . G4 . G4',
    tri: 'C3 - - G2 C3 - G2 - | A2 - - E2 A2 - E2 - | D3 - - A2 D3 - A2 - | G2 - - D2 G2 - B2 -',
    noise: times(4, 'h . h h . h . h'),
  },
  // FOREVER 12: disco strut.
  forever12: {
    step: 0.125, loop: true, volume: 0.85, duty1: 0.25, duty2: 0.125,
    p1: 'A4 . C5 A4 . E5 . D5 C5 . A4 . G4 . A4 . | A4 . C5 A4 . E5 . G5 E5 . D5 . C5 . D5 .',
    p2: '. . E4 . . . E4 . . . D4 . . . D4 . | . . E4 . . . E4 . . . G4 . . . G4 .',
    tri: 'A2 . A3 . A2 . A3 . F2 . F3 . G2 . G3 . | A2 . A3 . A2 . A3 . C3 . C4 . G2 . G3 .',
    noise: times(4, 'k . h . s . h .'),
  },
  // RADIOSHOCK: bleepy arpeggios.
  radioshock: {
    step: 0.09, loop: true, volume: 0.8, duty1: 0.125, duty2: 0.5,
    p1: 'C5 E5 G5 B5 C6 B5 G5 E5 | A4 C5 E5 G5 A5 G5 E5 C5 | F4 A4 C5 E5 F5 E5 C5 A4 | G4 B4 D5 F5 G5 F5 D5 B4',
    p2: 'C4 - - - - - - - | A3 - - - - - - - | F3 - - - - - - - | G3 - - - - - - -',
    tri: 'C3 . C3 . . C3 . . | A2 . A2 . . A2 . . | F2 . F2 . . F2 . . | G2 . G2 . . G2 . .',
    noise: times(4, 'h . . h . . h .'),
  },
  // KGB TOYS: music-box waltz in 3/4.
  kgbtoys: {
    step: 0.2, loop: true, volume: 0.85, duty1: 0.125, duty2: 0.125,
    p1: 'B4 - E5 - G5 - | F#5 - E5 - D#5 - | E5 - F#5 - G5 - | F#5 - - - B4 - | C5 - E5 - A5 - | G5 - F#5 - E5 - | D#5 - E5 - F#5 - | E5 - - - . .',
    p2: '. . G4 . G4 . | . . F#4 . F#4 . | . . G4 . G4 . | . . A4 . A4 . | . . A4 . A4 . | . . G4 . G4 . | . . F#4 . F#4 . | . . G4 . . .',
    tri: 'E3 - . . . . | B2 - . . . . | E3 - . . . . | B2 - . . . . | A2 - . . . . | E3 - . . . . | B2 - . . . . | E3 - . . . .',
  },
  // HOT SPY ON A STICK: boardwalk polka.
  hotspy: {
    step: 0.12, loop: true, volume: 0.9, duty1: 0.25, duty2: 0.25,
    p1: 'C5 E5 G5 E5 C6 - G5 - | A5 G5 F5 E5 D5 - - . | D5 F5 A5 F5 B5 - A5 - | G5 F5 E5 D5 C5 - - .',
    p2: '. E4 . E4 . E4 . E4 | . F4 . F4 . F4 . F4 | . F4 . F4 . F4 . F4 | . E4 . E4 . E4 . E4',
    tri: 'C3 . G2 . C3 . G2 . | F2 . C3 . G2 . D3 . | G2 . D3 . G2 . D3 . | C3 . G2 . C3 . . .',
    noise: times(4, 'k . s . k . s .'),
  },
  // FOOT LOCKPICKER: stadium march.
  footlockpicker: {
    step: 0.135, loop: true, volume: 0.9, duty1: 0.5, duty2: 0.25,
    p1: 'G4 - G4 G4 C5 - - - | E5 - D5 E5 C5 - - - | F5 - F5 F5 A5 - G5 F5 | E5 - D5 - C5 - . .',
    p2: 'E4 - E4 E4 E4 - - - | G4 - F4 G4 E4 - - - | A4 - A4 A4 C5 - - - | G4 - B4 - E4 - . .',
    tri: 'C3 - G2 - C3 - G2 - | C3 - G2 - C3 - G2 - | F2 - C3 - F2 - C3 - | G2 - G2 - C3 - . .',
    noise: times(4, 'k . s s k . s .'),
  },
  // SAM BADDY: rock riff.
  sambaddy: {
    step: 0.12, loop: true, volume: 0.9, duty1: 0.25, duty2: 0.25,
    p1: 'E4 E4 . G4 E4 . A4 G4 E4 E4 . B4 A4 . G4 . | E4 E4 . G4 E4 . A4 G4 D4 D4 . E4 . . . .',
    p2: 'B3 B3 . D4 B3 . E4 D4 B3 B3 . F#4 E4 . D4 . | B3 B3 . D4 B3 . E4 D4 A3 A3 . B3 . . . .',
    tri: 'E2 . E2 . E2 . E2 . E2 . E2 . G2 . A2 . | E2 . E2 . E2 . E2 . D2 . D2 . E2 . . .',
    noise: times(4, 'k h s h k k s h'),
  },
  // CROOKSTONE: lounge bossa nova.
  crookstone: {
    step: 0.165, loop: true, volume: 0.75, duty1: 0.5, duty2: 0.125,
    p1: 'E5 - . G5 - . B5 A5 - - . G5 E5 - - - | D5 - . F5 - . A5 G5 - - . E5 D5 - - -',
    p2: '. G4 . . G4 . . G4 . G4 . . G4 . . G4 | . F4 . . F4 . . F4 . F4 . . F4 . . F4',
    tri: 'C3 - . C3 G2 - . G2 C3 - . C3 G2 - . G2 | D3 - . D3 A2 - . A2 D3 - . D3 G2 - . G2',
    noise: times(2, 'h . k h . h k . h . k h . h k .'),
  },
  // SHARPER IMAGINE: dreamy synth pads.
  sharper: {
    step: 0.3, loop: true, volume: 0.7, duty1: 0.5, duty2: 0.5,
    p1: 'E5 - - - G5 - - - | F#5 - - - D5 - - - | C5 - - - E5 - - - | D5 - - - B4 - - -',
    p2: 'G4 - - - B4 - - - | A4 - - - F#4 - - - | E4 - - - G4 - - - | F#4 - - - D4 - - -',
    tri: 'C3 - - - - - - - | D3 - - - - - - - | A2 - - - - - - - | B2 - - - - - - -',
  },
  // SPENDER'S GIFTS: surf groove.
  spenders: {
    step: 0.11, loop: true, volume: 0.85, duty1: 0.25, duty2: 0.125,
    p1: 'E5 E5 E5 E5 F5 F5 E5 - D#5 D#5 D#5 D#5 E5 - B4 - | E5 E5 E5 E5 G5 G5 F5 - E5 D#5 C5 B4 E5 - - -',
    p2: 'G#4 . G#4 . A4 . G#4 . F#4 . F#4 . G#4 . F#4 . | G#4 . G#4 . B4 . A4 . G#4 . F#4 . G#4 . . .',
    tri: 'E2 . B2 . E2 . B2 . B1 . F#2 . B1 . F#2 . | E2 . B2 . C3 . A2 . E2 . B2 . E2 . . .',
    noise: times(4, 'k h s h k h s s'),
  },
  // GAMESTONK: hyper game-menu jingle.
  gamestonk: {
    step: 0.08, loop: true, volume: 0.8, duty1: 0.125, duty2: 0.25,
    p1: 'C5 G5 E5 C6 C5 G5 E5 C6 D5 A5 F5 D6 D5 A5 F5 D6 | E5 B5 G5 E6 E5 B5 G5 E6 F5 C6 A5 F6 G5 D6 B5 G6',
    p2: 'C4 - C4 - C4 - C4 - D4 - D4 - D4 - D4 - | E4 - E4 - E4 - E4 - F4 - F4 - G4 - G4 -',
    tri: 'C3 . C4 . C3 . C4 . D3 . D4 . D3 . D4 . | E3 . E4 . E3 . E4 . F3 . F4 . G3 . G4 .',
    noise: times(4, 'k . h h s . h h'),
  },
  // Listening booth, side B.
  sideB: {
    step: 0.13, loop: true, volume: 1, duty1: 0.5, duty2: 0.25,
    p1: 'C5 - E5 G5 - E5 A5 - G5 - E5 - D5 - C5 - | C5 - E5 G5 - A5 C6 - A5 - G5 - E5 D5 C5 -',
    p2: 'E4 . G4 . E4 . G4 . F4 . A4 . F4 . A4 . | E4 . G4 . A4 . C5 . G4 . B4 . G4 . . .',
    tri: 'C3 - - G2 C3 - - . F2 - - C3 F2 - - . | A2 - - E3 A2 - - . G2 - - D3 G2 - - .',
    noise: times(4, 'k . s . k k s .'),
  },
  // Level clear jingle.
  clear: {
    step: 0.12, loop: false, volume: 1, duty1: 0.25, duty2: 0.5,
    p1: 'C5 E5 G5 C6 - G5 C6 E6 - - - D6 C6 - - - | E6 - D6 - C6 - - - - - - - . . . .',
    p2: 'E4 G4 C5 E5 - E5 G5 C6 - - - B5 G5 - - - | G5 - F5 - E5 - - - - - - - . . . .',
    tri: 'C3 - C3 - G2 - G2 - C3 - - - - - . . | G2 - G2 - C3 - - - - - - - . . . .',
    noise: 'k . k . s . . . k . . . . . . . | s . s . k . . . . . . . . . . .',
  },
  // Closing time.
  gameover: {
    step: 0.22, loop: false, volume: 1, duty1: 0.25, duty2: 0.5,
    p1: 'G4 - F4 - E4 - D4 - | C4 - - - - - . .',
    p2: 'E4 - D4 - C4 - B3 - | G3 - - - - - . .',
    tri: 'C3 - - - G2 - - - | C2 - - - - - . .',
  },
};

export interface NoteEvent {
  /** Step the note starts on. */
  at: number;
  /** Length in steps. */
  len: number;
  /** MIDI note number, or a drum letter on the noise track. */
  note: number | 'k' | 's' | 'h';
}

export interface Track {
  steps: number;
  notes: NoteEvent[];
}

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function midi(token: string): number | null {
  const m = /^([A-G])(#?)([0-8])$/.exec(token);
  if (!m) return null;
  return 12 * (Number(m[3]) + 1) + SEMITONES[m[1]!]! + (m[2] ? 1 : 0);
}

export function freq(note: number): number {
  return 440 * 2 ** ((note - 69) / 12);
}

export function parseTrack(text: string, noise = false): Track {
  const notes: NoteEvent[] = [];
  let step = 0;
  let current: NoteEvent | null = null;
  for (const token of text.split(/\s+/)) {
    if (!token || token === '|') continue;
    if (token === '-') {
      if (current) current.len++;
    } else if (token === '.') {
      current = null;
    } else {
      let note: NoteEvent['note'];
      if (noise) {
        if (token !== 'k' && token !== 's' && token !== 'h') throw new Error('bad drum ' + token);
        note = token;
      } else {
        const n = midi(token);
        if (n === null) throw new Error('bad note ' + token);
        note = n;
      }
      current = { at: step, len: 1, note };
      notes.push(current);
    }
    step++;
  }
  return { steps: step, notes };
}
