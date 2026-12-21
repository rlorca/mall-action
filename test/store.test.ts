import { describe, expect, it } from 'vitest';
import { Rng } from '../src/core/rng';
import { CLERK_LINE, JOKE_ITEMS, STORE_LINES } from '../src/game/copy';
import { STORES, type StoreId } from '../src/game/layout';
import { FOODS, SHOP_POWERS } from '../src/game/powerups';
import { ROOMS, TILE, parseRoom, walkable } from '../src/game/rooms';
import { SEARCH_T, STUN_T, Store } from '../src/game/store';
import { setupStores } from '../src/game/storeSetup';
import { BTN, hold, inStore, press, run, sounds } from './helpers';

const OPEN = STORES.filter((s) => s.role !== 'closed');
const POWERS: readonly string[] = [...SHOP_POWERS, ...FOODS];
/** Stands the agent on a tile. */
const stand = (s: Store, tx: number, ty: number): void => { s.a.x = tx * TILE + 8; s.a.y = ty * TILE + 8; };
/** A floor tile next to a fixture. */
function beside(s: Store, i: number): { tx: number; ty: number; toward: number } {
  const f = s.room.fixtures[i]!;
  for (const [dx, dy, b] of [[0, 1, BTN.UP], [-1, 0, BTN.RIGHT], [1, 0, BTN.LEFT], [0, -1, BTN.DOWN]] as const)
    if (!s.solidAt(f.tx + dx, f.ty + dy) && f.ty + dy < s.room.rows - 1) return { tx: f.tx + dx, ty: f.ty + dy, toward: b };
  throw new Error('fixture walled in');
}

describe('room templates', () => {
  it.each(OPEN.map((s) => s.id))('%s is a valid room', (id) => {
    const tiles = ROOMS[id]!;
    expect(tiles).toHaveLength(11);
    const room = parseRoom(tiles);
    expect(room.cols).toBe(16);
    expect(room.doorX).toBe(128);
    expect(tiles[10]).toBe('#######DD#######');
    tiles.forEach((r, y) => { if (y < 10) expect(r[0]! + r[15]!).toBe('##'); });
    expect(tiles[0]).toBe('#'.repeat(16));
    expect(room.guards.length).toBeGreaterThanOrEqual(1);
    expect(room.guards.length).toBeLessThanOrEqual(3);
    expect(room.fixtures.length).toBeGreaterThanOrEqual(8);
    const reach = walkable(room);
    for (const f of room.fixtures) expect([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => reach.has((f.ty + dy!) * 16 + f.tx + dx!)), id + ' ' + f.tx + ',' + f.ty).toBe(true);
    for (const g of room.guards) expect(reach.has(g.ty * 16 + g.tx)).toBe(true);
    if (room.pedestal) expect(reach.has(room.pedestal.ty * 16 + room.pedestal.tx)).toBe(true);
  });
  it('layouts are all different and lines have the speakers they need', () => {
    expect(new Set(OPEN.map((s) => ROOMS[s.id]!.join())).size).toBe(10);
    for (const [id, lines] of Object.entries(STORE_LINES)) {
      const kinds = parseRoom(ROOMS[id as StoreId]!).guards.map((g) => g.kind);
      for (const l of lines) expect(kinds).toContain(l.who);
    }
  });
  it('rooms may be any size, with a camera', () => {
    const wide = ['#'.repeat(30), ...Array.from({ length: 18 }, () => '#' + '.'.repeat(28) + '#'), '#'.repeat(14) + 'DD' + '#'.repeat(14)];
    const { g } = inStore('kgb');
    const original = ROOMS.kgb!;
    ROOMS.kgb = wide;
    try {
      const s = new Store(g.ctx, 'kgb');
      expect(s.room.doorX).toBe(240);
      expect([s.camX, s.camY]).toEqual([112, 144]);
      s.a.x = 20;
      s.a.y = 20;
      s.step(hold(0));
      expect([s.camX, s.camY]).toEqual([0, 0]);
    } finally {
      ROOMS.kgb = original;
    }
  });
});

describe('level set-up', () => {
  it('one package per target store, shops never trapped or empty', () => {
    for (let seed = 0; seed < 200; seed++) {
      const m = setupStores(new Rng(seed), false);
      expect(m.size).toBe(10);
      for (const s of OPEN) {
        const { contents } = m.get(s.id)!;
        expect(contents.filter((c) => c === 'package')).toHaveLength(s.role === 'target' ? 1 : 0);
        if (s.role === 'shop') {
          expect(contents).not.toContain('trap');
          expect(contents.filter((c) => POWERS.includes(c)).length).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });
  it('Black Friday puts a power-up in every other fixture', () => {
    for (const st of setupStores(new Rng(4), true).values()) for (const c of st.contents) expect(c === 'package' || POWERS.includes(c)).toBe(true);
  });
  it('food comes mostly from the food court', () => {
    let court = 0;
    let rest = 0;
    for (let seed = 0; seed < 200; seed++) for (const st of setupStores(new Rng(seed), false).values()) {
      const n = st.contents.filter((c) => (FOODS as readonly string[]).includes(c)).length;
      if (st.id === 'hotspy') court += n; else rest += n;
    }
    expect(court).toBeGreaterThan(rest);
  });
});

describe('moving around', () => {
  it('vertical input wins, walls are solid, the door leads out', () => {
    const { g, s } = inStore('kgb');
    stand(s, 7, 8);
    run(g, 5, BTN.LEFT | BTN.UP);
    expect([s.a.x, s.a.dir]).toEqual([7 * TILE + 8, 'up']);
    stand(s, 1, 8);
    run(g, 30, BTN.LEFT);
    expect(s.a.x).toBe(21);
    stand(s, 7, 9);
    run(g, 60, BTN.DOWN);
    expect(g.scene).toBe('mall');
  });
  it('corner assist slips the agent through a gap he nearly lines up with', () => {
    const { g, s } = inStore('kgb');
    // The gap between the shelves at columns 4 and 11 on row 3 starts at column 5.
    s.a.x = 5 * TILE + 1;
    s.a.y = 4 * TILE + 8;
    run(g, 40, BTN.UP);
    expect(s.a.y).toBeLessThan(3 * TILE);
  });
});

describe('searching', () => {
  const setup = (what: 'nothing' | 'package' | 'trap' | 'rapid', seed = 1) => {
    const q = inStore('lockpicker', seed);
    const i = q.s.room.fixtures.findIndex((f) => f.ty === 4);
    q.s.state.contents[i] = what;
    if (what !== 'package') q.s.state.contents.forEach((c, k) => { if (c === 'package') q.s.state.contents[k] = 'nothing'; });
    const b = beside(q.s, i);
    stand(q.s, b.tx, b.ty);
    return { ...q, i, b };
  };
  it('a single tap of B runs the whole search, about 0.75 s', () => {
    const { g, s, i } = setup('nothing');
    g.step(press(BTN.B));
    expect(s.a.search?.fx).toBe(i);
    let n = 0;
    while (!s.state.opened[i] && n < 200) { run(g, 1); n++; }
    expect(n).toBe(SEARCH_T);
    expect(g.run.banner?.lines).toEqual(['NOTHING HERE']);
  });
  it('works from any side, and turns the agent to face the fixture', () => {
    const { g, s, i, b } = setup('nothing');
    s.a.dir = 'down';
    if (b.toward === BTN.DOWN) s.a.dir = 'up';
    g.step(press(BTN.B));
    expect(s.a.search?.fx).toBe(i);
    expect(s.a.dir).toBe({ [BTN.UP]: 'up', [BTN.DOWN]: 'down', [BTN.LEFT]: 'left', [BTN.RIGHT]: 'right' }[b.toward]);
  });
  it('counts a fixture beside a one-tile gap as touched', () => {
    const { g, s } = inStore('lockpicker');
    // Row 4 has a gap at column 4 between two fixtures.
    stand(s, 4, 4);
    s.a.dir = 'up';
    run(g, 1);
    expect(s.reachable).toBeGreaterThanOrEqual(0);
    g.step(press(BTN.B));
    expect(['left', 'right']).toContain(s.a.dir);
    expect(s.a.search).not.toBeNull();
  });
  it('prefers the fixture the agent faces', () => {
    const { g, s } = inStore('lockpicker');
    for (const [dir, tx] of [['left', 3], ['right', 5]] as const) {
      s.a.search = null;
      stand(s, 4, 4);
      s.a.dir = dir;
      g.step(press(BTN.B));
      expect(s.room.fixtures[s.a.search!.fx]!.tx).toBe(tx);
      run(g, 1);
    }
  });
  it('only a fresh press of another direction, or a shot, cancels', () => {
    const { g, s, b } = setup('nothing');
    s.a.dir = b.toward === BTN.UP ? 'up' : 'right';
    g.step({ held: b.toward | BTN.B, pressed: BTN.B });
    run(g, 5, b.toward);
    expect(s.a.search).not.toBeNull();
    for (let k = 0; k < 5; k++) g.step(hold(BTN.LEFT));
    expect(s.a.search).not.toBeNull();
    g.step(press(BTN.LEFT));
    expect(s.a.search).toBeNull();
    const q = setup('nothing');
    q.g.step(press(BTN.B));
    q.g.step(press(BTN.A));
    expect(q.s.a.search).toBeNull();
  });
  it('holding B does not roll over into the next fixture', () => {
    const { g, s } = setup('nothing');
    run(g, 200, BTN.B);
    expect(s.state.opened.filter(Boolean)).toHaveLength(1);
    expect(s.a.search).toBeNull();
  });
  it('a package: held overhead, 500 points, counted, store cleared', () => {
    const { g, s } = setup('package');
    const ev = run(g, SEARCH_T + 2, BTN.B);
    expect(s.a.hold?.what).toBe('package');
    expect(g.run.packages).toBe(1);
    expect(g.run.score).toBe(500);
    expect(s.state.cleared).toBe(true);
    expect(g.run.banner?.lines).toEqual(['PACKAGE 1/6']);
    expect(sounds(ev, 'fanfare')).toBe(1);
  });
  it('a trap: smoke, a banner and a second of stars', () => {
    const { g, s } = setup('trap');
    run(g, SEARCH_T + 1, BTN.B);
    expect(s.a.stun).toBeGreaterThan(STUN_T - 5);
    const x = s.a.x;
    run(g, 30, BTN.LEFT);
    expect(s.a.x).toBe(x);
    expect(g.run.banner?.lines).toEqual(["IT'S A TRAP!"]);
  });
  it('a power-up is granted with 50 points and its name', () => {
    const { g } = setup('rapid');
    run(g, SEARCH_T + 2, BTN.B);
    expect(g.run.power.weapon).toBe('rapid');
    expect(g.run.score).toBe(50);
    expect(g.run.banner?.lines).toEqual(['RAPID FIRE']);
  });
  it('sneakers search faster', () => {
    const { g, s, i } = setup('nothing');
    g.run.power.speed = 'sneakers';
    g.run.power.speedT = 1000;
    run(g, 30, BTN.B);
    expect(s.state.opened[i]).toBe(true);
  });
  it('opened fixtures stay open after leaving; guards come back', () => {
    const { g, s, i } = setup('nothing');
    run(g, SEARCH_T + 2, BTN.B);
    const again = new Store(g.ctx, 'lockpicker');
    expect(again.state.opened[i]).toBe(true);
    expect(again.guards.length).toBe(s.room.guards.length);
  });
});

describe('guards', () => {
  it('give a newcomer a grace period, then shoot along clear lines', () => {
    const { g, s } = inStore('hotspy', 1, true);
    s.grace = 100;
    let first = 0;
    for (let i = 1; i < 900 && !first; i++) {
      s.a.inv = 50;
      stand(s, 7, 5);
      if (sounds(run(g, 1), 'enemyShot')) first = i;
    }
    expect(first).toBeGreaterThan(100);
  });
  it('a security bot takes three hits; a spy one', () => {
    const { g, s } = inStore('imagine', 1, true);
    const bot = s.guards.find((q) => q.kind === 'bot')!;
    for (let n = 0; n < 3; n++) {
      expect(bot.state).not.toBe('dying');
      s.shots.push({ x: bot.x, y: bot.y, vx: 0.1, vy: 0, kind: 'mine', volley: n, t: 0 });
      run(g, 1);
    }
    expect(bot.state).toBe('dying');
  });
  it('bots kill on contact; dying costs a life and restarts at the door', () => {
    const { g, s } = inStore('imagine', 1, true);
    const bot = s.guards.find((q) => q.kind === 'bot')!;
    bot.age = 100;
    s.a.x = bot.x;
    s.a.y = bot.y;
    run(g, 90);
    expect(g.run.lives).toBe(2);
    expect(g.scene).toBe('store');
    expect(s.a.x).toBe(s.room.doorX);
  });
  it('guards never leave the floor', () => {
    for (const st of OPEN) {
      const { g, s } = inStore(st.id, 7, true);
      s.egg = null;
      for (let i = 0; i < 1500; i++) {
        s.a.inv = 50;
        run(g, 1);
        for (const q of s.guards) expect(s.solidAt(Math.floor(q.x / TILE), Math.floor(q.y / TILE)), st.id).toBe(false);
      }
    }
  });
});

describe('store extras', () => {
  it('fitting rooms are occupied about a quarter of the time, and keep their contents', () => {
    let hits = 0;
    const n = 400;
    const { g, s } = inStore('forever12', 5);
    const i = s.room.fixtures.findIndex((f) => f.kind === 'X' && !s.solidAt(f.tx, f.ty + 1));
    for (let k = 0; k < n; k++) {
      s.guards = [];
      s.shots = [];
      s.state.opened[i] = s.state.checked[i] = false;
      s.state.contents[i] = 'nothing';
      const f = s.room.fixtures[i]!;
      stand(s, f.tx, f.ty + 1);
      s.a.dir = 'up';
      s.a.stun = 0;
      g.step(press(BTN.B));
      run(g, SEARCH_T);
      if (s.guards.length) {
        hits++;
        expect(s.state.opened[i]).toBe(false);
        expect(s.guards[0]!.state).toBe('shriek');
        expect(s.bubbles.some((b) => b.text === 'OCCUPIED!!')).toBe(true);
      }
    }
    expect(hits / n).toBeGreaterThan(0.18);
    expect(hits / n).toBeLessThan(0.33);
  });
  it('the occupant throws a shoe, comes out and fights', () => {
    const { g, s } = inStore('forever12', 5);
    const i = s.room.fixtures.findIndex((f) => f.kind === 'X' && !s.solidAt(f.tx, f.ty + 1));
    const f = s.room.fixtures[i]!;
    s.guards.push({ kind: 'spy', x: f.tx * 16 + 8, y: f.ty * 16 + 8, dir: 'down', tx: f.tx, ty: f.ty, state: 'shriek', t: 0, age: 0, cd: 60, stun: 0, hp: 1, axis: 'h', anim: 0, hurt: 0 });
    stand(s, f.tx, f.ty + 3);
    run(g, 45);
    expect(s.a.stun > 0 || s.shots.some((q) => q.kind === 'shoe')).toBe(true);
    run(g, 60);
    expect(s.guards[0]!.state).not.toBe('shriek');
  });
  it('shooting a toy shelf frees three toys, once; they stun guards and set off traps', () => {
    const { g, s } = inStore('kgb');
    const i = s.room.fixtures.findIndex((f) => f.kind === 'T' && f.ty === 3);
    const f = s.room.fixtures[i]!;
    stand(s, f.tx, f.ty + 2);
    s.a.dir = 'up';
    g.step(press(BTN.A));
    run(g, 20);
    expect(s.toys).toHaveLength(3);
    g.step(press(BTN.A));
    run(g, 20);
    expect(s.toys).toHaveLength(3);
    const toy = s.toys[0]!;
    s.guards.push({ kind: 'spy', x: toy.x, y: toy.y, dir: 'down', tx: Math.floor(toy.x / 16), ty: Math.floor(toy.y / 16), state: 'walk', t: 0, age: 0, cd: 1e9, stun: 0, hp: 1, axis: 'h', anim: 0, hurt: 0 });
    run(g, 2);
    expect(s.guards[0]!.stun).toBeGreaterThan(0);
    const trap = s.room.fixtures.findIndex((q) => q.ty === 7);
    const t = s.room.fixtures[trap]!;
    s.state.contents[trap] = 'trap';
    s.guards[0]!.stun = 0;
    Object.assign(s.guards[0]!, { x: (t.tx + 1) * 16 + 8, y: t.ty * 16 + 24, tx: t.tx + 1, ty: t.ty + 1 });
    s.toys = [{ x: t.tx * 16 - 8, y: t.ty * 16 + 8, dir: 'right', t: 0 }];
    run(g, 6);
    expect(s.state.opened[trap]).toBe(true);
    expect(s.guards[0]!.stun).toBeGreaterThan(0);
  });
  it('the listening booth changes the record until you step off', () => {
    const { g, s } = inStore('sambaddy');
    expect(g.music).toBe('sambaddy');
    stand(s, 1, 1);
    run(g, 1);
    expect(g.music).toBe('booth');
    expect(g.run.banner?.lines).toEqual(['NOW PLAYING: SIDE B']);
    stand(s, 5, 3);
    run(g, 1);
    expect(g.music).toBe('sambaddy');
  });
  it('the GameStonk clerk: frozen while he talks, one useless item, +1 point, once per game', () => {
    const { g, s } = inStore('gamestonk', 3, true);
    const y = s.a.y;
    run(g, 60, BTN.UP);
    expect(s.a.y).toBe(y);
    run(g, CLERK_LINE.length * 3 + 100);
    expect(s.egg?.phase).toBe('offer');
    s.guards = [];
    stand(s, s.room.pedestal!.tx, s.room.pedestal!.ty);
    run(g, 2);
    expect(s.a.hold?.what).toBe('joke');
    expect(g.run.score).toBe(1);
    expect(JOKE_ITEMS as readonly string[]).toContain(g.run.inventory[0]);
    expect(s.egg?.phase).toBe('gone');
    expect(new Store(g.ctx, 'gamestonk').egg).toBeNull();
  });
  it('leaving without the item keeps the offer open, without the speech', () => {
    const { g } = inStore('gamestonk', 3);
    run(g, CLERK_LINE.length * 3 + 120);
    expect(new Store(g.ctx, 'gamestonk').egg?.phase).toBe('offer');
  });
  it('guards hold still and say their lines on the first visit only', () => {
    const { g } = inStore('kgb');
    g.run.visited.delete('kgb');
    const s = new Store(g.ctx, 'kgb');
    g.store = s;
    const pos = s.guards.map((q) => q.x);
    const said = new Set<string>();
    for (let i = 0; i < 130; i++) { run(g, 1); for (const b of s.bubbles) said.add(b.text); }
    expect([...said]).toEqual(STORE_LINES.kgb!.map((l) => l.text));
    expect(s.guards.map((q) => q.x)).toEqual(pos);
    expect(new Store(g.ctx, 'kgb').holdT).toBe(0);
  });
});
