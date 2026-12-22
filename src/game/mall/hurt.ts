import { addPopup, shake } from '../fx';
import { sfx } from '../common';
import type { DeathCause, Game } from '../types';

export const DEATH_FRAMES = 90;
export const RESPAWN_INVULN = 120;

/** Something hit the agent. Returns true if it was fatal. */
export function hurtPlayer(game: Game, cause: DeathCause): boolean {
  const L = game.level!;
  const run = game.run!;
  const p = L.player;
  if (p.state === 'dying' || L.exited) return false;
  // Being squashed or falling is not something invulnerability helps with.
  const physical = cause === 'crush' || cause === 'fall';
  if (!physical && (p.invuln > 0 || run.powers.star > 0)) return false;
  if ((cause === 'bullet' || cause === 'shoe') && run.powers.armor) {
    run.powers.armor = false;
    p.invuln = 45;
    sfx(game, 'hurt');
    addPopup(game.fx, 'ARMOR!', p.x, p.y - 26);
    return false;
  }
  p.state = 'dying';
  p.deathT = 0;
  p.deathCause = cause;
  p.kick = false;
  p.duck = false;
  p.slide = 0;
  p.esc = null;
  p.frozen = 0;
  sfx(game, 'death');
  if (cause === 'crush' || cause === 'lamp' || cause === 'disco') shake(game.fx, 16);
  return true;
}
