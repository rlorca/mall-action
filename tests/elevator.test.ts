import { describe, expect, it } from 'vitest';
import { addSpy, count, keep, newGame, place, run, tap } from './helpers';
import { FLOOR_Y, SHAFTS, SHAFT_IDS, SHAFT_W } from '../src/game/mall/layout';
import type { Game, ShaftId } from '../src/game/types';

/** Stand inside a car stopped at the given floor. */
function board(g: Game, id: ShaftId, floor: number): void {
  const L = g.level!;
  L.cars[id].y = FLOOR_Y[floor]!;
  place(g, SHAFTS[id].x + SHAFT_W / 2, floor);
  L.player.car = id;
}

describe('driving', () => {
  it('moves 1px per frame while a direction is held', () => {
    const g = newGame();
    board(g, 'A', 1);
    run(g, 20, ['down']);
    expect(g.level!.cars.A.y).toBe(FLOOR_Y[1]! + 20);
    expect(g.level!.player.y).toBe(g.level!.cars.A.y);
  });

  it('glides on to the next floor when released, with exactly one ding', () => {
    const g = newGame();
    board(g, 'A', 1);
    const events = [...run(g, 10, ['down']), ...run(g, 100)];
    expect(g.level!.cars.A.y).toBe(FLOOR_Y[2]);
    expect(g.level!.cars.A.moving).toBe(false);
    expect(count(events, 'ding')).toBe(1);
  });

  it('moves one floor on a tap', () => {
    const g = newGame();
    board(g, 'B', 3);
    tap(g, 'up');
    run(g, 60);
    expect(g.level!.cars.B.y).toBe(FLOOR_Y[2]);
  });

  it('dings once at the end of the shaft, however long you hold', () => {
    const g = newGame();
    board(g, 'A', 2);
    const events = run(g, 300, ['down']);
    expect(g.level!.cars.A.y).toBe(FLOOR_Y[3]);
    expect(count(events, 'ding')).toBe(1);
  });

  it('announces the floor when it stops with you inside', () => {
    const g = newGame();
    board(g, 'A', 0);
    tap(g, 'down');
    run(g, 60);
    expect(g.fx.banner?.lines[0]).toContain('4F');
  });

  it('lets you out with left or right once stopped, not while moving', () => {
    const g = newGame();
    board(g, 'A', 1);
    run(g, 10, ['down']);
    const x = g.level!.player.x;
    run(g, 5, ['down', 'right']);
    expect(g.level!.player.x).toBe(x);
    run(g, 100);
    run(g, 30, ['right']);
    expect(g.level!.player.car).toBeNull();
    expect(g.level!.player.x).toBeGreaterThan(SHAFTS.A.x + SHAFT_W);
  });
});

describe('crushing', () => {
  it('flattens a player on the grate when the car comes down uncalled', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.C.y = FLOOR_Y[1]!;
    place(g, SHAFTS.C.x + 12, 2);
    L.cars.C.target = 3;
    run(g, 40);
    expect(L.player.state).toBe('dying');
    expect(L.player.deathCause).toBe('crush');
  });

  it('crushes spies waiting on a grate for points', () => {
    const g = newGame();
    const L = g.level!;
    board(g, 'A', 1);
    const spy = addSpy(g, SHAFTS.A.x + 12, 2, { state: 'idle', goal: SHAFTS.A.x + 12 });
    const events = run(g, 60, ['down']);
    expect(spy.state).toBe('die');
    expect(g.run!.score).toBe(300);
    expect(count(events, 'crush')).toBeGreaterThan(0);
    expect(L.player.state).not.toBe('dying');
  });

  it('crushes a roof rider against the top of the shaft', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.B.y = FLOOR_Y[3]!;
    place(g, SHAFTS.B.x + 12, 2);
    L.player.y = FLOOR_Y[3]! - 44;
    L.player.roof = 'B';
    L.cars.B.target = SHAFTS.B.top;
    run(g, 100);
    expect(L.player.deathCause).toBe('crush');
  });
});

describe('calling', () => {
  it('brings an empty car to the floor when you press up beside the opening', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.A.y = FLOOR_Y[0]!;
    place(g, SHAFTS.A.x - 4, 2);
    tap(g, 'up');
    run(g, 150);
    expect(L.cars.A.y).toBe(FLOOR_Y[2]);
    expect(L.cars.A.moving).toBe(false);
  });

  it('calls by itself after about half a second of standing still', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.A.y = FLOOR_Y[0]!;
    place(g, SHAFTS.A.x - 4, 2);
    run(g, 20);
    expect(L.cars.A.target).toBeNull();
    run(g, 20);
    expect(L.cars.A.target).toBe(2);
  });

  it('picks the caller up instead of crushing them', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.A.y = FLOOR_Y[0]!;
    place(g, SHAFTS.A.x + 12, 2);
    tap(g, 'up');
    run(g, 150);
    expect(L.player.state).toBe('ground');
    expect(L.player.car).toBe('A');
    expect(g.run!.lives).toBe(3);
  });

  it('does not crush a caller who is hopping when it arrives', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.A.y = FLOOR_Y[1]!;
    place(g, SHAFTS.A.x + 12, 2);
    tap(g, 'up');
    run(g, 20);
    for (let i = 0; i < 60; i++) run(g, 1, L.player.state === 'ground' && !L.player.car ? ['b'] : []);
    expect(g.run!.lives).toBe(3);
    expect(L.player.car).toBe('A');
  });

  it('can be summoned to every floor from every position: nothing strands you', () => {
    for (const id of SHAFT_IDS) {
      const s = SHAFTS[id];
      for (let from = s.top; from <= s.bottom; from++) {
        for (let car = s.top; car <= s.bottom; car++) {
          const g = newGame();
          const L = g.level!;
          L.cars[id].y = FLOOR_Y[car]!;
          place(g, s.x - 5, from);
          let arrived = false;
          for (let i = 0; i < 400 && !arrived; i++) {
            run(g, 1);
            arrived = !L.cars[id].moving && L.cars[id].y === FLOOR_Y[from];
          }
          expect(arrived, id + ' car at ' + car + ' caller at ' + from).toBe(true);
          expect(L.player.state).toBe('ground');
        }
      }
    }
  });
});

describe('passers-by and cars', () => {
  it('lets a spy who steps out of a car actually leave it', () => {
    const g = newGame();
    const L = g.level!;
    L.cars.A.y = FLOOR_Y[1]!;
    place(g, SHAFTS.A.x - 100, 1);
    const spy = addSpy(g, SHAFTS.A.x + SHAFT_W / 2, 1, { state: 'emerge', dir: -1 });
    run(g, 90);
    expect(spy.x).toBeLessThan(SHAFTS.A.x);
  });

  it('switches to muzak only once you have ridden, not when walking through a car', async () => {
    const { musicFor } = await import('../src/game/music');
    const g = newGame();
    board(g, 'A', 1);
    run(g, 5);
    expect(musicFor(g)).toBe('mall');
    run(g, 10, ['down']);
    expect(musicFor(g)).toBe('elevator');
    run(g, 100);
    expect(musicFor(g)).toBe('elevator');
    run(g, 40, ['right']);
    expect(musicFor(g)).toBe('mall');
  });
});

describe('the automatic car', () => {
  it('waits about two seconds and then picks another floor', () => {
    const g = newGame();
    const L = g.level!;
    const start = L.cars.C.y;
    run(g, 110);
    expect(L.cars.C.y).toBe(start);
    run(g, 40);
    expect(L.cars.C.y).not.toBe(start);
  });

  it('never leaves while someone is inside', () => {
    const g = newGame();
    board(g, 'C', 2);
    run(g, 600);
    expect(g.level!.cars.C.y).toBe(FLOOR_Y[2]);
  });

  it('departs when the passenger presses a button', () => {
    const g = newGame();
    board(g, 'C', 2);
    tap(g, 'down');
    run(g, 200);
    expect(g.level!.cars.C.y).toBeGreaterThan(FLOOR_Y[2]!);
    expect(g.level!.player.y).toBe(g.level!.cars.C.y);
  });

  it('dings when it stops near the player', () => {
    const g = newGame();
    const L = g.level!;
    place(g, SHAFTS.C.x + 60, 2);
    L.cars.C.y = FLOOR_Y[1]!;
    L.cars.C.target = 2;
    expect(count(keep(g, 60, []), 'ding')).toBe(1);
  });
});
