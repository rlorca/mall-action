/** "It's dangerous to go alone": the GameStonk cave scene, once per game. */
import { addPuff, showBanner } from '../fx';
import { award, sfx } from '../common';
import { CLERK_LINES, TEXT } from '../copy';
import { POINTS } from '../scoring';
import { EGG } from './rooms';
import type { Game, StoreSession } from '../types';

export const TYPE_RATE = 3;
export const READ_PAUSE = 60;
export const HOLD_FRAMES = 110;
export const EGG_CHARS = CLERK_LINES.reduce((n, l) => n + l.length, 0);

/** Returns true while the player must stand still. */
export function stepEgg(game: Game, S: StoreSession): boolean {
  const egg = S.egg!;
  egg.t++;
  switch (egg.phase) {
    case 'type':
      if (egg.t % TYPE_RATE === 0 && egg.chars < EGG_CHARS) {
        egg.chars++;
        if (egg.chars % 2 === 0) sfx(game, 'blip');
      }
      if (egg.t >= EGG_CHARS * TYPE_RATE + READ_PAUSE) {
        egg.phase = 'wait';
        egg.t = 0;
        sfx(game, 'powerup');
      }
      return true;
    case 'wait':
      if (Math.abs(S.x - EGG.pedestal.x) < 10 && Math.abs(S.y - EGG.pedestal.y) < 12) {
        egg.phase = 'hold';
        egg.t = 0;
        S.dir = 'down';
        sfx(game, 'itemget');
        award(game, POINTS.joke, S.x, S.y - 20);
        game.run!.inventory.push(egg.item);
        showBanner(game.fx, [TEXT.youGot(egg.item)], HOLD_FRAMES, 'item');
        return true;
      }
      return false;
    case 'hold':
      if (egg.t >= HOLD_FRAMES) {
        egg.phase = 'gone';
        egg.t = 0;
        addPuff(game.fx, EGG.clerk.x, EGG.clerk.y);
        sfx(game, 'smoke');
      }
      return true;
    case 'gone':
      if (egg.t >= 24) S.egg = null;
      return false;
  }
}
