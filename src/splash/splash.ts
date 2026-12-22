/**
 * The FLICKERSOFT studio splash: timing only (no DOM). See README.md.
 * All timings are frames at 60 Hz.
 */
export const SPLASH_WORD = 'FLICKERSOFT';
/** Letters flicker until here, then settle solid. */
export const FLICKER_FRAMES = 64;
export const UNDERLINE_AT = 66;
export const PRESENTS_AT = 104;
export const SPLASH_FRAMES = 190;

export interface SplashState {
  t: number;
  done: boolean;
}

export type SplashSignal = 'jingle';

export function createSplash(): SplashState {
  return { t: 0, done: false };
}

/** Advance one frame. Pass skip=true when any button is pressed. */
export function stepSplash(s: SplashState, skip: boolean): SplashSignal[] {
  if (s.done) return [];
  if (skip) {
    s.done = true;
    return [];
  }
  s.t++;
  if (s.t >= SPLASH_FRAMES) s.done = true;
  return s.t === FLICKER_FRAMES ? ['jingle'] : [];
}

/**
 * Like an NES scene with too many sprites on a scanline: letters show on
 * alternate frames, with neighbours out of phase.
 */
export function letterVisible(t: number, index: number): boolean {
  return t >= FLICKER_FRAMES || (t + index) % 2 === 0;
}
