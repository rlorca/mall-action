/** Fountain coins, spy drops and kiosk/photo timers. */
import { chance, next, range } from '../../core/rng';
import { addPopup, addPuff } from '../fx';
import { award, gainLife, sfx } from '../common';
import { POWERUP_NAMES, TEXT } from '../copy';
import { applyPower } from '../powerups';
import { POINTS } from '../scoring';
import { FLOOR_Y, FOUNTAINS, MALL_W } from './layout';
import type { Game, Level } from '../types';

export const FOUNTAIN_COOLDOWN = 15 * 60;
export const GOLD_CHANCE = 1 / 20;
export const COIN_LIFE = 480;
export const DROP_LIFE = 600;

export function sprayFountain(game: Game, L: Level, i: number): void {
  const f = FOUNTAINS[i]!;
  addPuff(game.fx, f.x, FLOOR_Y[f.floor]! - 16);
  if (L.fountainCool[i]! > 0) {
    sfx(game, 'ping');
    return;
  }
  L.fountainCool[i] = FOUNTAIN_COOLDOWN;
  const gold = chance(game.rng, GOLD_CHANCE);
  const n = range(game.rng, 3, 5);
  for (let k = 0; k < n; k++) {
    L.coins.push({
      x: f.x + (next(game.rng) - 0.5) * 8,
      y: FLOOR_Y[f.floor]! - 18,
      vx: (next(game.rng) - 0.5) * 2.4,
      vy: -2 - next(game.rng),
      floor: f.floor,
      gold: gold && k === 0,
      t: 0,
    });
  }
  sfx(game, 'coins');
}

function touches(L: Level, x: number, y: number, floor: number): boolean {
  const p = L.player;
  return p.state !== 'dying' && p.state !== 'booth' && p.floor === floor && Math.abs(p.x - x) < 9
    && y > p.y - 24 && y - p.y < 8;
}

export function stepPickups(game: Game, L: Level): void {
  L.coins = L.coins.filter((c) => {
    c.t++;
    c.vy += 0.18;
    c.x = Math.max(4, Math.min(MALL_W - 4, c.x + c.vx));
    c.y += c.vy;
    const fy = FLOOR_Y[c.floor]!;
    if (c.y >= fy) {
      c.y = fy;
      c.vy = c.vy > 1 ? -c.vy * 0.55 : 0;
      c.vx *= 0.8;
    }
    if (c.t > 18 && touches(L, c.x, c.y, c.floor)) {
      if (c.gold) {
        gainLife(game);
        addPopup(game.fx, TEXT.goldCoin, c.x, fy - 30);
      } else {
        award(game, POINTS.coin, c.x, fy - 20);
        sfx(game, 'coins');
      }
      return false;
    }
    return c.t < COIN_LIFE;
  });

  L.drops = L.drops.filter((d) => {
    d.t++;
    d.vy += 0.18;
    d.y = Math.min(FLOOR_Y[d.floor]!, d.y + d.vy);
    if (d.y >= FLOOR_Y[d.floor]!) d.vy = 0;
    if (d.t > 10 && touches(L, d.x, d.y, d.floor)) {
      if (applyPower(game.run!.powers, d.kind)) gainLife(game);
      else sfx(game, 'powerup');
      award(game, POINTS.powerup);
      addPopup(game.fx, POWERUP_NAMES[d.kind], d.x, d.y - 24);
      return false;
    }
    return d.t < DROP_LIFE;
  });

  for (let i = 0; i < L.fountainCool.length; i++) if (L.fountainCool[i]! > 0) L.fountainCool[i]!--;
  for (let i = 0; i < L.kioskCool.length; i++) if (L.kioskCool[i]! > 0) L.kioskCool[i]!--;
  if (L.kiosk && --L.kiosk.t <= 0) L.kiosk = null;
  if (L.photo > 0) L.photo--;
}
