import { describe, expect, it } from 'vitest';
import { BUTTONS, type Button } from '../src/core/input';
import { createRng, int, random } from '../src/core/rng';
import { OPEN_STORES } from '../src/data/mall';
import { Sim, inStore, place } from './helpers';

describe('random play', () => {
  it('survives long runs of mashed buttons in every scene without bad state', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const sim = new Sim(seed);
      const rng = createRng(seed * 77);
      sim.tap('start');
      let held: Button[] = [];
      for (let frame = 0; frame < 20000; frame++) {
        if (frame % 12 === 0) {
          held = BUTTONS.filter((b) => b !== 'start' && b !== 'select' && random(rng) < 0.18);
          if (random(rng) < 0.003) held.push('start');
          if (random(rng) < 0.002) held.push('select');
        }
        const g = sim.game;
        // Teleport now and then so that every corner gets visited.
        if (frame % 900 === 450 && g.screen === 'play' && g.scene === 'mall' && g.mall.agent.mode === 'normal') {
          if (random(rng) < 0.5) place(sim, int(rng, 0, 5), 1 + random(rng) * 46);
          else {
            const open = OPEN_STORES.filter((id) => !g.stores[id].cleared);
            if (open.length) inStore(sim, open[int(rng, 0, open.length - 1)], false);
          }
        }
        if (g.screen !== 'play' && frame % 100 === 0) sim.tap('start');
        if (g.screen === 'title') sim.tap('start');
        sim.step(1, held);
        const a = g.mall.agent;
        expect(Number.isFinite(a.x + a.y)).toBe(true);
        expect(a.x).toBeGreaterThan(-2);
        expect(a.x).toBeLessThan(49);
        expect(a.y).toBeGreaterThan(-0.5);
        if (g.store) {
          expect(Number.isFinite(g.store.agent.x + g.store.agent.z)).toBe(true);
          expect(g.store.agent.x).toBeGreaterThanOrEqual(0);
          expect(g.store.agent.x).toBeLessThanOrEqual(16);
        }
        sim.events.length = 0;
      }
    }
  });
});
