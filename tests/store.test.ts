import { describe, expect, it } from 'vitest';
import { Btn } from '../src/core/input';
import { stepGame } from '../src/game/game';
import { createRoom, fixtureCenter, touchingFixtures, GRACE_FRAMES } from '../src/game/room';
import { TILE } from '../src/game/rooms';
import { searchFrames } from '../src/game/rules';
import type { GameState } from '../src/game/types';
import type { StoreId } from '../src/game/layout';
import { NONE, hold, playing, press, run } from './helpers';

function inStore(id: StoreId, seed = 1): GameState {
  const g = playing(seed);
  const l = g.level!;
  l.spies = [];
  l.spawnT = 1e9;
  l.paT = 1e9;
  l.room = createRoom(g, id);
  g.scene = 'store';
  return g;
}
function calm(g: GameState) {
  const r = g.level!.room!;
  r.guards = [];
  r.talk = 0;
  r.cave = null;
}
/** Stand the agent on tile (tx, ty) centre. */
function standAt(g: GameState, tx: number, ty: number, face: 'up' | 'down' | 'left' | 'right' = 'up') {
  const p = g.level!.room!.player;
  p.x = tx * TILE + 8;
  p.y = ty * TILE + 8;
  p.face = face;
}

describe('searching is forgiving', () => {
  it('a single tap of B runs a whole search with a progress bar', () => {
    const g = inStore('radioshock');
    calm(g);
    const r = g.level!.room!;
    // fixture at (2,3) (".FF..") -> stand below it at (2,5)? use (2,2) above row-3 fixture
    standAt(g, 2, 2, 'down');
    expect(touchingFixtures(g, r).length).toBeGreaterThan(0);
    stepGame(g, press(Btn.B));
    expect(r.player.search).not.toBe(null);
    run(g, searchFrames(g.power) + 2, NONE);
    expect(r.player.search).toBe(null);
    expect(g.level!.rooms.radioshock!.opened.some((o) => o)).toBe(true);
  });
  it('a fixture touched from a gap at the side counts, and the agent turns to face it', () => {
    const g = inStore('sambaddy');
    calm(g);
    const r = g.level!.room!;
    // row 3/4 is ".F.F.F.F.F" : tile (2,4) is a gap between fixtures (1,4) and (3,4)
    standAt(g, 2, 4, 'up');
    const c = touchingFixtures(g, r);
    expect(c.length).toBeGreaterThan(0);
    stepGame(g, press(Btn.B));
    expect(r.player.search).not.toBe(null);
    const f = r.fixtures[r.player.search!.fixture];
    const fc = fixtureCenter(f);
    if (fc.x < r.player.x) expect(r.player.face).toBe('left');
    else if (fc.x > r.player.x) expect(r.player.face).toBe('right');
  });
  it('only a fresh press of a different direction (or shooting) cancels', () => {
    const g = inStore('radioshock');
    calm(g);
    const r = g.level!.room!;
    standAt(g, 2, 2, 'down');
    stepGame(g, press(Btn.B));
    run(g, 5, hold(Btn.Down)); // holding toward it: keeps searching
    expect(r.player.search).not.toBe(null);
    stepGame(g, press(Btn.Left));
    expect(r.player.search).toBe(null);
    stepGame(g, press(Btn.B));
    expect(r.player.search).not.toBe(null);
    stepGame(g, press(Btn.A));
    expect(r.player.search).toBe(null);
  });
  it('holding B after a search does not immediately search the next fixture', () => {
    const g = inStore('radioshock');
    calm(g);
    const r = g.level!.room!;
    standAt(g, 2, 2, 'down');
    stepGame(g, press(Btn.B));
    run(g, searchFrames(g.power) + 100, hold(Btn.B));
    expect(r.player.search).toBe(null);
    expect(g.level!.rooms.radioshock!.opened.filter((o) => o).length).toBe(1);
  });
  it('re-entering keeps opened fixtures open; a cleared target store cannot be entered again', () => {
    const g = inStore('kgb');
    calm(g);
    const persist = g.level!.rooms.kgb!;
    const pk = persist.contents.findIndex((c) => c.k === 'package');
    persist.opened[0] = true;
    const f = g.level!.room!.fixtures[pk];
    // stand on a free neighbour of the package fixture
    const r = g.level!.room!;
    const spot = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dy]) => [f.tx + dx, f.ty + dy]).find(([x, y]) => r.grid[y][x] === '.')!;
    standAt(g, spot[0], spot[1], 'up');
    r.player.face = spot[1] > f.ty ? 'up' : spot[1] < f.ty ? 'down' : spot[0] > f.tx ? 'left' : 'right';
    stepGame(g, press(Btn.B));
    while (r.player.search && r.player.search.fixture !== pk) {
      r.player.search = null;
      persist.opened[touchingFixtures(g, r)[0]] = true;
      stepGame(g, press(Btn.B));
    }
    run(g, 60, NONE);
    expect(g.level!.packages).toBe(1);
    expect(g.level!.cleared.kgb).toBe(true);
    expect(r.player.hold?.sprite).toBe('package');
    const r2 = createRoom(g, 'kgb');
    expect(r2.fixtures.length).toBe(r.fixtures.length);
    expect(g.level!.rooms.kgb!.opened[0]).toBe(true);
  });
});

describe('guards', () => {
  it('give a grace period before shooting someone who just walked in', () => {
    const g = inStore('footlock');
    const r = g.level!.room!;
    r.talk = 0;
    r.grace = GRACE_FRAMES;
    let shots = 0;
    for (let i = 0; i < GRACE_FRAMES - 5; i++) {
      stepGame(g, NONE);
      shots += g.events.filter((e) => e.id === 'enemyShot').length;
    }
    expect(shots).toBe(0);
  });
  it('first-visit lines: guards hold still and speak', () => {
    const g = inStore('kgb');
    const r = g.level!.room!;
    expect(r.talk).toBeGreaterThan(0);
    const pos = r.guards.map((gd) => [gd.x, gd.y]);
    run(g, 100, NONE);
    expect(r.guards.map((gd) => [gd.x, gd.y])).toEqual(pos);
    const texts = g.fx.bubbles.map((b) => b.text);
    expect(texts).toContain("DIMITRI, HE'S HERE!");
    // second visit: no lines
    const r2 = createRoom(g, 'kgb');
    expect(r2.talk).toBe(0);
  });
  it('security bots take 3 hits', () => {
    const g = inStore('sharper');
    const r = g.level!.room!;
    r.talk = 0;
    const bot = r.guards.find((x) => x.kind === 'bot')!;
    for (let i = 0; i < 2; i++) {
      r.bullets.push({ x: bot.x - 10, y: bot.y, vx: 4, vy: 0, owner: 'player', dist: 0 });
      run(g, 4, NONE);
    }
    expect(bot.dead).toBe(0);
    r.bullets.push({ x: bot.x - 10, y: bot.y, vx: 4, vy: 0, owner: 'player', dist: 0 });
    run(g, 4, NONE);
    expect(bot.dead).toBeGreaterThan(0);
  });
});

describe('store extras', () => {
  it('GameStonk cave: frozen typewriter, item on the pedestal, +1 point, inventory, clerk vanishes', () => {
    const g = inStore('gamestonk');
    const r = g.level!.room!;
    expect(r.cave?.phase).toBe('type');
    const p0 = { x: r.player.x, y: r.player.y };
    run(g, 30, hold(Btn.Up));
    expect([r.player.x, r.player.y]).toEqual([p0.x, p0.y]); // input frozen
    run(g, 200, NONE);
    expect(r.cave!.phase).toBe('item');
    r.guards = [];
    const py = r.grid.findIndex((row) => row.includes('P'));
    standAt(g, r.grid[py].indexOf('P'), py + 1, 'up');
    const s0 = g.score;
    const ev: string[] = [];
    for (let i = 0; i < 40 && r.cave!.phase === 'item'; i++) {
      stepGame(g, hold(Btn.Up));
      for (const e of g.events) ev.push(e.id);
    }
    expect(r.cave!.phase).toBe('got');
    expect(ev).toContain('itemget');
    expect(g.score - s0).toBe(1);
    expect(g.jokes.length).toBe(1);
    expect(r.cave!.clerk).toBe(false);
    expect(g.eggDone).toBe(true);
    expect(createRoom(g, 'gamestonk').cave).toBe(null);
  });
  it('Forever 12 fitting room: sometimes a changing spy, contents stay unsearched', () => {
    let surprises = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const g = inStore('f12', seed);
      calm(g);
      const r = g.level!.room!;
      const fi = r.fixtures.findIndex((f) => f.kind === 'R');
      const f = r.fixtures[fi];
      standAt(g, f.tx, f.ty + 1, 'up');
      stepGame(g, press(Btn.B));
      if (r.player.search?.fixture !== fi) continue;
      run(g, searchFrames(g.power) + 2, NONE);
      const persist = g.level!.rooms.f12!;
      if (persist.surprised[fi]) {
        surprises++;
        expect(persist.opened[fi]).toBe(false);
        expect(r.guards.some((gd) => gd.undies > 0)).toBe(true);
        expect(g.fx.bubbles.some((b) => b.text === 'OCCUPIED!!')).toBe(true);
      }
    }
    expect(surprises).toBeGreaterThan(2);
    expect(surprises).toBeLessThan(22);
  });
  it('KGB toy shelf: shooting it releases 3 wind-up toys that stun guards', () => {
    const g = inStore('kgb');
    const r = g.level!.room!;
    r.talk = 0;
    r.grace = 9999;
    // shelf at (1,1)..(3,1): stand below (2,2) facing up and shoot
    standAt(g, 2, 2, 'up');
    stepGame(g, press(Btn.A));
    run(g, 10, NONE);
    expect(r.toys.length).toBe(3);
    const gd = r.guards[0];
    gd.x = r.toys[0].x;
    gd.y = r.toys[0].y;
    gd.tx = gd.x;
    gd.ty = gd.y;
    run(g, 2, NONE);
    expect(gd.stun).toBeGreaterThan(0);
  });
  it('Sam Baddy listening booth plays SIDE B until you leave', async () => {
    const { musicFor } = await import('../src/game/game');
    const g = inStore('sambaddy');
    calm(g);
    const r = g.level!.room!;
    expect(musicFor(g)).toBe('store_sambaddy');
    const ly = r.grid.findIndex((row) => row.includes('L'));
    standAt(g, r.grid[ly].indexOf('L'), ly, 'up');
    stepGame(g, NONE);
    expect(r.booth).toBe(true);
    expect(musicFor(g)).toBe('booth');
    standAt(g, 5, 5);
    stepGame(g, NONE);
    expect(musicFor(g)).toBe('booth');
  });
  it('walking out of the door fades back to the mall at that door', () => {
    const g = inStore('radioshock');
    calm(g);
    for (let i = 0; i < 200 && g.scene === 'store'; i++) stepGame(g, hold(Btn.Down));
    expect(g.scene).toBe('mall');
    expect(g.level!.player.x).toBe(168);
  });
});
