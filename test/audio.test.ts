import { describe, expect, it } from 'vitest';
import { EFFECTS } from '../src/audio/audio';
import { SONGS, freq, midi, parseNotes } from '../src/audio/songs';
import { STORES } from '../src/game/layout';

describe('music data', () => {
  it('every channel of a song has the same length', () => {
    for (const [name, s] of Object.entries(SONGS)) {
      const len = s.channels.map((c) => parseNotes(c.notes).length);
      const max = Math.max(...len);
      for (const l of len) expect(max % l, name + ' ' + len.join('/')).toBe(0);
      expect(max % s.drums.length, name + ' drums').toBe(0);
      expect(s.drums, name).toMatch(/^[kshotc.]+$/);
    }
  });
  it('one distinct song per open store, plus the scenes', () => {
    const open = STORES.filter((s) => s.role !== 'closed').map((s) => s.id);
    expect(open).toHaveLength(10);
    const tunes = open.map((id) => SONGS[id as keyof typeof SONGS].channels[0]!.notes);
    expect(new Set(tunes).size).toBe(10);
    for (const id of ['title', 'mall', 'alarm', 'elevator', 'booth', 'clear', 'gameover'] as const) expect(SONGS[id]).toBeDefined();
  });
  it('the mall is quieter than everything else, and the toy store waltzes', () => {
    for (const [name, s] of Object.entries(SONGS)) if (name !== 'mall') expect(SONGS.mall.vol).toBeLessThan(s.vol * 0.7);
    expect(SONGS.kgb.drums).toHaveLength(12);
  });
  it('notes parse to sensible pitches', () => {
    expect(freq(midi('A4'))).toBe(440);
    expect(midi('C4')).toBe(60);
    expect(midi('Bb3')).toBe(midi('A#3'));
    for (const s of Object.values(SONGS)) for (const c of s.channels) for (const n of parseNotes(c.notes).notes) expect(n.midi > 24 && n.midi < 100).toBe(true);
    expect(() => parseNotes('H4')).toThrow();
  });
  it('every sound effect is audible', () => {
    for (const [name, list] of Object.entries(EFFECTS)) {
      expect(list.length, name).toBeGreaterThan(0);
      for (const [, a, , at, dur, vol] of list) expect(a > 0 && at >= 0 && dur > 0 && vol > 0, name).toBe(true);
    }
  });
});
