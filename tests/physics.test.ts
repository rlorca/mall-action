import { describe, expect, it } from 'vitest';
import { CAR_H, JUMP_HEIGHT, floorY } from '../src/core/constants';
import { givePowerup } from '../src/rules/powerups';
import { carFor, place, playing, setCar } from './helpers';

describe('jumping', () => {
  it('peaks about 1.25 units up and lands where it started', () => {
    const sim = playing();
    place(sim, 4, 20);
    sim.step(1, ['b']);
    let top = 0;
    let frames = 1;
    while (!sim.game.mall.agent.grounded && frames < 200) {
      sim.step();
      frames++;
      top = Math.max(top, sim.game.mall.agent.y - floorY(4));
    }
    expect(top).toBeGreaterThan(JUMP_HEIGHT - 0.03);
    expect(top).toBeLessThanOrEqual(JUMP_HEIGHT + 1e-6);
    expect(frames).toBeGreaterThan(30);
    expect(frames).toBeLessThan(42);
    expect(sim.game.mall.agent.y).toBe(floorY(4));
  });

  it('carries momentum and turns into a jump-kick', () => {
    const sim = playing();
    place(sim, 4, 19);
    sim.step(1, ['right', 'b']);
    expect(sim.game.mall.agent.kick).toBe(true);
    sim.step(60);
    expect(sim.game.mall.agent.x).toBeGreaterThan(20.8);
    expect(sim.game.mall.agent.kick).toBe(false);
  });

  it('a standing jump is not a kick', () => {
    const sim = playing();
    place(sim, 4, 20);
    sim.step(2, ['b']);
    expect(sim.game.mall.agent.kick).toBe(false);
  });

  it('sneakers jump higher', () => {
    const sim = playing();
    place(sim, 4, 20);
    givePowerup(sim.game, 'sneakers');
    sim.step(1, ['b']);
    let top = 0;
    for (let i = 0; i < 60; i++) {
      sim.step();
      top = Math.max(top, sim.game.mall.agent.y - floorY(4));
    }
    expect(top).toBeGreaterThan(1.35);
  });

  it('can leap across an open shaft', () => {
    const sim = playing();
    // Car A parked far below: the opening on 4F is a pit.
    setCar(sim, 'A', 2);
    place(sim, 4, 12.9);
    sim.step(1, ['right', 'b']).step(50, ['right']);
    const a = sim.game.mall.agent;
    expect(a.mode).toBe('normal');
    expect(a.x).toBeGreaterThan(14.9);
    expect(a.y).toBe(floorY(4));
  });
});

describe('falling down a shaft', () => {
  it('one floor lands safely on the car roof', () => {
    const sim = playing();
    setCar(sim, 'A', 3);
    place(sim, 4, 12.9);
    sim.until((g) => g.mall.agent.onRoof === 'A', ['right'], 60);
    const a = sim.game.mall.agent;
    expect(a.mode).toBe('normal');
    expect(a.onRoof).toBe('A');
    expect(a.y).toBeCloseTo(floorY(3) + CAR_H, 5);
    expect(sim.game.player.lives).toBe(3);
  });

  it('can climb back out from the roof to the floor above', () => {
    const sim = playing();
    setCar(sim, 'A', 3);
    place(sim, 4, 12.9);
    sim.until((g) => g.mall.agent.onRoof === 'A', ['right'], 60);
    sim.step(30, ['left']);
    const a = sim.game.mall.agent;
    expect(a.onRoof).toBeNull();
    expect(a.y).toBe(floorY(4));
    expect(a.x).toBeLessThan(13.1);
  });

  it('two floors is fatal', () => {
    const sim = playing();
    setCar(sim, 'A', 2);
    place(sim, 4, 11.8);
    sim.until((g) => g.mall.agent.mode === 'dying', ['right'], 200);
    expect(sim.events.some((e) => e.type === 'death' && e.cause === 'fall')).toBe(true);
    sim.until((g) => g.mall.agent.mode === 'normal', [], 200);
    expect(sim.game.player.lives).toBe(2);
    expect(sim.game.mall.agent.invuln).toBeGreaterThan(60);
    // Respawn is on solid floor, clear of the shaft.
    expect(sim.game.mall.agent.x).toBeLessThan(12.5);
    expect(sim.game.mall.agent.y).toBe(floorY(4));
  });

  it('a grate holds the agent while the car is above', () => {
    const sim = playing();
    setCar(sim, 'A', 5);
    place(sim, 3, 12.9);
    sim.step(16, ['right']);
    const a = sim.game.mall.agent;
    expect(a.x).toBeGreaterThan(13.4);
    expect(a.y).toBe(floorY(3));
    expect(a.inCar).toBeNull();
  });

  it('a falling agent can be caught by a rising car', () => {
    const sim = playing();
    setCar(sim, 'A', 2);
    const car = carFor(sim, 'A');
    car.call = 3;
    place(sim, 4, 13.2);
    sim.step(12);
    sim.step(60, []);
    sim.step(10, ['right']);
    sim.step(60);
    expect(sim.game.mall.agent.onRoof).toBe('A');
    expect(sim.game.player.lives).toBe(3);
  });
});

describe('ducking', () => {
  it('holding down ducks and stops movement', () => {
    const sim = playing();
    place(sim, 4, 20);
    sim.step(10, ['down', 'right']);
    expect(sim.game.mall.agent.ducking).toBe(true);
    expect(sim.game.mall.agent.x).toBe(20);
    sim.step(1);
    expect(sim.game.mall.agent.ducking).toBe(false);
  });
});
