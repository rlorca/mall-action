import { chance } from '../../core/rng';
import { addBubble, addPuff } from '../fx';
import { award, sfx } from '../common';
import { TEXT } from '../copy';
import { POINTS } from '../scoring';
import {
  CAR_H, FLOOR_Y, floorOfY, FOUNTAINS, MALL_W, SHAFT_IDS, SHAFT_W, SHAFTS, VIEW_W, WALKER_FLOOR,
} from './layout';
import { hurtPlayer } from './hurt';
import { DODGE_CHANCE, killSpy } from './spies';
import { dropLamp } from './lights';
import { sprayFountain } from './pickups';
import type { Bullet, Game, Level } from '../types';

function stoppedByCarDoors(L: Level, b: Bullet): boolean {
  return SHAFT_IDS.some((id) => {
    const s = SHAFTS[id];
    const car = L.cars[id];
    return car.moving && b.x > s.x + 2 && b.x < s.x + SHAFT_W - 2 && b.y <= car.y && b.y >= car.y - CAR_H;
  });
}

/** Give a spy its one chance per volley to duck an incoming shot. */
function considerDucking(game: Game, L: Level, b: Bullet, floor: number): void {
  for (const spy of L.spies) {
    if (spy.floor !== floor || spy.state === 'die' || spy.state === 'emerge' || spy.volleySeen === b.volley) continue;
    const gap = (spy.x - b.x) * Math.sign(b.vx);
    if (gap <= 0 || gap > 44) continue;
    spy.volleySeen = b.volley;
    if (chance(game.rng, DODGE_CHANCE)) {
      spy.state = 'duck';
      spy.t = 0;
    }
  }
}

/** True when the bullet is spent. */
function collide(game: Game, L: Level, b: Bullet): boolean {
  const floor = floorOfY(b.y);
  const fy = FLOOR_Y[floor]!;
  if (stoppedByCarDoors(L, b)) return true;

  if (floor === WALKER_FLOOR) {
    for (let i = 0; i < L.walkers.length; i++) {
      const w = L.walkers[i]!;
      if (Math.abs(b.x - w.x) > 6 || b.y < fy - 22) continue;
      if (b.owner === 'player') {
        award(game, POINTS.walker, w.x, fy - 26);
        w.hey = 60;
        addBubble(game.fx, TEXT.hey, w.x, fy - 28, { type: 'walker', i }, 60);
      }
      return true;
    }
  }

  if (b.owner === 'player') {
    if (L.cop.floor === floor && Math.abs(b.x - L.cop.x) <= 7 && b.y >= fy - 28) {
      sfx(game, 'ping');
      addPuff(game.fx, b.x, b.y);
      return true;
    }
    considerDucking(game, L, b, floor);
    for (const spy of L.spies) {
      if (spy.floor !== floor || spy.state === 'die' || spy.state === 'emerge') continue;
      const top = fy - (spy.state === 'duck' ? 11 : 22);
      if (Math.abs(b.x - spy.x) <= 6 && b.y >= top && b.y <= fy) {
        killSpy(game, L, spy, 'shot');
        return true;
      }
    }
    for (const lamp of L.lamps) {
      if (lamp.state !== 'hang' || lamp.floor !== floor) continue;
      if (Math.abs(b.x - lamp.x) <= 6 && b.y >= fy - 44 && b.y <= fy - 10) {
        dropLamp(game, lamp, b.vx > 0 ? 1 : -1);
        return true;
      }
    }
    for (let i = 0; i < FOUNTAINS.length; i++) {
      const f = FOUNTAINS[i]!;
      if (f.floor === floor && Math.abs(b.x - f.x) <= 18 && b.y >= fy - 20) {
        sprayFountain(game, L, i);
        return true;
      }
    }
    return false;
  }

  const p = L.player;
  if (p.state === 'dying' || p.state === 'booth') return false;
  const top = p.y - (p.duck ? 11 : 22);
  const bottom = p.state === 'air' ? p.y - 2 : p.y;
  if (Math.abs(b.x - p.x) <= 5 && b.y >= top && b.y <= bottom) {
    // While blinking after a respawn, shots pass straight through.
    if (p.invuln > 0 && !game.run!.powers.armor) return false;
    const armored = game.run!.powers.armor;
    const died = hurtPlayer(game, 'bullet');
    return died || armored || game.run!.powers.star > 0;
  }
  return false;
}

export function stepBullets(game: Game, L: Level): void {
  L.bullets = L.bullets.filter((b) => {
    b.x += b.vx;
    b.y += b.vy;
    if (b.x < Math.max(0, L.cam.x - 12) || b.x > Math.min(MALL_W, L.cam.x + VIEW_W + 12)) return false;
    return !collide(game, L, b);
  });
}
