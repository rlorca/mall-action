import type { Run } from './types';

export const POINTS = {
  spyShot: 100,
  spyHazard: 300,
  package: 500,
  powerup: 50,
  clear: 1000,
  coin: 50,
  walker: -200,
  cop: -500,
  joke: 1,
} as const;

export const TIME_BONUS_PER_SECOND = 10;
export const TIME_BONUS_LIMIT_S = 300;
export const EXTRA_LIFE_AT = 20000;

/** Add (or remove) points. Returns true if this crossed the extra-life line. */
export function addScore(run: Run, delta: number): boolean {
  run.score = Math.max(0, Math.min(999999, run.score + delta));
  if (!run.extraAwarded && run.score >= EXTRA_LIFE_AT) {
    run.extraAwarded = true;
    run.lives++;
    return true;
  }
  return false;
}

export function timeBonus(levelFrames: number): number {
  const seconds = Math.floor(levelFrames / 60);
  return Math.max(0, TIME_BONUS_LIMIT_S - seconds) * TIME_BONUS_PER_SECOND;
}
