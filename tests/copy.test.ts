import { describe, expect, it } from 'vitest';
import {
  ARRIVAL_POSTS, CAVE_TEXT, COMPLETE_POSTS, ELEVATOR_LINES, FLOOR_BANNERS, HEADLINES, JOKE_ITEMS, LAST_WORDS, LIMITS, PA_LINES,
  STORE_LINES, TEXT,
} from '../src/game/copy';
import { FONT, TINY, missingGlyphs, textWidth } from '../src/art/font';
import { STORES } from '../src/game/layout';
import { POWER_NAMES } from '../src/game/rules';

const VIEW_W = 256;

describe('copy fits on screen', () => {
  it('SPYGRAM posts: 10 each, captions <= 21 x 2 lines, comments <= 21', () => {
    expect(ARRIVAL_POSTS.length).toBe(10);
    expect(COMPLETE_POSTS.length).toBe(10);
    for (const p of [...ARRIVAL_POSTS, ...COMPLETE_POSTS]) {
      expect(p.caption.length).toBeLessThanOrEqual(2);
      for (const c of p.caption) expect(c.length, c).toBeLessThanOrEqual(LIMITS.caption);
      expect(p.comment.length, p.comment).toBeLessThanOrEqual(LIMITS.comment);
    }
  });
  it('speech bubbles <= 28 chars', () => {
    const bubbles = [...LAST_WORDS, ...ELEVATOR_LINES, ...Object.values(STORE_LINES).flatMap((l) => l!.map((x) => x.text)), TEXT.occupied, TEXT.hey, TEXT.copHey];
    for (const b of bubbles) expect(b.length, b).toBeLessThanOrEqual(LIMITS.bubble);
    expect(LAST_WORDS.length).toBe(8);
    expect(ELEVATOR_LINES.length).toBe(4);
  });
  it('headline lines <= 26 chars', () => {
    expect(HEADLINES.length).toBe(5);
    for (const h of HEADLINES) for (const l of h) expect(l.length, l).toBeLessThanOrEqual(LIMITS.headline);
  });
  it('PA lines and banners fit a banner box', () => {
    expect(PA_LINES.length).toBe(7);
    for (const pa of PA_LINES) for (const l of pa) expect(textWidth(l), l).toBeLessThanOrEqual(VIEW_W - 20);
    for (const b of FLOOR_BANNERS) expect(textWidth(b), b).toBeLessThanOrEqual(VIEW_W - 20);
    for (const j of JOKE_ITEMS) expect(textWidth(TEXT.youGot + j.name), j.name).toBeLessThanOrEqual(VIEW_W - 30);
    for (const n of Object.values(POWER_NAMES)) expect(textWidth(n)).toBeLessThanOrEqual(VIEW_W - 30);
    for (const l of CAVE_TEXT) expect(textWidth(l)).toBeLessThanOrEqual(VIEW_W - 36);
    for (const v of Object.values(TEXT)) expect(textWidth(v), v).toBeLessThanOrEqual(VIEW_W - 8);
  });
  it('store signs fit the 80 px storefront in the tiny font', () => {
    for (const s of STORES) {
      const txt = s.name.length * 4 - 1 <= 74 ? s.name : s.sign.join(' ');
      expect(textWidth(txt, TINY), s.name).toBeLessThanOrEqual(74);
    }
  });
  it('the fonts can draw every line of copy', () => {
    const all = [
      ...ARRIVAL_POSTS.flatMap((p) => [...p.caption, p.comment]),
      ...COMPLETE_POSTS.flatMap((p) => [...p.caption, p.comment]),
      ...LAST_WORDS, ...ELEVATOR_LINES, ...PA_LINES.flat(), ...HEADLINES.flat(), ...FLOOR_BANNERS, ...CAVE_TEXT,
      ...Object.values(STORE_LINES).flatMap((l) => l!.map((x) => x.text)), ...Object.values(TEXT), ...JOKE_ITEMS.map((j) => j.name),
    ];
    for (const l of all) expect(missingGlyphs(l, FONT), l).toEqual([]);
    for (const s of STORES) expect(missingGlyphs(s.name, TINY), s.name).toEqual([]);
  });
});
