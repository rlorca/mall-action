import { EXTRA_LIFE_AT } from '../core/constants';
import { BANNERS } from '../data/copy';
import { banner, emit } from './messages';
import type { Game } from './types';

export function addScore(g: Game, points: number): void {
  const p = g.player;
  p.score = Math.max(0, Math.min(999999, p.score + points));
  if (!p.extraLifeGiven && p.score >= EXTRA_LIFE_AT) {
    p.extraLifeGiven = true;
    addLife(g);
    banner(g, BANNERS.extraLife, 'good');
  }
  g.highScore = Math.max(g.highScore, p.score);
}

export function addLife(g: Game): void {
  g.player.lives = Math.min(9, g.player.lives + 1);
  emit(g, 'extraLife');
}

export const packagesFound = (g: Game): number =>
  Object.values(g.stores).filter((s) => s.cleared).length;
