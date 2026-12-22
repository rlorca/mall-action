import { describe, expect, it } from 'vitest';
import { freq, midi, parseTrack, SONGS } from '../src/audio/songs';
import { SFX } from '../src/audio/sfx';
import { STORES } from '../src/game/mall/layout';

describe('music', () => {
  it('parses notes and holds', () => {
    expect(midi('A4')).toBe(69);
    expect(freq(69)).toBe(440);
    expect(midi('C#4')).toBe(61);
    expect(midi('H4')).toBeNull();
    const t = parseTrack('C4 - - . E4 | G4 -');
    expect(t.steps).toBe(7);
    expect(t.notes.map((n) => [n.at, n.len])).toEqual([[0, 3], [4, 1], [5, 2]]);
    expect(() => parseTrack('X9')).toThrow();
    expect(() => parseTrack('z', true)).toThrow();
  });

  it('has tracks of equal length in every song', () => {
    for (const [name, song] of Object.entries(SONGS)) {
      const lengths = (['p1', 'p2', 'tri', 'noise'] as const)
        .filter((v) => song[v])
        .map((v) => parseTrack(song[v]!, v === 'noise').steps);
      expect(new Set(lengths).size, name + ' ' + lengths.join()).toBe(1);
    }
  });

  it('has a distinct song for each of the ten open stores, plus the rest', () => {
    const open = STORES.filter((s) => s.role !== 'closed').map((s) => s.id);
    expect(open).toHaveLength(10);
    const melodies = new Set(open.map((id) => SONGS[id as keyof typeof SONGS].p1));
    expect(melodies.size).toBe(10);
    for (const name of ['title', 'mall', 'alarm', 'elevator', 'sideB', 'clear', 'gameover'] as const) expect(SONGS[name]).toBeDefined();
  });

  it('keeps the mall ambience sparse and much quieter, and the waltz in three', () => {
    for (const [name, song] of Object.entries(SONGS)) {
      if (name !== 'mall') expect(song.volume, name).toBeGreaterThan(SONGS.mall.volume * 1.5);
    }
    expect(SONGS.mall.noise).toBeUndefined();
    expect(parseTrack(SONGS.kgbtoys.p1!).steps % 6).toBe(0);
    expect(SONGS.alarm.step).toBeLessThan(SONGS.title.step);
  });
});

describe('sound effects', () => {
  it('has audible, sensible layers for every effect', () => {
    for (const [name, layers] of Object.entries(SFX)) {
      expect(layers.length, name).toBeGreaterThan(0);
      for (const l of layers) {
        expect(l.f[0] > 0 && l.f[1] > 0 && l.len > 0 && l.vol > 0 && l.at >= 0, name).toBe(true);
        expect(l.at + l.len, name).toBeLessThan(2);
      }
    }
  });
});
