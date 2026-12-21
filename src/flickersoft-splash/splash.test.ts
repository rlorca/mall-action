import { describe, expect, it } from 'vitest';
import { JINGLE, Splash, TIMING, WORD, letterVisible } from './index';

const make = (onJingle?: () => void): Splash<string> => new Splash<string>({ rainbow: ['r', 'g', 'b'], background: 'k', text: 'w', ...(onJingle ? { onJingle } : {}) });
describe('FLICKERSOFT splash', () => {
  it('flickers on alternate frames with neighbours out of phase', () => {
    for (let t = TIMING.flicker; t < TIMING.settle - 1; t++) for (let i = 0; i < WORD.length - 1; i++) {
      expect(letterVisible(i, t)).not.toBe(letterVisible(i, t + 1));
      expect(letterVisible(i, t)).not.toBe(letterVisible(i + 1, t));
    }
  });
  it('flickers for about a second, then settles solid', () => {
    expect(TIMING.settle - TIMING.flicker).toBeGreaterThanOrEqual(50);
    expect(TIMING.settle - TIMING.flicker).toBeLessThanOrEqual(75);
    for (let t = TIMING.settle; t < TIMING.done; t++) for (let i = 0; i < WORD.length; i++) expect(letterVisible(i, t)).toBe(true);
  });
  it('starts black, lasts about three seconds and plays the jingle once', () => {
    let jingles = 0;
    const s = make(() => jingles++);
    expect(letterVisible(0, 0)).toBe(false);
    let n = 0;
    while (!s.done && n < 1000) { s.step(); n++; }
    expect(n).toBeGreaterThan(160);
    expect(n).toBeLessThan(215);
    expect(jingles).toBe(1);
    expect(JINGLE.length).toBeGreaterThan(4);
  });
  it('can be skipped at any time', () => {
    const s = make();
    s.step();
    s.step(true);
    expect(s.done).toBe(true);
  });
  it('draws inside the screen', () => {
    const s = make();
    while (!s.done) {
      s.step();
      s.draw({ rect: (x, y, w, h) => { expect(x).toBeGreaterThanOrEqual(0); expect(x + w).toBeLessThanOrEqual(256); expect(y).toBeGreaterThanOrEqual(0); expect(y + h).toBeLessThanOrEqual(240); } });
    }
  });
});
