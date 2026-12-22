import { describe, expect, it } from 'vitest';
import { Bitmap, fromRows } from '../src/art/bitmap';
import { REQUIRED_SIZES, SPRITES, JOKE_ICONS } from '../src/art/registry';
import { PALETTE } from '../src/art/palette';
import { FONT, TINY } from '../src/art/font';
import { THEME_TILES } from '../src/art/tiles';
import { WINDOWS } from '../src/art/windows';
import { STORES } from '../src/game/mall/layout';
import { JOKE_ITEMS, PHOTO_STRIP_NAME } from '../src/game/copy';

describe('pixel-art pipeline', () => {
  it('parses ASCII rows and rejects ragged ones', () => {
    const b = fromRows(3, 2, ['1.2', '.3.']);
    expect([b.get(0, 0), b.get(1, 0), b.get(2, 0), b.get(1, 1)]).toEqual([1, 0, 2, 3]);
    expect(() => fromRows(3, 1, ['11'])).toThrow();
    expect(() => fromRows(2, 2, ['11'])).toThrow();
    expect(() => fromRows(2, 1, ['1x'])).toThrow();
  });

  it('mirrors and paints within bounds', () => {
    const b = new Bitmap(4, 1).rect(-2, 0, 3, 1, 2);
    expect([...b.px]).toEqual([2, 0, 0, 0]);
    expect([...b.mirror().px]).toEqual([0, 0, 0, 2]);
  });
});

describe('sprites', () => {
  it('has every required sprite at the right size', () => {
    for (const [name, [w, h]] of Object.entries(REQUIRED_SIZES)) {
      const s = SPRITES[name];
      expect(s, name).toBeDefined();
      for (const f of s!.frames) expect([name, f.w, f.h]).toEqual([name, w, h]);
    }
  });

  it('uses at most three colours plus transparent, all from the master palette', () => {
    for (const [name, s] of Object.entries(SPRITES)) {
      expect(s.colors.length, name).toBeLessThanOrEqual(3);
      for (const c of s.colors) expect(c >= 0 && c < PALETTE.length, name).toBe(true);
      for (const f of s.frames) {
        expect(f.slots().every((v) => v <= s.colors.length), name).toBe(true);
        expect(f.slots().length, name + ' is empty').toBeGreaterThan(0);
      }
    }
  });

  it('has a window display for every storefront', () => {
    for (const store of STORES) for (const d of store.windows) expect(WINDOWS[d], d).toBeDefined();
    const animated = Object.values(WINDOWS).filter((w) => w.frames.length > 1);
    expect(animated.length).toBeGreaterThan(12);
  });

  it('has an icon for every collectable joke item', () => {
    for (const item of [...JOKE_ITEMS, PHOTO_STRIP_NAME]) expect(SPRITES[JOKE_ICONS[item]!], item).toBeDefined();
  });

  it('gives every store theme a distinct closed and opened fixture', () => {
    expect(Object.keys(THEME_TILES)).toHaveLength(9);
    for (const [name, t] of Object.entries(THEME_TILES)) {
      expect([...t.f.bmp.px], name).not.toEqual([...t.fOpen.bmp.px]);
      expect([...t.g.bmp.px], name).not.toEqual([...t.gOpen.bmp.px]);
      for (const tile of Object.values(t)) expect(tile.colors.length).toBeLessThanOrEqual(4);
    }
  });

  it('has well-formed glyphs', () => {
    for (const rows of Object.values(FONT)) {
      expect(rows).toHaveLength(7);
      expect(rows.every((r) => r >= 0 && r < 32)).toBe(true);
    }
    for (const g of Object.values(TINY)) expect(g).toMatch(/^[0-7]{5}$/);
  });
});
