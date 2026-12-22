/** Small helpers shared by the mall and store rules. */
import { addPopup } from './fx';
import { addScore } from './scoring';
import type { SfxName } from './events';
import type { Game } from './types';

export function sfx(game: Game, name: SfxName): void {
  game.events.push({ type: 'sfx', name });
}

/** Change the score, with a floating popup when a position is given. */
export function award(game: Game, points: number, x?: number, y?: number): void {
  const run = game.run!;
  const extra = addScore(run, points);
  if (x !== undefined && y !== undefined) addPopup(game.fx, (points > 0 ? '+' : '') + points, x, y);
  if (extra) {
    sfx(game, 'oneup');
    if (x !== undefined && y !== undefined) addPopup(game.fx, '1-UP!', x, y - 10);
  }
}

export function gainLife(game: Game): void {
  game.run!.lives = Math.min(9, game.run!.lives + 1);
  sfx(game, 'oneup');
}
