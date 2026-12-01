// Bullets in the corridor lane, and what happens when bodies touch.
import { BODY_HALF, CAR_H, CAR_HALF, FLOOR_H, LAMP_BOTTOM, LEVEL_W, SPY_EMERGE_FRAMES, floorY } from '../../core/constants';
import { SHAFTS } from '../../data/mall';
import { hurtAgent, invincible } from '../damage';
import { emit, fx } from '../messages';
import type { Bullet, Game } from '../types';
import { agentHeight } from './agent';
import { copHit, walkerHit } from './npcs';
import { hitFountain, hitLamp } from './props';
import { killSpy, spyHeight } from './spies';
import { carOf, serves } from './world';

interface Hit {
  /** Distance travelled before touching. */
  at: number;
  apply(): void;
}

/** Where along this frame's travel the bullet reaches an obstacle spanning [lo, hi]. */
function sweep(from: number, to: number, lo: number, hi: number): number | null {
  const a = Math.min(from, to);
  const b = Math.max(from, to);
  if (b < lo || a > hi) return null;
  if (from >= lo && from <= hi) return 0;
  return to > from ? lo - from : from - hi;
}

function firstHit(g: Game, b: Bullet, fromX: number): Hit | null {
  const m = g.mall;
  const a = m.agent;
  let best: Hit | null = null;
  const consider = (x: number, half: number, y0: number, y1: number, apply: () => void): void => {
    if (b.y < y0 || b.y > y1) return;
    const at = sweep(fromX, b.x, x - half, x + half);
    if (at !== null && (!best || at < best.at)) best = { at, apply };
  };

  // Shut elevator doors stop everything.
  for (const s of SHAFTS) {
    const car = carOf(m, s.id);
    if (!car.moving || b.y < car.y - 0.15 || b.y > car.y + CAR_H) continue;
    for (const edge of [s.x - CAR_HALF, s.x + CAR_HALF]) {
      consider(edge, 0.02, -Infinity, Infinity, () => {
        fx(g, 'sparks', edge, b.y, 0.2, 'mall');
        emit(g, 'ping');
      });
    }
  }

  if (b.owner === 'player') {
    for (const spy of m.spies) {
      if (spy.state === 'die' || (spy.state === 'emerge' && spy.timer < SPY_EMERGE_FRAMES / 2)) continue;
      consider(spy.x, BODY_HALF, spy.y, spy.y + spyHeight(spy), () => killSpy(g, spy, 'shot'));
    }
    for (const lamp of m.lamps) {
      // A lamp straight overhead is out of the line of fire.
      if (lamp.state !== 'hanging' || lamp.floor !== b.floor || Math.abs(lamp.x - a.x) < 0.5) continue;
      const base = floorY(lamp.floor);
      consider(lamp.x, 0.3, base + LAMP_BOTTOM, base + FLOOR_H - 0.25, () => hitLamp(g, lamp, b.vx > 0 ? 1 : -1));
    }
    for (const f of m.fountains) {
      if (f.floor !== b.floor || f.cooldown > 0) continue;
      consider(f.x, 0.55, floorY(f.floor), floorY(f.floor) + 1.6, () => hitFountain(g, f));
    }
  } else if (a.mode !== 'dying' && a.mode !== 'booth' && a.mode !== 'exit') {
    consider(a.x, BODY_HALF * 0.8, a.y, a.y + agentHeight(a), () => {
      hurtAgent(g, 'bullet');
    });
  }

  m.walkers.forEach((w, i) => {
    if (w.floor !== b.floor) return;
    consider(w.x, BODY_HALF, floorY(w.floor), floorY(w.floor) + 1.45, () => walkerHit(g, i, b.owner));
  });
  const cop = m.cop;
  if (cop.floor === b.floor) {
    consider(cop.x, 0.35, floorY(cop.floor), floorY(cop.floor) + 1.75, () => copHit(g, b.y));
  }
  return best;
}

export function stepBullets(g: Game): void {
  const m = g.mall;
  const keep: Bullet[] = [];
  for (const b of m.bullets) {
    const fromX = b.x;
    b.x += b.vx;
    b.y += b.vy;
    b.life--;
    const hit = firstHit(g, b, fromX);
    if (hit) {
      hit.apply();
      continue;
    }
    const base = floorY(b.floor);
    const insideShaft = SHAFTS.some((s) => serves(s, b.floor) && Math.abs(b.x - s.x) < CAR_HALF);
    if (!insideShaft && (b.y < base || b.y > base + FLOOR_H - 0.2)) {
      fx(g, 'sparks', b.x, b.y, 0.1, 'mall');
      continue;
    }
    if (b.life <= 0 || b.x < 0 || b.x > LEVEL_W) continue;
    keep.push(b);
  }
  // A death this frame clears the air.
  m.bullets = m.agent.mode === 'dying' ? [] : keep;
}

/** Spies that touch the agent: whoever is kicking (or flashing) wins. */
export function stepContacts(g: Game): void {
  const m = g.mall;
  const a = m.agent;
  if (a.mode !== 'normal' && a.mode !== 'frozen' && a.mode !== 'escalator') return;
  for (const spy of m.spies) {
    if (spy.state === 'die' || spy.state === 'emerge') continue;
    if (Math.abs(spy.x - a.x) >= 0.55) continue;
    if (a.y >= spy.y + spyHeight(spy) || a.y + agentHeight(a) <= spy.y) continue;
    if (a.kick && !a.grounded) killSpy(g, spy, 'kick');
    else if (a.slide?.kick) killSpy(g, spy, 'slide');
    else if (invincible(g)) killSpy(g, spy, 'star');
    else if (hurtAgent(g, 'contact')) return;
  }
}
