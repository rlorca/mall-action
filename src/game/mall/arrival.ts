/** Zip line in, drop onto the roof, crouch, and take the obligatory selfie. */
import type { Pad } from '../../core/input';
import { sfx } from '../common';
import { BUTTONS } from '../../core/input';
import { cableY, FLOOR_Y } from './layout';
import type { Game, Level } from '../types';

export const ZIP_START_X = 30;
export const ZIP_RELEASE_X = 104;
/** How far below the cable the agent's feet hang. */
export const HANG = 22;
export const LAND_FRAMES = 28;
export const FLASH_FRAMES = 8;
export const SELFIE_FRAMES = 150;

export function stepArrival(game: Game, L: Level, pad: Pad): void {
  const a = L.arrival!;
  const p = L.player;
  a.t++;
  switch (a.phase) {
    case 'zip':
      if (a.t === 1) {
        p.x = ZIP_START_X;
        sfx(game, 'zip');
      }
      p.x += 0.85;
      p.y = cableY(p.x) + HANG;
      p.dir = 1;
      if (p.x >= ZIP_RELEASE_X) {
        a.phase = 'drop';
        a.t = 0;
      }
      break;
    case 'drop':
      a.vy += 0.25;
      p.x += 0.4;
      p.y = Math.min(FLOOR_Y[0]!, p.y + a.vy);
      if (p.y >= FLOOR_Y[0]!) {
        a.phase = 'land';
        a.t = 0;
        sfx(game, 'thud');
      }
      break;
    case 'land':
      if (a.t >= LAND_FRAMES) {
        a.phase = 'flash';
        a.t = 0;
        game.fx.flash = FLASH_FRAMES;
        sfx(game, 'flash');
      }
      break;
    case 'flash':
      if (a.t >= FLASH_FRAMES) {
        a.phase = 'selfie';
        a.t = 0;
      }
      break;
    case 'selfie':
      if (a.t >= SELFIE_FRAMES || (a.t > 12 && BUTTONS.some((b) => pad.pressed[b]))) {
        L.arrival = null;
        p.state = 'ground';
        p.floor = 0;
        p.safe = { floor: 0, x: p.x };
      }
      break;
  }
}
