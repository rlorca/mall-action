/** Thousands of frames of random button mashing: nothing may break or go out of bounds. */
import { describe, expect, it } from 'vitest';
import { createRng, chance, int, pick } from '../src/core/rng';
import { createGame, stepGame } from '../src/game/game';
import { makePad } from './helpers';
import { BUTTONS, type Button } from '../src/core/input';
import { FLOOR_Y, MALL_W, STORES, doorX } from '../src/game/mall/layout';
import { ROOMS, roomSize, TILE } from '../src/game/store/rooms';

describe('soak', () => {
  it('survives long random play across many seeds', () => {
    const scenes = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const rng = createRng(seed * 7919);
      const g = createGame(seed, { skipSplash: true });
      let held: Button[] = [];
      for (let i = 0; i < 20000; i++) {
        let pressed: Button[] = [];
        if (chance(rng, 0.06)) {
          const next: Button[] = [];
          if (chance(rng, 0.75)) next.push(pick(rng, ['left', 'right', 'up', 'down'] as const));
          if (chance(rng, 0.3)) next.push(pick(rng, ['a', 'b'] as const));
          if (chance(rng, 0.03)) next.push(pick(rng, ['select', 'start'] as const));
          pressed = next.filter((b) => !held.includes(b));
          held = next;
        }
        if (g.scene === 'title' && i % 40 === 0) pressed = ['start'];
        if ((g.scene === 'continue' || g.overlay) && chance(rng, 0.05)) pressed = [g.overlay === 'map' ? 'select' : 'start'];
        stepGame(g, makePad(held.filter((b) => BUTTONS.includes(b)), pressed));
        scenes.add(g.scene);
        // Drop the agent at a random door now and then, so stores get explored too.
        if (g.scene === 'mall' && !g.fade && g.level && !g.level.arrival && g.level.player.state === 'ground' && chance(rng, 0.002)) {
          const s = pick(rng, STORES);
          const p = g.level.player;
          Object.assign(p, { x: doorX(s), floor: s.floor, y: FLOOR_Y[s.floor], car: null, roof: null, safe: { floor: s.floor, x: doorX(s) } });
          if (chance(rng, 0.7)) stepGame(g, makePad(['up'], ['up']));
        }
        if (g.scene === 'mall' && g.level && int(rng, 9000) === 0) g.level.packages = 6;

        if (g.level && g.scene === 'mall') {
          const p = g.level.player;
          expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
          expect(p.x).toBeGreaterThanOrEqual(0);
          expect(p.x).toBeLessThanOrEqual(MALL_W);
          expect(p.y).toBeLessThanOrEqual(FLOOR_Y[5]! + 4);
          expect(g.level.spies.length).toBeLessThanOrEqual(8);
          expect(g.level.bullets.length).toBeLessThan(40);
          for (const car of Object.values(g.level.cars)) {
            expect(car.y).toBeGreaterThanOrEqual(FLOOR_Y[0]!);
            expect(car.y).toBeLessThanOrEqual(FLOOR_Y[5]!);
          }
        }
        if (g.scene === 'store' && g.store) {
          const size = roomSize(ROOMS[g.store.id]!);
          expect(Number.isFinite(g.store.x) && Number.isFinite(g.store.y)).toBe(true);
          expect(g.store.x).toBeGreaterThan(8);
          expect(g.store.x).toBeLessThan(size.w * TILE - 8);
          expect(g.store.y).toBeLessThan(size.h * TILE);
          for (const guard of g.store.guards) expect(Number.isFinite(guard.x + guard.y)).toBe(true);
        }
        if (g.run) expect(g.run.lives).toBeGreaterThanOrEqual(0);
      }
    }
    for (const s of ['title', 'mall', 'store', 'continue']) expect([...scenes]).toContain(s);
  }, 120000);
});
