import { describe, expect, it } from 'vitest';
import {
  AIM_FRAMES, FIRST_SHOT_DELAY, MIN_SHOT_INTERVAL, SPY_FIRST_SPAWN, SPY_SPAWN_MAX, SPY_SPAWN_MIN, floorY,
} from '../src/core/constants';
import { createGame, startGame } from '../src/rules/game';
import { shotInterval } from '../src/rules/difficulty';
import { finishArrival } from '../src/rules/mall/arrival';
import { spawnSpy, stepSpawner } from '../src/rules/mall/spies';
import { Sim, place, playing, setCar } from './helpers';

const duel = (seed = 1, distance = 5): Sim => {
  const sim = playing(seed);
  place(sim, 4, 18);
  spawnSpy(sim.game, 18 + distance, 4, 'door');
  return sim;
};

describe('spy fairness', () => {
  it('never fires before about two seconds, and telegraphs half a second', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const sim = duel(seed);
      sim.game.mall.agent.invuln = 1e9;
      const spy = sim.game.mall.spies[0];
      let aimStarted = -1;
      let fired = -1;
      for (let frame = 0; frame < 400 && fired < 0; frame++) {
        sim.step();
        if (spy.state === 'aim' && aimStarted < 0) aimStarted = frame;
        if (sim.count('enemyShot')) fired = frame;
      }
      expect(fired).toBeGreaterThanOrEqual(FIRST_SHOT_DELAY - 1);
      expect(fired - aimStarted).toBeGreaterThanOrEqual(AIM_FRAMES - 1);
    }
  });

  it('shoots about every 2.5 s on loop 1 and never more than once a second', () => {
    expect(shotInterval(1)).toBe(150);
    expect(shotInterval(3)).toBeLessThan(150);
    expect(shotInterval(99)).toBeGreaterThanOrEqual(MIN_SHOT_INTERVAL);
    const sim = duel(4);
    sim.game.loop = 40;
    sim.game.mall.agent.invuln = 1e9;
    const times: number[] = [];
    for (let frame = 0; frame < 1500; frame++) {
      sim.game.mall.agent.invuln = 1e9;
      const before = sim.count('enemyShot');
      sim.step();
      if (sim.count('enemyShot') > before) times.push(frame);
    }
    expect(times.length).toBeGreaterThan(5);
    for (let i = 1; i < times.length; i++) expect(times[i] - times[i - 1]).toBeGreaterThanOrEqual(MIN_SHOT_INTERVAL);
  });

  it('ducks roughly one volley in ten', () => {
    let ducked = 0;
    const trials = 1500;
    for (let seed = 1; seed <= trials; seed++) {
      const sim = duel(seed, 4);
      const spy = sim.game.mall.spies[0];
      spy.state = 'idle';
      const state = (): string => spy.state;
      sim.tap('a', 0);
      for (let i = 0; i < 20 && state() !== 'die'; i++) {
        sim.step();
        if (state() === 'duck') break;
      }
      if (state() === 'duck') ducked++;
    }
    expect(ducked / trials).toBeGreaterThan(0.065);
    expect(ducked / trials).toBeLessThan(0.14);
  });

  it('ignores a hidden or posing agent', () => {
    for (const mode of ['booth', 'selfie'] as const) {
      const sim = duel(2);
      sim.game.mall.agent.mode = mode;
      for (let i = 0; i < 280; i++) {
        sim.game.mall.agent.timer = 5;
        sim.step();
      }
      expect(sim.count('enemyShot')).toBe(0);
    }
  });

  it('keeps aiming at an agent who jumps', () => {
    const sim = duel(3);
    const spy = sim.game.mall.spies[0];
    Object.assign(spy, { state: 'aim', shotIn: 25, facing: -1 });
    sim.tap('b', 15);
    expect(spy.state).toBe('aim');
  });

  it('never takes aim from off screen', () => {
    const sim = duel(5, 7.8);
    const spy = sim.game.mall.spies[0];
    sim.game.mall.agent.invuln = 1e9;
    for (let i = 0; i < 600; i++) {
      sim.game.mall.agent.invuln = 1e9;
      sim.step();
      if (spy.state === 'aim') expect(Math.abs(spy.x - sim.game.mall.agent.x)).toBeLessThanOrEqual(7.05);
    }
    expect(sim.count('enemyShot')).toBeGreaterThan(0);
  });

  it('stops about 2.5 units away', () => {
    const sim = duel(2, 8);
    sim.game.mall.agent.invuln = 1e9;
    sim.step(400);
    const spy = sim.game.mall.spies[0];
    expect(Math.abs(spy.x - 18)).toBeGreaterThan(2.3);
    expect(Math.abs(spy.x - 18)).toBeLessThan(2.7);
  });

  it('never walks into a pit', () => {
    const sim = playing(3);
    setCar(sim, 'C', 1);
    place(sim, 4, 22);
    spawnSpy(sim.game, 31, 4, 'door');
    for (let i = 0; i < 600; i++) {
      sim.game.mall.agent.invuln = 1e9;
      sim.step();
      for (const s of sim.game.mall.spies) expect(Math.abs(s.x - 27)).toBeGreaterThanOrEqual(0.9);
    }
  });
});

describe('spawning', () => {
  it('first appears about five seconds into the level', () => {
    const g = createGame(8);
    startGame(g);
    finishArrival(g);
    expect(g.mall.spawnIn).toBe(SPY_FIRST_SPAWN);
  });

  it('comes from open doors nearby, 4 to 12.5 units away, at most four', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const sim = playing(seed);
      place(sim, 3, 18);
      sim.game.stores.kgb.cleared = true;
      for (let i = 0; i < 12; i++) {
        sim.game.mall.spawnIn = 0;
        const before = sim.game.mall.spies.length;
        stepSpawner(sim.game);
        const spy = sim.game.mall.spies[before];
        if (!spy) continue;
        const d = Math.abs(spy.x - 18);
        expect(d).toBeGreaterThanOrEqual(SPY_SPAWN_MIN);
        expect(d).toBeLessThanOrEqual(SPY_SPAWN_MAX);
        expect(Math.abs(spy.floor - 3)).toBeLessThanOrEqual(1);
        expect(spy.y).toBe(floorY(spy.floor));
        expect([spy.floor, spy.x]).not.toEqual([3, 3.2]);
      }
      expect(sim.game.mall.spies.length).toBeLessThanOrEqual(4);
    }
  });

  it('Black Friday doubles the cap', () => {
    const sim = playing(2, true);
    place(sim, 3, 18);
    for (let i = 0; i < 30; i++) {
      sim.game.mall.spawnIn = 0;
      stepSpawner(sim.game);
    }
    expect(sim.game.mall.spies.length).toBe(8);
  });
});

describe('contact', () => {
  it('touching a spy kills the agent', () => {
    const sim = duel(1, 0.4);
    sim.game.mall.spies[0].state = 'idle';
    sim.step();
    expect(sim.game.mall.agent.mode).toBe('dying');
  });

  it('a jump-kick kills the spy instead', () => {
    const sim = duel(1, 1.4);
    const spy = sim.game.mall.spies[0];
    spy.state = 'idle';
    spy.goalWait = 1e9;
    sim.step(1, ['right', 'b']).step(30);
    expect(spy.state).toBe('die');
    expect(sim.game.mall.agent.mode).toBe('normal');
    expect(sim.game.player.score).toBe(100);
  });

  it('death clears spies and bullets and gives 2 s of invulnerability', () => {
    const sim = duel(1, 0.4);
    sim.game.mall.spies[0].state = 'idle';
    spawnSpy(sim.game, 30, 4, 'door');
    sim.game.mall.agent.mode = 'normal';
    sim.step(100);
    expect(sim.game.mall.agent.mode).toBe('normal');
    expect(sim.game.mall.spies).toHaveLength(0);
    expect(sim.game.mall.bullets).toHaveLength(0);
    expect(sim.game.mall.agent.invuln).toBeGreaterThan(90);
  });
});
