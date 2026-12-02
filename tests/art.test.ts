import { describe, expect, it } from 'vitest';
import { MALL_TILES, REQUIRED_SPRITES, SPRITES, THEMES, THEME_TILE_KINDS, TILES } from '../src/art/index';
import { colorsUsed } from '../src/art/pixel';

describe('sprites', () => {
  it.each(REQUIRED_SPRITES.map((s) => [s.name, s] as const))('%s exists at the right size with <= 3 colours', (_n, spec) => {
    const s = SPRITES[spec.name];
    expect(s, spec.name).toBeDefined();
    expect(s.w).toBe(spec.w);
    expect(s.h).toBe(spec.h);
    expect(s.frames.length).toBeGreaterThanOrEqual(spec.frames ?? 1);
    for (const f of s.frames) {
      expect(f.length).toBe(s.w * s.h);
      for (const v of f) expect(v >= 0 && v <= 3).toBe(true);
    }
    expect(colorsUsed(s).size).toBeLessThanOrEqual(3);
    expect(s.pal.length).toBe(3);
    for (const c of s.pal) expect(c >= 0 && c < 64).toBe(true);
  });
  it('every frame draws something', () => {
    for (const [n, s] of Object.entries(SPRITES)) for (const f of s.frames) expect(f.some((v) => v > 0), n).toBe(true);
  });
});

describe('tiles', () => {
  it('every theme and mall tile exists, 16x16, 4 colours max', () => {
    const names = [...THEMES.flatMap((t) => THEME_TILE_KINDS.map((k) => `${t}_${k}`)), ...MALL_TILES];
    for (const n of names) {
      const t = TILES[n];
      expect(t, n).toBeDefined();
      expect(t.w).toBe(16);
      expect(t.h).toBe(16);
      for (const v of t.data) expect(v >= 0 && v <= 3).toBe(true);
    }
  });
  it('opened fixtures look different from closed ones', () => {
    for (const th of THEMES) {
      expect(TILES[`${th}_fixture_side`].data).not.toEqual(TILES[`${th}_fixture_side_open`].data);
      expect(TILES[`${th}_fixture_top`].data).not.toEqual(TILES[`${th}_fixture_top_open`].data);
    }
  });
});
