/**
 * Tiny MML (Music Macro Language) parser for the 4-channel NES-style songs. Pure; runs in Node.
 *
 * Time base: 96 ticks per whole note (quarter = 24, eighth = 12, sixteenth = 6, 32nd = 3, eighth-triplet = 8).
 *
 * Commands (lower case, optional number right after):
 *   c d e f g a b   note; then optional accidental (+ or # sharp, - flat), length (1,2,3,4,6,8,12,16,24,32,48,96)
 *                   and dots ("e8." = dotted eighth). No length = current default (see `l`).
 *   r               rest (same length syntax)
 *   ^               tie: extend the previous note/rest by a length ("c4^16")
 *   o<n>            octave (o4 contains middle C, midi 60); > and < step one octave up/down
 *   l<n>            default length
 *   v<0-15>         volume (NES 4-bit)
 *   @<0-3>          pulse duty: 0 = 12.5 %, 1 = 25 %, 2 = 50 %, 3 = 75 %
 *   q<1-8>          gate: the note sounds for q/8 of its length (8 = legato)
 *   y<n>            NES-style decay: volume drops one step every n frames (0 = sustain)
 *   s<n>            swell: attack ramp in frames (0 = instant), for soft pads
 *   w<n>            vibrato depth in cents (0 = off)
 *   _<n>            transpose in semitones, e.g. _-5, _7, _0
 *   [ ... ]n        repeat the bracketed part n times (default 2); nesting allowed
 * Drums (noise channel), upper case, same length syntax:
 *   K kick, S snare, H closed hat, O open hat, C crash, M metallic tick (short-mode LFSR), T tom, B brush/shaker
 * Whitespace and '|' (bar lines) are ignored.
 */

export const TICKS_PER_WHOLE = 96;
export const TICKS_PER_BEAT = 24;

export type DrumId = 'K' | 'S' | 'H' | 'O' | 'C' | 'M' | 'T' | 'B';
export const DRUM_IDS: readonly DrumId[] = ['K', 'S', 'H', 'O', 'C', 'M', 'T', 'B'];

export interface NoteEvent {
  /** start, in ticks from the beginning of the channel */
  tick: number;
  /** ticks until the next event slot (the written length) */
  len: number;
  /** sounding ticks (len * q/8, at least 1) */
  gate: number;
  /** MIDI note number for melodic notes, null for drums */
  midi: number | null;
  drum: DrumId | null;
  vol: number;
  duty: number;
  decay: number;
  attack: number;
  vib: number;
}

export interface ParsedChannel {
  events: NoteEvent[];
  totalTicks: number;
}

export class MmlError extends Error {}

const SEMITONE: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

/** Expand [..]n repeats textually, innermost first. */
export function expandRepeats(src: string): string {
  let s = src;
  const re = /\[([^[\]]*)\](\d*)/;
  for (let guard = 0; guard < 10000; guard++) {
    const m = re.exec(s);
    if (!m) break;
    const n = m[2] === '' ? 2 : parseInt(m[2], 10);
    s = s.slice(0, m.index) + m[1].repeat(n) + s.slice(m.index + m[0].length);
  }
  if (s.includes('[') || s.includes(']')) throw new MmlError('unbalanced [ ] in MML');
  return s;
}

export interface ChannelDefaults {
  octave?: number;
  length?: number;
  vol?: number;
  duty?: number;
  gate?: number;
}

export function parseMML(source: string, defaults: ChannelDefaults = {}): ParsedChannel {
  const s = expandRepeats(source);
  let i = 0;
  let octave = defaults.octave ?? 4;
  let defLen = TICKS_PER_WHOLE / (defaults.length ?? 4);
  let vol = defaults.vol ?? 12;
  let duty = defaults.duty ?? 2;
  let q = defaults.gate ?? 7;
  let decay = 0;
  let attack = 0;
  let vib = 0;
  let transpose = 0;
  let tick = 0;
  const events: NoteEvent[] = [];
  let last: NoteEvent | null = null; // last emitted note (for ties); null after a rest

  const err = (msg: string): never => {
    throw new MmlError(`${msg} at ${i} near "${s.slice(Math.max(0, i - 8), i + 8)}"`);
  };
  const readInt = (signed = false): number | null => {
    let j = i;
    if (signed && (s[j] === '-' || s[j] === '+')) j++;
    while (j < s.length && s[j] >= '0' && s[j] <= '9') j++;
    const txt = s.slice(i, j);
    if (txt === '' || txt === '-' || txt === '+') return null;
    i = j;
    return parseInt(txt, 10);
  };
  const readLen = (): number => {
    const n = readInt();
    let base = defLen;
    if (n !== null) {
      if (n <= 0 || TICKS_PER_WHOLE % n !== 0) err(`bad length ${n}`);
      base = TICKS_PER_WHOLE / n;
    }
    let total = base;
    let add = base;
    while (s[i] === '.') {
      i++;
      add /= 2;
      total += add;
    }
    if (!Number.isInteger(total)) err('dotted length is not a whole number of ticks');
    return total;
  };
  const gateOf = (len: number): number => Math.max(1, Math.round((len * q) / 8));
  const needInt = (signed = false): number => {
    const n = readInt(signed);
    if (n === null) err('number expected');
    return n as number;
  };

  while (i < s.length) {
    const c = s[i];
    if (c === ' ' || c === '\n' || c === '\t' || c === '\r' || c === '|') {
      i++;
      continue;
    }
    i++;
    if (c in SEMITONE) {
      let semi = SEMITONE[c];
      while (s[i] === '+' || s[i] === '#' || s[i] === '-') {
        semi += s[i] === '-' ? -1 : 1;
        i++;
      }
      const len = readLen();
      const midi = 12 * (octave + 1) + semi + transpose;
      const ev: NoteEvent = { tick, len, gate: gateOf(len), midi, drum: null, vol, duty, decay, attack, vib };
      events.push(ev);
      last = ev;
      tick += len;
    } else if ((DRUM_IDS as readonly string[]).includes(c)) {
      const len = readLen();
      const ev: NoteEvent = { tick, len, gate: len, midi: null, drum: c as DrumId, vol, duty, decay, attack, vib };
      events.push(ev);
      last = ev;
      tick += len;
    } else if (c === 'r') {
      tick += readLen();
      last = null;
    } else if (c === '^') {
      const len = readLen();
      if (last) {
        last.len += len;
        last.gate = last.drum ? last.len : gateOf(last.len);
      }
      tick += len;
    } else if (c === 'o') {
      octave = needInt();
    } else if (c === '>') {
      octave++;
    } else if (c === '<') {
      octave--;
    } else if (c === 'l') {
      defLen = readLen();
    } else if (c === 'v') {
      vol = needInt();
      if (vol < 0 || vol > 15) err('volume must be 0..15');
    } else if (c === '@') {
      duty = needInt();
      if (duty < 0 || duty > 3) err('duty must be 0..3');
    } else if (c === 'q') {
      q = needInt();
      if (q < 1 || q > 8) err('gate must be 1..8');
    } else if (c === 'y') {
      decay = needInt();
    } else if (c === 's') {
      attack = needInt();
    } else if (c === 'w') {
      vib = needInt();
    } else if (c === '_') {
      transpose = needInt(true);
    } else {
      i--;
      err(`unexpected "${c}"`);
    }
  }
  return { events, totalTicks: tick };
}
