/** Hanging lamps fall; disco balls fall and then roll. */
import { shake } from '../fx';
import { sfx } from '../common';
import { FLOOR_Y, MALL_W } from './layout';
import { classify, shaftAt } from './elevator';
import { hurtPlayer } from './hurt';
import { killSpy } from './spies';
import type { Game, Lamp, Level } from '../types';

export const DARK_FRAMES = 120;
export const ROLL_SPEED = 2.2;

export function dropLamp(game: Game, lamp: Lamp, dir: 1 | -1): void {
  if (lamp.state !== 'hang') return;
  lamp.state = 'fall';
  lamp.vy = 0;
  lamp.dir = dir;
  sfx(game, 'lampFall');
}

function flatten(game: Game, L: Level, lamp: Lamp, radius: number): void {
  const fy = FLOOR_Y[lamp.floor]!;
  const cause = lamp.kind === 'disco' ? 'disco' : 'lamp';
  for (const spy of L.spies) {
    if (spy.floor === lamp.floor && spy.state !== 'die' && Math.abs(spy.x - lamp.x) <= radius) {
      killSpy(game, L, spy, cause);
    }
  }
  const p = L.player;
  if (p.state !== 'booth' && p.floor === lamp.floor && Math.abs(p.x - lamp.x) <= radius && p.y > fy - 14) {
    hurtPlayer(game, cause);
  }
}

export function stepLights(game: Game, L: Level): void {
  for (const lamp of L.lamps) {
    const fy = FLOOR_Y[lamp.floor]!;
    if (lamp.state === 'fall') {
      lamp.vy += 0.3;
      lamp.y = Math.min(fy, lamp.y + lamp.vy);
      flatten(game, L, lamp, 9);
      if (lamp.y < fy) continue;
      shake(game.fx, 10);
      if (lamp.kind === 'lamp') {
        lamp.state = 'gone';
        sfx(game, 'glass');
        L.dark.push({ floor: lamp.floor, x0: lamp.x - 44, x1: lamp.x + 44, t: DARK_FRAMES });
      } else {
        lamp.state = 'roll';
        sfx(game, 'thud');
      }
    } else if (lamp.state === 'roll') {
      lamp.x += lamp.dir * ROLL_SPEED;
      flatten(game, L, lamp, 8);
      if (lamp.x < 8 || lamp.x > MALL_W - 8) {
        lamp.state = 'gone';
        sfx(game, 'glass');
        continue;
      }
      const shaft = shaftAt(lamp.floor, lamp.x);
      if (!shaft) continue;
      const kind = classify(L.cars[shaft], lamp.floor);
      if (kind === 'pit') {
        lamp.state = 'sink';
        lamp.vy = 0;
      } else if (kind === 'blocked') {
        lamp.state = 'gone';
        sfx(game, 'glass');
      }
    } else if (lamp.state === 'sink') {
      lamp.vy += 0.3;
      lamp.y += lamp.vy;
      if (lamp.y > fy + 40) {
        lamp.state = 'gone';
        sfx(game, 'glass');
      }
    }
  }
  for (const d of L.dark) d.t--;
  L.dark = L.dark.filter((d) => d.t > 0);
}
