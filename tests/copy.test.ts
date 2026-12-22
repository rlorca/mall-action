import { describe, expect, it } from 'vitest';
import * as copy from '../src/game/copy';
import { FONT, ADVANCE, tinyWidth, TINY, textWidth } from '../src/art/font';
import { STORES, STORE_W } from '../src/game/mall/layout';

const { LIMITS } = copy;

/** Every string in the copy module, with the longest arguments its builders can get. */
function everyLine(): string[] {
  const out: string[] = [];
  const walk = (v: unknown, key: string) => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, k));
    else if (typeof v === 'function') {
      const arg = key === 'youGot' ? [...copy.JOKE_ITEMS].sort((a, b) => b.length - a.length)[0]!
        : key === 'highScore' || key === 'score' || key === 'total' ? '999999' : 9999;
      out.push((v as (a: unknown) => string)(arg));
    }
  };
  for (const [name, value] of Object.entries(copy)) if (name !== 'LIMITS' && name !== 'TEXT') walk(value, name);
  for (const [key, value] of Object.entries(copy.TEXT)) if (key !== 'noWebgl') walk(value, key);
  return out;
}

describe('copy', () => {
  it('has the sets the brief asks for', () => {
    expect(copy.ARRIVAL_POSTS).toHaveLength(10);
    expect(copy.MISSION_POSTS).toHaveLength(10);
    expect(copy.HEADLINES).toHaveLength(5);
    expect(copy.PA_LINES).toHaveLength(7);
    expect(copy.LAST_WORDS).toHaveLength(8);
    expect(copy.ELEVATOR_LINES).toHaveLength(4);
    expect(copy.JOKE_ITEMS).toHaveLength(5);
    expect(Object.keys(copy.STORE_LINES)).toHaveLength(9);
  });

  it('fits speech bubbles (28)', () => {
    const lines = [
      ...copy.LAST_WORDS, ...copy.ELEVATOR_LINES, ...Object.values(copy.STORE_LINES).flat().map((l) => l.text),
      copy.TEXT.occupied, copy.TEXT.hey, copy.TEXT.copShout,
    ];
    for (const l of lines) expect(l.length, l).toBeLessThanOrEqual(LIMITS.bubble);
    // And on screen with padding.
    for (const l of lines) expect(l.length * ADVANCE + 7).toBeLessThanOrEqual(254);
  });

  it('fits SPYGRAM captions (21, two lines) and comments (21)', () => {
    for (const post of [...copy.ARRIVAL_POSTS, ...copy.MISSION_POSTS]) {
      expect(post.caption.length).toBeLessThanOrEqual(LIMITS.captionLines);
      for (const l of post.caption) expect(l.length, l).toBeLessThanOrEqual(LIMITS.caption);
      expect(post.comment.length, post.comment).toBeLessThanOrEqual(LIMITS.comment);
    }
  });

  it('fits headlines (26)', () => {
    for (const h of copy.HEADLINES) for (const l of h) expect(l.length, l).toBeLessThanOrEqual(LIMITS.headline);
  });

  it('never runs off the 256px screen', () => {
    for (const l of everyLine()) expect(textWidth(l), l).toBeLessThanOrEqual(248);
    for (const l of [...copy.PA_LINES.flat(), ...copy.FLOOR_BANNERS]) {
      expect(l.length, l).toBeLessThanOrEqual(LIMITS.banner);
      expect(l.length * ADVANCE + 14, l).toBeLessThanOrEqual(254);
    }
  });

  it('fits HUD labels and store signs', () => {
    for (const n of Object.values(copy.HUD_POWER_NAMES)) expect(n.length, n).toBeLessThanOrEqual(7);
    for (const s of STORES) {
      expect(tinyWidth(s.name), s.name).toBeLessThanOrEqual(STORE_W - 4);
      for (const ch of s.name) expect(TINY[ch], s.name + ' ' + ch).toBeDefined();
    }
  });

  it('only uses characters the font can draw', () => {
    for (const l of [...everyLine(), ...STORES.map((s) => s.name), 'LEVEL P', 'SELECT: CLOSE', 'AGENT_7']) {
      for (const ch of l.toUpperCase()) expect(FONT[ch], l + ' <' + ch + '>').toBeDefined();
    }
  });
});
