import { sfx } from '../common';
import { addPopup } from '../fx';
import type { DeathCause, Game } from '../types';

/** Something hit the agent inside a store. Returns true if it had any effect. */
export function hurtInStore(game: Game, cause: DeathCause): boolean {
  const S = game.store!;
  const run = game.run!;
  if (S.death > 0 || S.invuln > 0 || run.powers.star > 0 || S.hold) return false;
  if ((cause === 'bullet' || cause === 'shoe') && run.powers.armor) {
    run.powers.armor = false;
    S.invuln = 45;
    sfx(game, 'hurt');
    addPopup(game.fx, 'ARMOR!', S.x, S.y - 14);
    return true;
  }
  S.death = 1;
  S.search = null;
  sfx(game, 'death');
  return true;
}
