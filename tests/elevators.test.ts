import { describe, expect, it } from 'vitest';
import { CAR_SPEED, floorY, secs } from '../src/core/constants';
import { SHAFTS } from '../src/data/mall';
import { openingState } from '../src/rules/mall/world';
import { spawnSpy } from '../src/rules/mall/spies';
import { Sim, carFor, place, playing, setCar } from './helpers';

const ride = (floor: number, id: 'A' | 'B' | 'C' = 'A'): Sim => {
  const sim = playing();
  setCar(sim, id, floor);
  place(sim, floor, SHAFTS.find((s) => s.id === id)!.x);
  sim.step(2);
  expect(sim.game.mall.agent.inCar).toBe(id);
  sim.events.length = 0;
  return sim;
};

describe('manual elevators', () => {
  it('moves at walking speed while held', () => {
    const sim = ride(4);
    sim.step(16, ['down']);
    expect(carFor(sim, 'A').y).toBeCloseTo(floorY(4) - CAR_SPEED * 16, 5);
    expect(carFor(sim, 'A').moving).toBe(true);
  });

  it('glides on to the next floor and stops exactly level', () => {
    const sim = ride(4);
    sim.step(7, ['down']).step(120);
    const car = carFor(sim, 'A');
    expect(car.y).toBe(floorY(3));
    expect(car.moving).toBe(false);
    expect(openingState(car, 3)).toBe('level');
    expect(sim.count('ding')).toBe(1);
    expect(sim.game.mall.agent.y).toBe(floorY(3));
  });

  it('passes floors while held, dinging only on the stop', () => {
    const sim = ride(5);
    sim.step(100, ['down']).step(100);
    expect(carFor(sim, 'A').y).toBe(floorY(2));
    expect(sim.count('ding')).toBe(1);
  });

  it('does not repeat the ding when held at the end of the shaft', () => {
    const sim = ride(3);
    sim.step(400, ['down']);
    expect(carFor(sim, 'A').y).toBe(floorY(2));
    expect(sim.count('ding')).toBe(1);
    const top = ride(4);
    top.step(300, ['up']);
    expect(carFor(top, 'A').y).toBe(floorY(5));
    expect(top.count('ding')).toBe(1);
  });

  it('can reverse between floors', () => {
    const sim = ride(4);
    sim.step(10, ['down']).step(5, ['up']);
    expect(carFor(sim, 'A').dir).toBe(1);
    sim.step(60);
    expect(carFor(sim, 'A').y).toBe(floorY(4));
  });

  it('shows a floor banner to a rider', () => {
    const sim = ride(5);
    sim.step(1, ['down']).step(80);
    expect(sim.game.banner?.lines[0]).toContain('4F');
  });

  it('keeps the rider in while moving and lets them out when stopped', () => {
    const sim = ride(4);
    sim.step(5, ['down']);
    sim.step(30, ['down', 'right']);
    expect(sim.game.mall.agent.inCar).toBe('A');
    expect(sim.game.mall.agent.x).toBeLessThan(14.7);
    sim.step(100);
    sim.step(30, ['right']);
    expect(sim.game.mall.agent.inCar).toBeNull();
    expect(sim.game.mall.agent.x).toBeGreaterThan(14.9);
  });
});

describe('calling a car', () => {
  it('pressing up beside the opening summons it', () => {
    const sim = playing();
    setCar(sim, 'A', 2);
    place(sim, 4, 12.5);
    sim.tap('up');
    expect(carFor(sim, 'A').call).toBe(4);
    sim.until((g) => !carFor(sim, 'A').moving && carFor(sim, 'A').y === floorY(4) && g.frame > 0);
    expect(sim.count('ding')).toBe(1);
  });

  it('standing still beside it calls automatically after half a second', () => {
    const sim = playing();
    setCar(sim, 'A', 2);
    place(sim, 4, 12.5);
    sim.step(secs(0.5) - 2);
    expect(carFor(sim, 'A').call).toBeNull();
    sim.step(4);
    expect(carFor(sim, 'A').call).toBe(4);
  });

  it('a summoned car picks up an agent waiting on the grate', () => {
    const sim = playing();
    setCar(sim, 'A', 5);
    place(sim, 3, 14);
    sim.step(secs(0.6));
    expect(carFor(sim, 'A').call).toBe(3);
    sim.step(200);
    const a = sim.game.mall.agent;
    expect(a.mode).toBe('normal');
    expect(a.inCar).toBe('A');
    expect(a.y).toBe(floorY(3));
    expect(sim.game.player.lives).toBe(3);
  });

  it('pressing down on the grate also picks the agent up', () => {
    const sim = playing();
    setCar(sim, 'A', 4);
    place(sim, 2, 14);
    sim.tap('down').step(200);
    expect(sim.game.mall.agent.inCar).toBe('A');
    expect(sim.game.player.lives).toBe(3);
  });

  it('can always call the only car to the parking level, and back', () => {
    const sim = playing();
    setCar(sim, 'B', 4);
    place(sim, 0, 38.5);
    sim.step(secs(5));
    expect(carFor(sim, 'B').y).toBe(floorY(0));
    place(sim, 0, 41.5);
    setCar(sim, 'B', 3);
    sim.tap('up').step(secs(4));
    expect(carFor(sim, 'B').y).toBe(floorY(0));
  });
});

describe('crushing', () => {
  it('an uncalled car crushes an agent on the grate', () => {
    const sim = playing();
    setCar(sim, 'C', 5);
    place(sim, 3, 27);
    const car = carFor(sim, 'C');
    Object.assign(car, { target: 2, moving: true, dir: -1 });
    // Keep tapping so no automatic call is made.
    for (let i = 0; i < 120 && sim.game.mall.agent.mode === 'normal'; i++) sim.step(1, i % 2 ? ['a'] : []);
    expect(sim.events.some((e) => e.type === 'death' && e.cause === 'crush')).toBe(true);
  });

  it('crushes spies waiting on a grate, for 300 points', () => {
    const sim = playing();
    setCar(sim, 'A', 4);
    place(sim, 4, 14);
    sim.step(2);
    const spy = spawnSpy(sim.game, 14, 2, 'door');
    spy.state = 'idle';
    spy.goalWait = 100000;
    sim.step(200, ['down']);
    expect(spy.state).toBe('die');
    expect(spy.cause).toBe('crush');
    expect(sim.game.player.score).toBe(300);
  });

  it('crushes a roof rider against the top of the shaft', () => {
    const sim = playing();
    setCar(sim, 'A', 3);
    place(sim, 4, 12.9);
    sim.until((g) => g.mall.agent.onRoof === 'A', ['right'], 60);
    carFor(sim, 'A').call = 5;
    sim.until((g) => g.mall.agent.mode === 'dying', [], 300);
    expect(sim.events.some((e) => e.type === 'death' && e.cause === 'crush')).toBe(true);
  });
});

describe('the automatic car', () => {
  it('waits about two seconds, then goes to another floor', () => {
    const sim = playing();
    setCar(sim, 'C', 3);
    carFor(sim, 'C').wait = secs(2);
    place(sim, 4, 5);
    sim.step(secs(2) - 2);
    expect(carFor(sim, 'C').moving).toBe(false);
    sim.step(4);
    const car = carFor(sim, 'C');
    expect(car.moving).toBe(true);
    expect(car.target).not.toBe(3);
    expect(car.target).toBeGreaterThanOrEqual(1);
  });

  it('never sets off by itself with the agent standing inside', () => {
    const sim = playing();
    setCar(sim, 'C', 3);
    carFor(sim, 'C').wait = 10;
    place(sim, 3, 27);
    sim.step(secs(20));
    expect(carFor(sim, 'C').y).toBe(floorY(3));
    expect(carFor(sim, 'C').moving).toBe(false);
  });

  it('a rider can send it up or down', () => {
    const sim = ride(3, 'C');
    sim.tap('down').step(80);
    expect(carFor(sim, 'C').y).toBe(floorY(2));
    expect(sim.count('ding')).toBe(1);
    sim.step(secs(5));
    expect(carFor(sim, 'C').y).toBe(floorY(2));
  });

  it('never sets off with a spy standing inside', () => {
    const sim = playing();
    setCar(sim, 'C', 4);
    carFor(sim, 'C').wait = 10;
    place(sim, 1, 5);
    const spy = spawnSpy(sim.game, 27, 4, 'car');
    spy.inCar = 'C';
    spy.state = 'idle';
    spy.goalWait = 1e9;
    sim.step(secs(1.5));
    expect(carFor(sim, 'C').moving).toBe(false);
  });

  it('holds a summons while a spy is inside, then answers it', () => {
    const sim = playing();
    setCar(sim, 'C', 4);
    place(sim, 1, 25.5);
    const spy = spawnSpy(sim.game, 27, 4, 'car');
    Object.assign(spy, { inCar: 'C', state: 'idle', goalWait: 1e9 });
    sim.tap('up', 120);
    expect(carFor(sim, 'C').y).toBe(floorY(4));
    sim.game.mall.spies = [];
    sim.until(() => carFor(sim, 'C').y === floorY(1) && !carFor(sim, 'C').moving, [], 400);
  });

  it('answers a call and waits to be boarded', () => {
    const sim = playing();
    setCar(sim, 'C', 5);
    place(sim, 2, 25.5);
    sim.tap('up');
    sim.until(() => carFor(sim, 'C').y === floorY(2) && !carFor(sim, 'C').moving);
    sim.step(secs(1.5));
    expect(carFor(sim, 'C').moving).toBe(false);
    sim.step(30, ['right']);
    expect(sim.game.mall.agent.inCar).toBe('C');
  });
});
