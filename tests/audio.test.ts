import { describe, expect, it } from 'vitest';
import { SFX } from '../src/audio/sfx';
import { JINGLES, midi, parseTrack, SONGS } from '../src/audio/songs';
import { OPEN_STORES } from '../src/data/mall';

const voices = ['p1', 'p2', 'tri', 'noise'] as const;

describe('music', () => {
  it('parses notes', () => {
    expect(midi('A4')).toBe(69);
    expect(midi('C#5')).toBe(73);
    expect(midi('Bb3')).toBe(58);
    expect(parseTrack('C4:2 r:2 k')).toEqual({ events: [{ step: 0, length: 2, note: 60 }, { step: 4, length: 1, note: 'k' }], length: 5 });
    expect(() => parseTrack('H4')).toThrow();
  });

  it('has every track, with voices that loop together', () => {
    for (const [name, song] of [...Object.entries(SONGS), ...Object.entries(JINGLES)]) {
      const lengths = voices.map((v) => parseTrack(song[v]).length);
      const longest = Math.max(...lengths);
      expect(longest, name).toBeGreaterThan(15);
      for (const [i, n] of lengths.entries()) expect(longest % n, `${name} ${voices[i]}: ${lengths}`).toBe(0);
      expect(lengths.slice(0, 3), `${name} ${lengths}`).toEqual([longest, longest, longest]);
    }
  });

  it('gives each of the ten open stores its own song', () => {
    const songs = OPEN_STORES.map((id) => SONGS[id as keyof typeof SONGS]);
    expect(songs).toHaveLength(10);
    expect(new Set(songs.map((s) => s.p1)).size).toBe(10);
    expect(new Set(songs.map((s) => s.tri)).size).toBe(10);
  });

  it('keeps the mall bed quiet and sparse, and the alarm faster', () => {
    const others = Object.entries(SONGS).filter(([name]) => name !== 'mall').map(([, s]) => s.volume);
    expect(SONGS.mall.volume).toBeLessThan(Math.min(...others) * 0.8);
    const density = (name: keyof typeof SONGS): number => {
      const s = SONGS[name];
      const notes = voices.reduce((n, v) => n + parseTrack(s[v]).events.length, 0);
      return notes / (parseTrack(s.tri).length / s.grid / s.bpm) / 60;
    };
    expect(density('mall')).toBeLessThan(density('title') / 3);
    expect(SONGS.alarm.bpm).toBeGreaterThan(SONGS.mall.bpm * 2);
  });

  it('writes the music-box waltz in three-four', () => {
    // Six eighth-note steps to the bar.
    expect(SONGS.kgb.grid).toBe(2);
    expect(parseTrack(SONGS.kgb.p1).length % 6).toBe(0);
  });
});

describe('sound effects', () => {
  it('covers everything the brief lists', () => {
    for (const name of ['shot', 'enemyShot', 'jump', 'ding', 'crush', 'lamp', 'glass', 'tick', 'powerup', 'hurt', 'death', 'door',
      'blip', 'whistle', 'ping', 'coin', 'zip', 'chime', 'smoke', 'shriek', 'buzzer', 'pause'] as const) {
      expect(SFX[name].length, name).toBeGreaterThan(0);
    }
    expect(JINGLES.package).toBeDefined();
  });
});
