import { describe, expect, it } from 'vitest';
import { STORE_LINES, JOKE_ITEMS } from '../src/data/copy';
import { musicFor } from '../src/rules/music';
import { releaseToys } from '../src/rules/store/extras';
import { revealFixture } from '../src/rules/store/search';
import { leaveStore } from '../src/rules/store/store';
import { Sim, inStore, playing } from './helpers';

describe('first visits', () => {
  it('guards hold still and say their lines, once per game', () => {
    const sim = playing();
    inStore(sim, 'kgb', false);
    const store = sim.game.store!;
    expect(sim.game.bubbles.map((b) => b.text)).toEqual(STORE_LINES.kgb.map((l) => l.text));
    expect(sim.game.bubbles[1].delay - sim.game.bubbles[0].delay).toBe(60);
    const before = store.guards.map((g) => [g.x, g.z]);
    sim.step(100);
    expect(store.guards.map((g) => [g.x, g.z])).toEqual(before);
    leaveStore(sim.game);
    inStore(sim, 'kgb', false);
    expect(sim.game.bubbles).toHaveLength(0);
  });

  it('guards give a grace period before shooting', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const sim = playing(seed);
      inStore(sim, 'hotspy');
      const guard = sim.game.store!.guards[0];
      Object.assign(guard, { x: 8.5, z: 8.5 });
      sim.game.store!.agent.invuln = 1e9;
      sim.step(88);
      expect(sim.count('enemyShot')).toBe(0);
    }
  });

  it('spy guards shoot along clear lines', () => {
    const sim = playing();
    inStore(sim, 'hotspy');
    const guard = sim.game.store!.guards[0];
    Object.assign(guard, { x: 8.5, z: 7.5, next: null });
    sim.game.store!.agent.invuln = 1e9;
    sim.game.store!.agent.z = 10.4;
    sim.step(300);
    expect(sim.count('enemyShot')).toBeGreaterThan(0);
  });

  it('guards return on re-entry while the package is inside', () => {
    const sim = playing();
    inStore(sim, 'forever');
    sim.game.store!.guards = [];
    leaveStore(sim.game);
    inStore(sim, 'forever');
    expect(sim.game.store!.guards.length).toBe(2);
  });

  it('dying in a store restarts at its door', () => {
    const sim = playing();
    inStore(sim, 'radio');
    const store = sim.game.store!;
    store.agent.mode = 'dying';
    store.agent.timer = 0;
    sim.step(100);
    expect(sim.game.scene).toBe('store');
    expect(sim.game.store!.agent.mode).toBe('normal');
    expect(sim.game.store!.agent.z).toBeGreaterThan(10);
    expect(sim.game.store!.guards.every((g) => g.type === 'bot')).toBe(true);
    expect(sim.game.player.lives).toBe(2);
  });
});

describe('fitting rooms', () => {
  it('surprise a spy one time in four, leaving the contents unsearched', () => {
    let surprised = 0;
    const trials = 600;
    for (let seed = 1; seed <= trials; seed++) {
      const sim = playing(seed);
      inStore(sim, 'forever');
      const store = sim.game.store!;
      const fixture = sim.game.stores.forever.fixtures[1];
      expect(fixture.kind).toBe('F');
      Object.assign(store.agent, { x: 1.5, z: 1.4 });
      const guards = store.guards.length;
      revealFixture(sim.game, store, 1);
      if (store.guards.length > guards) {
        surprised++;
        expect(fixture.opened).toBe(false);
        expect(sim.game.bubbles.some((b) => b.text === 'OCCUPIED!!')).toBe(true);
        expect(store.bullets.some((b) => b.owner === 'shoe')).toBe(true);
        expect(sim.count('shriek')).toBe(0);
        // Searching again gets the real contents, with no second surprise.
        revealFixture(sim.game, store, 1);
        expect(fixture.opened).toBe(true);
        expect(store.guards.length).toBe(guards + 1);
      } else {
        expect(fixture.opened).toBe(true);
      }
    }
    expect(surprised / trials).toBeGreaterThan(0.19);
    expect(surprised / trials).toBeLessThan(0.31);
  });
});

describe('KGB wind-up toys', () => {
  const setup = () => {
    const sim = playing();
    inStore(sim, 'kgb');
    const store = sim.game.store!;
    const shelf = sim.game.stores.kgb.fixtures.findIndex((f) => f.kind === 'Y' && f.cell[1] === 4);
    return { sim, store, shelf };
  };

  it('three march out when a shelf is shot, once', () => {
    const { sim, store, shelf } = setup();
    store.guards = [];
    const [c, r] = sim.game.stores.kgb.fixtures[shelf].cell;
    Object.assign(store.agent, { x: c + 0.5, z: r + 1.5, dir: 'up' });
    sim.tap('a', 8);
    expect(store.toys).toHaveLength(3);
    expect(releaseToys(sim.game, store, shelf)).toBe(false);
    const start = store.toys.map((t) => [t.x, t.z]);
    sim.step(200);
    store.toys.forEach((t, i) => {
      expect(Math.hypot(t.x - start[i][0], t.z - start[i][1])).toBeGreaterThan(0);
      expect(t.x).toBeGreaterThan(0);
      expect(t.x).toBeLessThan(16);
      expect(t.z).toBeLessThan(11);
    });
    sim.step(600);
    expect(store.toys).toHaveLength(0);
  });

  it('stun the guards they touch', () => {
    const { sim, store, shelf } = setup();
    releaseToys(sim.game, store, shelf);
    const guard = store.guards[0];
    Object.assign(guard, { x: store.toys[0].x, z: store.toys[0].z });
    sim.step(1);
    expect(guard.stun).toBeGreaterThan(100);
  });

  it('set off traps, which stun nearby guards', () => {
    const { sim, store, shelf } = setup();
    releaseToys(sim.game, store, shelf);
    const trap = sim.game.stores.kgb.fixtures.find((f) => f.content.kind === 'trap')!;
    const [c, r] = trap.cell;
    store.toys = [{ id: 1, x: c + 0.5, z: r + 1.22, dir: 'left', life: 100 }];
    const guard = store.guards[0];
    Object.assign(guard, { x: c + 0.5, z: r + 2.5, stun: 0 });
    sim.step(1);
    expect(trap.opened).toBe(true);
    expect(guard.stun).toBeGreaterThan(100);
    expect(sim.count('smoke')).toBe(1);
  });
});

describe('listening booth', () => {
  it('swaps to the bonus track while stood on', () => {
    const sim = playing();
    inStore(sim, 'sambaddy');
    const store = sim.game.store!;
    store.guards = [];
    expect(musicFor(sim.game)).toBe('sambaddy');
    Object.assign(store.agent, { x: 14.5, z: 0.5 });
    sim.step(1);
    expect(musicFor(sim.game)).toBe('bonus');
    expect(sim.game.banner?.lines[0]).toBe('NOW PLAYING: SIDE B');
    sim.step(30, ['down']);
    expect(musicFor(sim.game)).toBe('sambaddy');
  });

  it('can be walked into from the aisle', () => {
    const sim = playing();
    inStore(sim, 'sambaddy');
    const store = sim.game.store!;
    store.guards = [];
    Object.assign(store.agent, { x: 14.5, z: 1.5 });
    sim.step(20, ['up']);
    expect(store.booth).toBe(true);
  });
});

describe("GameStonk's old clerk", () => {
  const enter = (): Sim => {
    const sim = playing(11);
    inStore(sim, 'gamestonk', false);
    return sim;
  };

  it('freezes everyone while he talks, then offers an item', () => {
    const sim = enter();
    const store = sim.game.store!;
    expect(store.cave?.phase).toBe('talk');
    const x = store.agent.x;
    sim.step(60, ['left']);
    expect(store.agent.x).toBe(x);
    sim.until((g) => g.store!.cave!.phase === 'offer', [], 400);
    const guards = store.guards.map((g) => [g.x, g.z]);
    sim.step(100);
    expect(store.guards.map((g) => [g.x, g.z])).toEqual(guards);
  });

  it('can be reached by walking straight up from the door', () => {
    const sim = enter();
    sim.until((g) => g.store!.cave!.phase === 'offer', [], 400);
    sim.until((g) => g.store!.cave!.phase === 'got', ['up'], 200);
    const store = sim.game.store!;
    expect(JOKE_ITEMS).toContain(store.cave!.item);
    expect(sim.game.player.inventory).toContain(store.cave!.item);
    expect(sim.game.player.score).toBe(1);
    expect(sim.game.banner?.lines[0]).toBe(`YOU GOT: ${store.cave!.item}`);
    sim.until((g) => g.store!.cave!.phase === 'done', [], 300);
    expect(store.agent.holding).toBeNull();
  });

  it('only happens once per game', () => {
    const sim = enter();
    leaveStore(sim.game);
    inStore(sim, 'gamestonk', false);
    expect(sim.game.store!.cave).toBeNull();
  });
});
