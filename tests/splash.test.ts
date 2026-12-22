import { describe, expect, it } from 'vitest';
import { createSplash, FLICKER_FRAMES, letterVisible, SPLASH_FRAMES, SPLASH_WORD, stepSplash } from '../src/splash/splash';
import { drawSplash, RAINBOW } from '../src/splash/draw';
import { PALETTE } from '../src/art/palette';
import { SPLASH_JINGLE } from '../src/splash/jingle';

describe('FLICKERSOFT splash', () => {
  it('flickers letters on alternate frames with neighbours out of phase', () => {
    for (let t = 0; t < FLICKER_FRAMES; t++) {
      for (let i = 0; i < SPLASH_WORD.length - 1; i++) {
        expect(letterVisible(t, i)).not.toBe(letterVisible(t, i + 1));
        if (t + 1 < FLICKER_FRAMES) expect(letterVisible(t, i)).not.toBe(letterVisible(t + 1, i));
      }
    }
  });

  it('flickers for about a second and then settles solid', () => {
    expect(FLICKER_FRAMES).toBeGreaterThanOrEqual(50);
    expect(FLICKER_FRAMES).toBeLessThanOrEqual(75);
    for (let i = 0; i < SPLASH_WORD.length; i++) expect(letterVisible(FLICKER_FRAMES, i)).toBe(true);
  });

  it('plays its jingle once and finishes after about three seconds', () => {
    const s = createSplash();
    const signals: string[] = [];
    let frames = 0;
    while (!s.done && frames < 1000) {
      signals.push(...stepSplash(s, false));
      frames++;
    }
    expect(signals).toEqual(['jingle']);
    expect(frames).toBe(SPLASH_FRAMES);
    expect(frames / 60).toBeGreaterThan(2.5);
    expect(frames / 60).toBeLessThan(3.5);
    expect(SPLASH_JINGLE.length).toBeGreaterThan(3);
  });

  it('can be skipped with any button', () => {
    const s = createSplash();
    stepSplash(s, true);
    expect(s.done).toBe(true);
  });

  it('draws with master palette colours only', () => {
    const used = new Set<string>();
    const ctx = { fillStyle: '' as string, fillRect() { used.add(this.fillStyle); } };
    const s = createSplash();
    for (let t = 0; t < SPLASH_FRAMES; t += 7) {
      s.t = t;
      drawSplash(ctx, s, 256, 240);
    }
    for (const c of [...used, ...RAINBOW]) expect(PALETTE, c).toContain(c);
  });
});
