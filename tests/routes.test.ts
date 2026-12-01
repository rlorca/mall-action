import { describe, expect, it } from 'vitest';
import { ROOF, floorY } from '../src/core/constants';
import { ESCALATORS, SHAFTS, STOREFRONTS, STOREFRONT_W, LAMPS, TARGET_STORES, OPEN_STORES } from '../src/data/mall';
import { carFor, place, playing, setCar } from './helpers';

describe('mall layout', () => {
  it('every floor can be reached from the roof, and parking only by shaft B', () => {
    const seen = new Set([ROOF]);
    const queue = [ROOF];
    while (queue.length) {
      const f = queue.shift()!;
      const next: number[] = [];
      for (const s of SHAFTS) if (f >= s.bottom && f <= s.top) for (let n = s.bottom; n <= s.top; n++) next.push(n);
      for (const e of ESCALATORS) {
        if (e.bottom === f) next.push(e.top);
        if (e.top === f) next.push(e.bottom);
      }
      for (const n of next) if (!seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(SHAFTS.filter((s) => s.bottom === 0).map((s) => s.id)).toEqual(['B']);
  });

  it('matches the shafts and escalators of the brief', () => {
    expect(SHAFTS.map((s) => [s.id, s.bottom, s.top, s.mode]).sort()).toEqual([
      ['A', 2, 5, 'manual'], ['B', 0, 4, 'manual'], ['C', 1, 5, 'auto'],
    ]);
    expect(ESCALATORS.map((e) => [e.bottom, e.top]).sort()).toEqual([[1, 2], [3, 4]]);
  });

  it('has 13 storefronts, 6 of them targets, none overlapping shafts', () => {
    expect(STOREFRONTS).toHaveLength(13);
    expect(TARGET_STORES).toHaveLength(6);
    expect(OPEN_STORES).toHaveLength(10);
    for (const s of STOREFRONTS) {
      for (const shaft of SHAFTS) {
        if (s.floor < shaft.bottom || s.floor > shaft.top) continue;
        expect(Math.abs(s.x - shaft.x), `${s.id} vs shaft ${shaft.id}`).toBeGreaterThanOrEqual(STOREFRONT_W / 2 + 0.9);
      }
      for (const o of STOREFRONTS) {
        if (o !== s && o.floor === s.floor) expect(Math.abs(o.x - s.x)).toBeGreaterThanOrEqual(STOREFRONT_W);
      }
    }
  });

  it('hangs lamps clear of every store sign', () => {
    for (const lamp of LAMPS) {
      for (const s of STOREFRONTS.filter((x) => x.floor === lamp.floor)) {
        expect(Math.abs(s.x - lamp.x), `lamp ${lamp.x} vs ${s.id}`).toBeGreaterThan(STOREFRONT_W / 2 + 0.28);
      }
      expect(lamp.kind).toBe(lamp.floor === 2 ? 'disco' : 'lamp');
    }
  });

  it('rides both escalators in both directions', () => {
    for (const e of ESCALATORS) {
      const sim = playing();
      place(sim, e.bottom, e.xb);
      sim.tap('up');
      expect(sim.game.mall.agent.mode).toBe('escalator');
      sim.until((g) => g.mall.agent.mode === 'normal', [], 400);
      expect(sim.game.mall.agent.y).toBe(floorY(e.top));
      sim.tap('down');
      sim.until((g) => g.mall.agent.mode === 'normal', [], 400);
      expect(sim.game.mall.agent.y).toBe(floorY(e.bottom));
    }
  });

  it('a player can walk off the roof zip line and ride down to a 4F target store', () => {
    const sim = playing();
    // Walk to shaft A, ride down, walk to RadioShock and go in.
    sim.until((g) => g.mall.agent.inCar === 'A', ['right'], 400);
    sim.until((g) => g.mall.agent.x >= 14, ['right'], 60);
    sim.step(1, ['down']).step(80);
    expect(carFor(sim, 'A').y).toBe(floorY(4));
    sim.until((g) => g.mall.agent.x <= 9.1, ['left'], 400);
    sim.tap('up');
    expect(sim.game.scene).toBe('store');
    expect(sim.game.store!.id).toBe('radio');
  });

  it('a summoned car never strands the agent on any floor', () => {
    for (const shaft of SHAFTS) {
      for (let floor = shaft.bottom; floor <= shaft.top; floor++) {
        for (const start of [shaft.bottom, shaft.top]) {
          const sim = playing(5);
          setCar(sim, shaft.id, start);
          place(sim, floor, shaft.x - 1.4);
          const car = carFor(sim, shaft.id);
          expect(
            () => sim.until(() => car.y === floorY(floor) && !car.moving, [], 600),
            `${shaft.id} to ${floor} from ${start}`,
          ).not.toThrow();
          expect(sim.game.player.lives).toBe(3);
        }
      }
    }
  });
});
