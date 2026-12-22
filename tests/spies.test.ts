import { describe, expect, it } from 'vitest';
import { addSpy, newGame, place, run } from './helpers';
import { createGame, startRun } from '../src/game/game';
import { AIM_FRAMES, DODGE_CHANCE, spyCanStand } from '../src/game/mall/spies';
import { SHAFTS, FLOOR_Y } from '../src/game/mall/layout';
import type { Game } from '../src/game/types';

/** Frames after a spy appears until it fires, aim starts and so on. */
function watch(g: Game, frames: number) {
  const aims: number[] = [];
  const shots: number[] = [];
  let aiming = false;
  for (let i = 1; i <= frames; i++) {
    const before = g.level!.bullets.filter((b) => b.owner === 'spy').length;
    run(g, 1);
    const spy = g.level!.spies[0]!;
    if (spy.state === 'aim' && !aiming) aims.push(i);
    aiming = spy.state === 'aim';
    if (g.level!.bullets.filter((b) => b.owner === 'spy').length > before) shots.push(i);
    g.run!.powers.star = 100;
    g.level!.bullets = [];
  }
  return { aims, shots };
}

function faceOff(loop = 1) {
  const g = newGame();
  g.run!.loop = loop;
  place(g, 300, 1);
  g.level!.cam = { x: 172, y: 0 };
  addSpy(g, 360, 1, { state: 'emerge', cool: 0, age: 0 });
  return g;
}

describe('spy fairness', () => {
  it('fires no sooner than about 2 s after appearing, after a half-second aim', () => {
    const { aims, shots } = watch(faceOff(), 400);
    expect(shots[0]).toBeGreaterThanOrEqual(110);
    expect(shots[0]).toBeLessThanOrEqual(160);
    expect(shots[0]! - aims[0]!).toBe(AIM_FRAMES);
    expect(AIM_FRAMES).toBe(30);
  });

  it('then shoots about every 2.5 s on loop 1, faster later but never above once a second', () => {
    const gaps = (loop: number) => {
      const { shots } = watch(faceOff(loop), 1500);
      return shots.slice(1).map((t, i) => t - shots[i]!);
    };
    for (const gap of gaps(1)) expect(gap).toBeGreaterThanOrEqual(150);
    for (const gap of gaps(1)) expect(gap).toBeLessThanOrEqual(175);
    for (const gap of gaps(9)) expect(gap).toBeGreaterThanOrEqual(60);
    expect(Math.max(...gaps(9))).toBeLessThan(Math.min(...gaps(1)));
  });

  it('dodges only about one straight shot in ten', () => {
    let ducked = 0;
    const shots = 800;
    const g = newGame(31);
    const L = g.level!;
    for (let i = 0; i < shots; i++) {
      place(g, 260, 1);
      L.spies = [];
      L.bullets = [];
      const spy = addSpy(g, 340, 1, { state: 'idle' });
      L.player.cooldown = 0;
      run(g, 1, ['right']);
      place(g, 260, 1);
      run(g, 1, ['a']);
      for (let k = 0; k < 24 && spy.state !== 'die' && spy.state !== 'duck'; k++) run(g, 1);
      if (spy.state === 'duck') ducked++;
    }
    expect(DODGE_CHANCE).toBe(0.1);
    expect(ducked / shots).toBeGreaterThan(0.06);
    expect(ducked / shots).toBeLessThan(0.14);
  });

  it('shoots high shots that a duck avoids and low shots that a jump avoids', () => {
    for (const [y, held] of [[15, ['down']], [6, ['b']]] as const) {
      const g = newGame();
      const L = g.level!;
      place(g, 300, 1);
      run(g, 1, [...held]);
      if (held[0] === 'b') run(g, 8);
      L.bullets.push({ x: 290, y: FLOOR_Y[1]! - y, vx: 2, vy: 0, owner: 'spy', volley: 0 });
      for (let i = 0; i < 10; i++) run(g, 1, held[0] === 'down' ? ['down'] : []);
      expect(L.player.state, held[0]).not.toBe('dying');
    }
  });

  it('never walks into a pit', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.A.y = FLOOR_Y[3]!;
    expect(spyCanStand(L, 1, SHAFTS.A.x + 12)).toBe(false);
    L.cars.A.y = FLOOR_Y[0]!;
    expect(spyCanStand(L, 1, SHAFTS.A.x + 12)).toBe(true);
    L.cars.A.y = FLOOR_Y[3]!;
    place(g, SHAFTS.A.x - 100, 1);
    const spy = addSpy(g, SHAFTS.A.x + 60, 1);
    for (let i = 0; i < 300; i++) {
      run(g, 1);
      g.run!.powers.star = 100;
      L.cars.A.y = FLOOR_Y[3]!;
      L.cars.A.target = null;
      expect(spy.x).toBeGreaterThanOrEqual(SHAFTS.A.x + 20);
    }
  });

  it('appear after about 5 s, from doors 64 to 200 px away, at most four at a time', () => {
    const g = createGame(5, { skipSplash: true });
    startRun(g, false);
    g.level!.arrival = null;
    place(g, 340, 2);
    let first = 0;
    let most = 0;
    const seen = new Set<number>();
    for (let i = 1; i < 4000; i++) {
      run(g, 1);
      const L = g.level!;
      g.run!.powers.star = 100;
      for (const s of L.spies) {
        if (seen.has(s.id)) continue;
        seen.add(s.id);
        first ||= i;
        const d = Math.abs(s.x - L.player.x);
        expect(d).toBeGreaterThanOrEqual(40);
        expect(d).toBeLessThanOrEqual(200);
        expect(Math.abs(s.floor - L.player.floor)).toBeLessThanOrEqual(1);
      }
      most = Math.max(most, L.spies.length);
    }
    expect(first).toBeGreaterThanOrEqual(240);
    expect(first).toBeLessThanOrEqual(400);
    expect(most).toBeLessThanOrEqual(4);
    expect(seen.size).toBeGreaterThan(1);
  });

  it('ignore you while you arrive', () => {
    const g = createGame(2, { skipSplash: true });
    startRun(g, false);
    addSpy(g, 140, 0, { cool: 0, age: 500, state: 'walk' });
    run(g, 150);
    expect(g.level!.bullets).toHaveLength(0);
  });
});
