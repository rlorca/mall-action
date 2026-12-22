import { describe, expect, it } from 'vitest';
import { newGame, place, run, tap, keep, count } from './helpers';
import { FLOOR_Y, SHAFTS } from '../src/game/mall/layout';

const F4 = 1;
const ground = FLOOR_Y[F4]!;

describe('walking and jumping', () => {
  it('walks 1px per frame', () => {
    const g = newGame();
    place(g, 300, F4);
    run(g, 40, ['right']);
    expect(g.level!.player.x).toBe(340);
  });

  it('jumps about 20px and lands back on the floor', () => {
    const g = newGame();
    place(g, 300, F4);
    const events = run(g, 1, ['b']);
    let top = ground;
    let frames = 1;
    while (g.level!.player.state === 'air' && frames < 100) {
      run(g, 1);
      top = Math.min(top, g.level!.player.y);
      frames++;
    }
    expect(count(events, 'jump')).toBe(1);
    expect(ground - top).toBeGreaterThanOrEqual(18);
    expect(ground - top).toBeLessThanOrEqual(22);
    expect(frames).toBeGreaterThan(24);
    expect(frames).toBeLessThan(40);
    expect(g.level!.player.y).toBe(ground);
    expect(g.level!.player.kick).toBe(false);
  });

  it('carries momentum into a jump-kick', () => {
    const g = newGame();
    place(g, 300, F4);
    run(g, 1, ['right', 'b']);
    expect(g.level!.player.kick).toBe(true);
    run(g, 60);
    expect(g.level!.player.x).toBeGreaterThan(325);
    expect(g.level!.player.kick).toBe(false);
  });

  it('jumps higher in sneakers', () => {
    const g = newGame();
    place(g, 300, F4);
    g.run!.powers.speed = { kind: 'sneakers', t: 1000 };
    run(g, 1, ['b']);
    let top = ground;
    for (let i = 0; i < 60; i++) {
      run(g, 1);
      top = Math.min(top, g.level!.player.y);
    }
    expect(ground - top).toBeGreaterThan(22);
  });

  it('ducks while Down is held, without moving', () => {
    const g = newGame();
    place(g, 300, F4);
    run(g, 10, ['down', 'right']);
    expect(g.level!.player.duck).toBe(true);
    expect(g.level!.player.x).toBe(300);
    run(g, 1);
    expect(g.level!.player.duck).toBe(false);
  });
});

describe('falling', () => {
  it('lands safely on a car roof one floor down', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.A.y = FLOOR_Y[2]!;
    place(g, SHAFTS.A.x - 8, F4);
    run(g, 20, ['right']);
    run(g, 10);
    expect(L.player.state).not.toBe('dying');
    expect(L.player.roof).toBe('A');
    expect(L.player.y).toBe(FLOOR_Y[2]! - 44);
    expect(g.run!.lives).toBe(3);
  });

  it('is killed by a fall of more than one floor', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.A.y = FLOOR_Y[3]!;
    place(g, SHAFTS.A.x - 8, F4);
    run(g, 20, ['right']);
    run(g, 40);
    expect(L.player.state).toBe('dying');
    expect(L.player.deathCause).toBe('fall');
  });

  it('can be jumped across', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.A.y = FLOOR_Y[3]!;
    place(g, SHAFTS.A.x - 2, F4);
    run(g, 1, ['right', 'b']);
    keep(g, 40, ['right']);
    expect(L.player.state).toBe('ground');
    expect(L.player.floor).toBe(F4);
    expect(L.player.x).toBeGreaterThan(SHAFTS.A.x + 24);
  });

  it('respawns at the last safe spot, blinking and with the coast cleared', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.A.y = FLOOR_Y[3]!;
    place(g, SHAFTS.A.x - 40, F4);
    L.spies.push({ id: 99, x: 700, floor: 4, dir: 1, state: 'walk', t: 0, age: 0, cool: 0, aimHigh: true, volleySeen: 0, goal: null, goalT: 0, slide: 0 });
    run(g, 45, ['right']);
    run(g, 130);
    const p = L.player;
    expect(g.run!.lives).toBe(2);
    expect(p.state).toBe('ground');
    expect(p.floor).toBe(F4);
    expect(p.x).toBeLessThan(SHAFTS.A.x);
    expect(p.invuln).toBeGreaterThan(60);
    expect(L.spies).toHaveLength(0);
  });
});

describe('escalators', () => {
  it('carry the agent up from the bottom landing and down from the top', () => {
    const g = newGame();
    place(g, 96, 2);
    tap(g, 'up');
    expect(g.level!.player.state).toBe('escalator');
    run(g, 60);
    expect(g.level!.player.floor).toBe(1);
    expect(g.level!.player.x).toBe(152);
    tap(g, 'down');
    run(g, 60);
    expect(g.level!.player.floor).toBe(2);
    expect(g.level!.player.x).toBe(96);
  });
});
