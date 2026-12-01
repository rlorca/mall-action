import { describe, expect, it } from 'vitest';
import { floorY } from '../src/core/constants';
import { spawnSpy } from '../src/rules/mall/spies';
import { givePowerup } from '../src/rules/powerups';
import { Sim, inStore, place, playing, setCar } from './helpers';
import type { Spy } from '../src/rules/types';

const target = (distance = 4, floor = 4): { sim: Sim; spy: Spy } => {
  const sim = playing();
  place(sim, 4, 18);
  const spy = spawnSpy(sim.game, 18 + distance, floor, 'door');
  Object.assign(spy, { state: 'idle', timer: 100, goalWait: 1e9, shotIn: 1e9 });
  return { sim, spy };
};
const noDodge = (spy: Spy): void => {
  spy.volleySeen = 1;
};

describe('shots in the mall', () => {
  it('a standing shot hits a spy on the same floor', () => {
    const { sim, spy } = target();
    noDodge(spy);
    sim.tap('a', 30);
    expect(spy.cause).toBe('shot');
    expect(sim.game.player.score).toBe(100);
  });

  it('does not reach other floors', () => {
    const { sim, spy } = target(4, 3);
    sim.tap('a', 60);
    expect(spy.state).not.toBe('die');
  });

  it('a standing shot flies over a ducking spy; a low shot does not', () => {
    const high = target();
    noDodge(high.spy);
    Object.assign(high.spy, { state: 'duck', timer: -1000 });
    high.sim.tap('a', 30);
    expect(high.spy.state).toBe('duck');
    const low = target();
    noDodge(low.spy);
    Object.assign(low.spy, { state: 'duck', timer: -1000 });
    low.sim.step(2, ['down']).step(30, ['down', 'a']);
    expect(low.spy.state).toBe('die');
  });

  it('ducking dodges high shots but not low ones; jumping clears low ones', () => {
    const fire = (aimHigh: boolean, held: ('down' | 'b')[], delay = 0): string => {
      const { sim, spy } = target(3);
      Object.assign(spy, { state: 'aim', aimHigh, shotIn: 1, facing: -1 });
      sim.step(1, held.filter((h) => h === 'down'));
      sim.step(delay, held.filter((h) => h === 'down'));
      if (held.includes('b')) sim.step(1, ['b']);
      sim.step(30, held.filter((h) => h === 'down'));
      return sim.game.mall.agent.mode;
    };
    expect(fire(true, [])).toBe('dying');
    expect(fire(false, [])).toBe('dying');
    expect(fire(true, ['down'])).toBe('normal');
    expect(fire(false, ['down'])).toBe('dying');
    expect(fire(false, ['b'], 6)).toBe('normal');
  });

  it('player bullets travel twice as fast as spy bullets', () => {
    const { sim, spy } = target(8);
    Object.assign(spy, { state: 'aim', shotIn: 1, facing: -1 });
    sim.tap('a', 2);
    const [p, s] = ['player', 'spy'].map((o) => sim.game.mall.bullets.find((b) => b.owner === o)!);
    expect(Math.abs(p.vx)).toBeCloseTo(Math.abs(s.vx) * 2);
    expect(Math.abs(p.vx)).toBe(0.25);
  });

  it('limits bullets on screen: two, four with rapid fire', () => {
    const count = (power?: 'rapid' | 'spread'): number => {
      const sim = playing();
      place(sim, 5, 10);
      if (power) givePowerup(sim.game, power);
      let most = 0;
      for (let i = 0; i < 80; i++) {
        sim.step(1, i % 2 ? ['a'] : []);
        most = Math.max(most, sim.game.mall.bullets.length);
      }
      return most;
    };
    expect(count()).toBe(2);
    expect(count('rapid')).toBe(4);
    expect(count('spread')).toBeGreaterThanOrEqual(3);
  });

  it('shut elevator doors stop bullets', () => {
    const { sim, spy } = target(12);
    noDodge(spy);
    setCar(sim, 'C', 4);
    Object.assign(sim.game.mall.cars.find((c) => c.id === 'C')!, { moving: true, dir: -1, target: 3, y: floorY(4) - 0.1 });
    sim.tap('a', 40);
    expect(spy.state).not.toBe('die');
  });

  it('a lamp falls when shot, kills underneath and darkens its section', () => {
    const sim = playing();
    place(sim, 4, 20);
    const lamp = sim.game.mall.lamps.find((l) => l.floor === 4 && l.x > 20)!;
    const spy = spawnSpy(sim.game, lamp.x, 4, 'door');
    Object.assign(spy, { state: 'idle', timer: 100, goalWait: 1e9, shotIn: 1e9, volleySeen: 1 });
    // The spy stands just behind the shade, so the lamp takes the bullet.
    Object.assign(spy, { x: lamp.x + 0.25, state: 'recover', timer: -10000 });
    sim.tap('a', 60);
    expect(lamp.state).toBe('gone');
    expect(spy.cause).toBe('lamp');
    expect(sim.game.player.score).toBe(300);
    expect(sim.game.mall.dark.length).toBe(1);
    expect(sim.count('glass')).toBe(1);
    sim.step(130);
    expect(sim.game.mall.dark.length).toBe(0);
  });

  it('a low shot passes under a lamp', () => {
    const sim = playing();
    place(sim, 4, 20);
    sim.step(1, ['down']).step(40, ['down', 'a']);
    expect(sim.game.mall.lamps.every((l) => l.state === 'hanging')).toBe(true);
  });

  it('a disco ball rolls the way it was shot and stops at a pit', () => {
    const sim = playing();
    setCar(sim, 'C', 1);
    place(sim, 2, 19);
    const ball = sim.game.mall.lamps.find((l) => l.floor === 2 && l.x > 20 && l.x < 25)!;
    const spy = spawnSpy(sim.game, 24.5, 2, 'door');
    Object.assign(spy, { state: 'recover', timer: -10000, shotIn: 1e9, volleySeen: 1 });
    sim.tap('a', 25);
    expect(['falling', 'rolling']).toContain(ball.state);
    sim.step(120);
    expect(spy.cause).toBe('disco');
    expect(ball.state).toBe('gone');
    expect(ball.x).toBeLessThan(27);
  });
});

describe('shots in stores', () => {
  const setup = () => {
    const sim = playing();
    inStore(sim, 'forever');
    const store = sim.game.store!;
    store.guards = store.guards.slice(0, 1);
    const guard = store.guards[0];
    Object.assign(guard, { stun: 1e9, state: 'idle' });
    return { sim, store, guard };
  };

  it('fires the way the agent faces along clear aisles', () => {
    const { sim, store, guard } = setup();
    Object.assign(store.agent, { x: 3.5, z: 6.5, dir: 'right' });
    Object.assign(guard, { x: 9.5, z: 6.5 });
    sim.tap('a', 40);
    expect(store.guards.length === 0 || guard.state === 'die').toBe(true);
  });

  it('fixtures and counters block the aisle', () => {
    const { sim, store, guard } = setup();
    // Rack cells sit on row 5 between these two.
    Object.assign(store.agent, { x: 0.5, z: 5.5, dir: 'right' });
    Object.assign(guard, { x: 9.5, z: 5.5 });
    sim.tap('a', 60);
    expect(guard.state).not.toBe('die');
    expect(store.bullets).toHaveLength(0);
  });

  it('security bots take three hits', () => {
    const sim = playing();
    inStore(sim, 'radio');
    const store = sim.game.store!;
    const bot = store.guards.find((x) => x.type === 'bot')!;
    store.guards = [bot];
    bot.stun = 1e9;
    Object.assign(store.agent, { x: 2.5, z: bot.z, dir: 'right' });
    Object.assign(bot, { x: 7.5 });
    sim.tap('a', 30).tap('a', 30);
    expect(bot.hp).toBe(1);
    sim.tap('a', 30);
    expect(bot.state === 'die' || store.guards.length === 0).toBe(true);
  });
});
