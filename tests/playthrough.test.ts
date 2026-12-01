import { describe, expect, it } from 'vitest';
import { createRng, shuffle } from '../src/core/rng';
import type { Button } from '../src/core/input';
import { TARGET_STORES } from '../src/data/mall';
import { clearLine } from '../src/rules/store/room';
import { roomOf } from '../src/rules/store/store';
import { Bot } from './bot';
import { Sim, playing } from './helpers';

describe('whole levels through the controls', () => {
  it('collects all six in any order, drives away and reaches a harder loop', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const sim = playing(seed);
      const g = sim.game;
      // Routing is under test here: no spies, and the agent cannot be hurt.
      g.paIn = 1e9;
      const bot = new Bot(sim);
      bot.reflex = (s) => {
        s.game.player.powers.star = 1000;
        s.game.mall.spies = [];
        s.game.mall.spawnIn = 1000;
        return null;
      };
      for (const id of shuffle(createRng(seed), TARGET_STORES)) {
        bot.enter(id);
        bot.collect();
      }
      bot.driveAway();
      expect(g.screen, `seed ${seed}`).toBe('levelclear');
      expect(sim.events.some((e) => e.type === 'death')).toBe(false);
      for (let i = 0; i < 12 && g.screen !== 'play'; i++) sim.step(25).tap('start');
      expect(g.loop).toBe(2);
      sim.events.length = 0;
    }
  });
});

/** In a shop: turn to any guard lined up with a clear lane, and shoot. */
function shopReflexes(sim: Sim): Button[] | null {
  const store = sim.game.store!;
  const a = store.agent;
  if (a.mode !== 'normal') return null;
  const room = roomOf(store.id);
  const threats = store.guards
    .filter((x) => x.state !== 'die' && x.stun === 0)
    .map((x) => ({ x, dx: x.x - a.x, dz: x.z - a.z }))
    .filter((o) => Math.min(Math.abs(o.dx), Math.abs(o.dz)) < 0.38 && Math.hypot(o.dx, o.dz) < 7)
    .filter((o) => (Math.abs(o.dx) > Math.abs(o.dz)
      ? clearLine(room, a.x, a.z, o.x.x, a.z) : clearLine(room, a.x, a.z, a.x, o.x.z)))
    .sort((p, q) => Math.hypot(p.dx, p.dz) - Math.hypot(q.dx, q.dz));
  if (!threats.length) return null;
  const { dx, dz } = threats[0];
  const face: Button = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'right' : 'left') : dz > 0 ? 'down' : 'up';
  if (a.dir !== face) return [face];
  return sim.game.frame % 14 < 2 ? ['a'] : [];
}

/** Shoots at whoever is ahead, ducks high shots and hops low ones. */
function reflexes(sim: Sim): Button[] | null {
  const m = sim.game.mall;
  const a = m.agent;
  if (sim.game.scene === 'store') return shopReflexes(sim);
  if (a.mode !== 'normal' || a.inCar) return null;
  const incoming = m.bullets.find((b) => b.owner === 'spy' && Math.abs(b.y - a.y) < 1.5 && (a.x - b.x) * b.vx > 0 && Math.abs(a.x - b.x) < 1.4);
  if (incoming) {
    if (incoming.y - a.y > 0.9) return ['down'];
    if (a.grounded) return ['b'];
    return [];
  }
  const threat = m.spies
    .filter((s) => s.state !== 'die' && Math.abs(s.y - a.y) < 0.7 && Math.abs(s.x - a.x) < 8)
    .sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x))[0];
  if (!threat) return null;
  const facing = threat.x > a.x ? 1 : -1;
  if (a.facing !== facing) return [facing > 0 ? 'right' : 'left'];
  if (threat.state === 'aim' && threat.aimHigh) return sim.game.frame % 8 < 4 ? ['down', 'a'] : ['down'];
  return sim.game.frame % 16 < 2 ? ['a'] : [];
}

describe('loop 1 is fair', () => {
  for (const store of ['radio', 'forever'] as const) {
    it(`a straightforward player reaches ${store} on 4F, guards and all, and finds the package without dying`, () => {
      let made = 0;
      const trials = 100;
      for (let seed = 1; seed <= trials; seed++) {
        const sim = new Sim(seed).tap('start');
        // The bot has quick, exact reflexes: a ceiling on how hard loop 1 is, not a human trial.
        sim.until((g) => g.mall.agent.mode === 'selfie', [], 600);
        sim.step(5).tap('a', 5);
        const bot = new Bot(sim);
        bot.reflex = reflexes;
        try {
          bot.enter(store);
          bot.collect(true);
        } catch {
          // Counted as a failure below.
        }
        if (sim.game.stores[store].cleared && !sim.events.some((e) => e.type === 'death')) made++;
      }
      console.info(`loop 1 ${store}: ${made}/${trials} first-try packages`);
      expect(made / trials, `${made}/${trials}`).toBeGreaterThan(0.8);
    });
  }
});
