import { describe, expect, it } from 'vitest';
import { createSplash, letterVisible, SPLASH_TIMING } from '../src/splash';
import { readdirSync, readFileSync } from 'node:fs';

describe('FLICKERSOFT splash', () => {
  it('flickers on alternate frames with neighbours out of phase', () => {
    for (let frame = 0; frame < SPLASH_TIMING.flickerFrames; frame++) {
      for (let i = 0; i < 11; i++) {
        expect(letterVisible(frame, i)).not.toBe(letterVisible(frame, i + 1));
        if (frame + 1 < SPLASH_TIMING.flickerFrames) expect(letterVisible(frame, i)).not.toBe(letterVisible(frame + 1, i));
      }
    }
  });

  it('flickers for about a second, then holds solid', () => {
    expect(SPLASH_TIMING.flickerFrames).toBe(60);
    for (let i = 0; i < 11; i++) expect(letterVisible(60, i) && letterVisible(61, i)).toBe(true);
  });

  it('plays the jingle once as it settles, and ends after about three seconds', () => {
    const splash = createSplash();
    const jingles: number[] = [];
    let frames = 0;
    while (!splash.done) {
      if (splash.update(false).includes('jingle')) jingles.push(splash.frame);
      frames++;
    }
    expect(jingles).toEqual([SPLASH_TIMING.flickerFrames]);
    expect(frames / 60).toBeGreaterThan(2.7);
    expect(frames / 60).toBeLessThan(3.4);
    expect(SPLASH_TIMING.presentsAt).toBeGreaterThan(SPLASH_TIMING.flickerFrames);
  });

  it('can be skipped at once', () => {
    const splash = createSplash();
    splash.update(false);
    splash.update(true);
    expect(splash.done).toBe(true);
  });

  it('draws only the visible letters', () => {
    let rects = 0;
    const ctx = { fillStyle: '', fillRect: () => rects++ } as unknown as CanvasRenderingContext2D;
    const splash = createSplash();
    splash.draw(ctx, 480, 360);
    const flickering = rects;
    for (let i = 0; i < 120; i++) splash.update(false);
    rects = 0;
    splash.draw(ctx, 480, 360);
    expect(rects).toBeGreaterThan(flickering * 1.7);
  });

  it('depends on nothing outside its own folder', () => {
    for (const file of readdirSync('src/splash').filter((f) => f.endsWith('.ts'))) {
      const source = readFileSync(`src/splash/${file}`, 'utf8');
      expect(source).not.toMatch(/from '\.\./);
    }
  });
});
