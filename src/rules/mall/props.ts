// Lamps, disco balls, fountains, coins, dropped items and the car crush rules.
import {
  AGENT_H, CAR_HALF, DISCO_SPEED, FOUNTAIN_COOLDOWN, GOLD_COIN_CHANCE, LAMP_DARK_FRAMES, LEVEL_W, POINTS,
  floorY,
} from '../../core/constants';
import { chance, int, range } from '../../core/rng';
import { BANNERS } from '../../data/copy';
import { SHAFTS } from '../../data/mall';
import { hurtAgent, invincible, killAgent } from '../damage';
import { banner, bubble, emit, fx, popup, shake } from '../messages';
import { givePowerup } from '../powerups';
import { addLife, addScore } from '../score';
import type { Facing, Fountain, Game, Lamp } from '../types';
import { agentHeight } from './agent';
import type { CarMotion } from './elevators';
import { killSpy, spyHeight } from './spies';
import { carOf, floorAt, openingState, segmentAt, serves, shaftAt } from './world';

const SHADE_H = 0.45;

export function hitLamp(g: Game, lamp: Lamp, dir: Facing): void {
  lamp.state = 'falling';
  lamp.vy = 0;
  lamp.dir = dir;
  emit(g, 'lamp');
}

function crushUnder(g: Game, lamp: Lamp, cause: 'lamp' | 'disco', reach: number, top: number): void {
  for (const spy of g.mall.spies) {
    if (spy.state === 'die' || spy.floor !== lamp.floor || Math.abs(spy.x - lamp.x) >= reach) continue;
    if (spy.y - floorY(lamp.floor) < top && spyHeight(spy) > lamp.h) killSpy(g, spy, cause);
  }
  const a = g.mall.agent;
  const rel = a.y - floorY(lamp.floor);
  if (rel > -0.5 && rel < top && rel + agentHeight(a) > lamp.h && Math.abs(a.x - lamp.x) < reach - 0.1) {
    hurtAgent(g, cause);
  }
}

function shatter(g: Game, lamp: Lamp): void {
  lamp.state = 'gone';
  const y = floorY(lamp.floor) + 0.3;
  emit(g, 'glass');
  emit(g, 'crush');
  fx(g, 'glass', lamp.x, y, -0.2, 'mall');
  shake(g, 5);
  g.mall.dark.push({ x: lamp.x, floor: lamp.floor, frames: LAMP_DARK_FRAMES });
}

export function stepLamps(g: Game): void {
  const m = g.mall;
  for (const lamp of m.lamps) {
    if (lamp.state === 'falling') {
      lamp.vy -= 0.008;
      lamp.h += lamp.vy;
      crushUnder(g, lamp, 'lamp', 0.7, SHADE_H + 1.2);
      if (lamp.h <= 0) {
        lamp.h = 0;
        if (lamp.kind === 'disco') {
          lamp.state = 'rolling';
          m.dark.push({ x: lamp.x, floor: lamp.floor, frames: LAMP_DARK_FRAMES });
          emit(g, 'crush');
          shake(g, 4);
        } else {
          shatter(g, lamp);
        }
      }
    } else if (lamp.state === 'rolling') {
      lamp.x += lamp.dir * DISCO_SPEED;
      if (lamp.x < 0.4 || lamp.x > LEVEL_W - 0.4 || (m.cop.floor === lamp.floor && Math.abs(m.cop.x - lamp.x) < 0.5)) {
        shatter(g, lamp);
        continue;
      }
      const s = shaftAt(lamp.x, lamp.floor);
      if (s) {
        const state = openingState(carOf(m, s.id), lamp.floor);
        if (state === 'pit') {
          lamp.state = 'gone';
          emit(g, 'glass');
          fx(g, 'sparks', lamp.x, floorY(lamp.floor), 0, 'mall');
          continue;
        }
        if (state === 'blocked') {
          shatter(g, lamp);
          continue;
        }
      }
      crushUnder(g, lamp, 'disco', 0.65, 0.65);
      m.walkers.forEach((w, i) => {
        if (w.floor === lamp.floor && Math.abs(w.x - lamp.x) < 0.4 && w.hey === 0) {
          w.hey = 60;
          bubble(g, { kind: 'walker', index: i }, 'HEY!', 60);
        }
      });
    }
  }
  for (const d of m.dark) d.frames--;
  m.dark = m.dark.filter((d) => d.frames > 0);
}

export function hitFountain(g: Game, f: Fountain): void {
  const m = g.mall;
  f.cooldown = FOUNTAIN_COOLDOWN;
  f.spray = 60;
  const count = int(g.rng, 3, 5);
  const gold = chance(g.rng, GOLD_COIN_CHANCE) ? int(g.rng, 0, count - 1) : -1;
  for (let i = 0; i < count; i++) {
    m.coins.push({
      id: m.nextId++, x: f.x + range(g.rng, -0.2, 0.2), y: floorY(f.floor) + 1.4, vx: range(g.rng, -0.07, 0.07),
      vy: range(g.rng, 0.07, 0.13), floor: f.floor, gold: i === gold, age: 0,
    });
  }
  emit(g, 'splash');
  emit(g, 'coin');
  fx(g, 'splash', f.x, floorY(f.floor) + 1.4, 0, 'mall');
}

export function stepFountains(g: Game): void {
  for (const f of g.mall.fountains) {
    if (f.cooldown > 0) f.cooldown--;
    if (f.spray > 0) f.spray--;
  }
}

function touching(g: Game, x: number, y: number): boolean {
  const a = g.mall.agent;
  if (a.mode !== 'normal' && a.mode !== 'frozen') return false;
  return Math.abs(a.x - x) < 0.5 && y >= a.y - 0.3 && y <= a.y + agentHeight(a) + 0.1;
}

export function stepCoins(g: Game): void {
  const m = g.mall;
  m.coins = m.coins.filter((c) => {
    c.age++;
    const base = floorY(c.floor);
    c.vy -= 0.006;
    c.x += c.vx;
    c.y += c.vy;
    if (c.y <= base) {
      c.y = base;
      c.vy = Math.abs(c.vy) < 0.025 ? 0 : -c.vy * 0.6;
      c.vx *= 0.85;
    }
    // Coins stay on the floor: they bounce back from shaft edges.
    const f = m.fountains.find((x) => x.floor === c.floor);
    const seg = segmentAt(f ? f.x : c.x, c.floor);
    if (c.x < seg.lo + 0.2 || c.x > seg.hi - 0.2) {
      c.x = Math.max(seg.lo + 0.2, Math.min(seg.hi - 0.2, c.x));
      c.vx = -c.vx;
    }
    if (c.age > 18 && touching(g, c.x, c.y + 0.2)) {
      addScore(g, POINTS.coin);
      popup(g, c.x, c.y + 0.8, 0, String(POINTS.coin), 'mall');
      emit(g, 'coin');
      if (c.gold) {
        addLife(g);
        banner(g, BANNERS.goldCoin, 'good');
      }
      return false;
    }
    return c.age < 480;
  });
}

export function stepItems(g: Game): void {
  g.mall.items = g.mall.items.filter((item) => {
    item.life--;
    if (touching(g, item.x, item.y + 0.4)) {
      popup(g, item.x, item.y + 1.2, 0, String(POINTS.powerup), 'mall');
      givePowerup(g, item.type);
      return false;
    }
    return item.life > 0;
  });
}

/**
 * Cars coming down on whoever stands (or jumps) in the opening, and cars
 * carrying a roof rider into the ceiling. A summoned car picks the agent up.
 */
export function stepCrush(g: Game, motion: CarMotion): void {
  const m = g.mall;
  const a = m.agent;
  for (const def of SHAFTS) {
    const car = carOf(m, def.id);
    const before = motion.before[def.id];
    if (car.y < before) {
      for (const spy of m.spies) {
        if (spy.state === 'die' || spy.inCar === def.id || Math.abs(spy.x - def.x) >= CAR_HALF) continue;
        const level = floorY(spy.floor);
        if (serves(def, spy.floor) && before > level + 0.01 && car.y < level + spyHeight(spy)) {
          killSpy(g, spy, 'crush');
        }
      }
      const inPlay = a.mode === 'normal' || a.mode === 'frozen';
      if (inPlay && a.inCar !== def.id && a.onRoof !== def.id && Math.abs(a.x - def.x) < CAR_HALF) {
        const floor = floorAt(a.y);
        const level = floorY(floor);
        const height = agentHeight(a);
        if (serves(def, floor) && Math.abs(a.y - level) < 1.4 && before > level + 0.01
          && car.y < a.y + height) {
          // Only the agent summons cars, so a summoned car collects them
          // wherever it finds them (arriving clears the call, hence the stops).
          const summoned = car.call !== null || motion.stops.some((s) => s.car === car && s.answered);
          if (summoned || invincible(g)) {
            a.lift = a.y - car.y;
            a.inCar = def.id;
            a.carRel = 0;
            a.y = car.y;
            a.grounded = true;
            a.vy = 0;
            a.kick = false;
            a.fallFrom = null;
          } else {
            killAgent(g, 'crush');
          }
        }
      }
    } else if (car.y > before && a.onRoof === def.id && a.mode !== 'dying') {
      const ceiling = floorY(def.top) + 2.75;
      if (a.y + AGENT_H * (a.ducking ? 0.6 : 1) > ceiling) {
        if (invincible(g)) {
          a.onRoof = null;
          a.inCar = def.id;
          a.carRel = 0;
          a.y = car.y;
        } else {
          killAgent(g, 'crush');
        }
      }
    }
  }
}
