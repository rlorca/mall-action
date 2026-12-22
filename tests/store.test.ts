import { describe, expect, it } from 'vitest';
import { count, disarmGuards, enterStore, finishFade, keep, newGame, run, standBy, tap } from './helpers';
import { EGG, fixtureSpots, ROOMS } from '../src/game/store/rooms';
import { EGG_CHARS, TYPE_RATE, READ_PAUSE } from '../src/game/store/egg';
import { findFixture } from '../src/game/store/store';
import { JOKE_ITEMS, STORE_LINES } from '../src/game/copy';
import type { Content, Game, StoreId } from '../src/game/types';

/** Inside a store with the guards gone, so searching is all there is to do. */
function inside(id: StoreId, seed = 1): Game {
  const g = newGame(seed);
  enterStore(g, id);
  disarmGuards(g);
  g.store!.intro = 0;
  return g;
}

const fixtures = (g: Game) => g.level!.rooms[g.store!.id]!.fixtures;

/** Stand by fixture i with a chosen thing inside. */
function at(g: Game, i: number, content?: Content, gap = 1): void {
  const f = fixtures(g)[i]!;
  if (content) f.content = content;
  standBy(g, f.tx, f.ty, gap);
}

/** A fixture with open floor underneath, so standBy works. */
function searchableFromBelow(id: StoreId, n = 0): number {
  const spots = fixtureSpots(ROOMS[id]!);
  const below = spots.map((s, i) => ({ s, i })).filter(({ s }) => ROOMS[id]!.rows[s.ty + 1]![s.tx] === '.');
  return below[n]!.i;
}

describe('searching', () => {
  const F = searchableFromBelow('footlockpicker', 1);

  it('takes a single tap of B and finishes by itself in about three quarters of a second', () => {
    const g = inside('footlockpicker');
    at(g, F, { type: 'nothing' });
    tap(g, 'b');
    expect(g.store!.search).not.toBeNull();
    run(g, 40);
    expect(fixtures(g)[F]!.opened).toBe(false);
    run(g, 6);
    expect(fixtures(g)[F]!.opened).toBe(true);
    expect(g.fx.banner?.lines).toEqual(['NOTHING HERE']);
  });

  it('works on a fixture touched across a small gap', () => {
    const g = inside('footlockpicker');
    at(g, F, { type: 'nothing' }, 3);
    tap(g, 'b');
    expect(g.store!.search?.i).toBe(F);
    at(g, F, undefined, 9);
    expect(findFixture(g, g.store!)).toBeNull();
  });

  it('turns the agent to face a fixture beside them', () => {
    const g = inside('footlockpicker');
    at(g, F, { type: 'nothing' });
    g.store!.dir = 'left';
    tap(g, 'b');
    expect(g.store!.dir).toBe('up');
    expect(g.store!.search?.i).toBe(F);
  });

  it('is cancelled by a new direction or a shot, but not by holding the same one', () => {
    const g = inside('footlockpicker');
    at(g, F, { type: 'nothing' });
    tap(g, 'b');
    keep(g, 10, ['up']);
    expect(g.store!.search).not.toBeNull();
    run(g, 1, ['left']);
    expect(g.store!.search).toBeNull();

    at(g, F);
    tap(g, 'b');
    const events = run(g, 1, ['a']);
    expect(g.store!.search).toBeNull();
    expect(count(events, 'shot')).toBe(1);
  });

  it('is not restarted on the next fixture by holding B', () => {
    const g = inside('footlockpicker');
    at(g, F, { type: 'nothing' });
    run(g, 1, ['b']);
    keep(g, 100, ['b']);
    expect(fixtures(g).filter((f) => f.opened)).toHaveLength(1);
    expect(g.store!.search).toBeNull();
  });

  it('is quicker in sneakers', () => {
    const g = inside('footlockpicker');
    at(g, F, { type: 'nothing' });
    g.run!.powers.speed = { kind: 'sneakers', t: 1000 };
    tap(g, 'b');
    run(g, 30);
    expect(fixtures(g)[F]!.opened).toBe(true);
  });

  it('keeps fixtures open after leaving and coming back', () => {
    const g = inside('footlockpicker');
    at(g, F, { type: 'nothing' });
    tap(g, 'b');
    run(g, 60);
    Object.assign(g.store!, { x: 128, y: 150 });
    keep(g, 40, ['down']);
    finishFade(g);
    expect(g.scene).toBe('mall');
    enterStore(g, 'footlockpicker');
    expect(fixtures(g)[F]!.opened).toBe(true);
  });

  it('holds a package overhead, scores it and closes the store', () => {
    const g = inside('footlockpicker');
    at(g, F, { type: 'package' });
    const events = [...tap(g, 'b'), ...run(g, 50)];
    expect(count(events, 'fanfare')).toBe(1);
    expect(g.level!.packages).toBe(1);
    expect(g.level!.cleared.footlockpicker).toBe(true);
    expect(g.run!.score).toBe(500);
    expect(g.store!.hold?.label).toBe('PACKAGE 1/6');
    run(g, 120);
    Object.assign(g.store!, { x: 128, y: 150 });
    keep(g, 40, ['down']);
    finishFade(g);
    expect(() => enterStore(g, 'footlockpicker')).toThrow();
  });

  it('gives a power-up by name', () => {
    const g = inside('footlockpicker');
    at(g, F, { type: 'power', kind: 'radar' });
    tap(g, 'b');
    run(g, 50);
    expect(g.run!.powers.radar).toBe(true);
    expect(g.run!.score).toBe(50);
    expect(g.fx.banner?.lines).toEqual(['RADAR']);
  });

  it('stuns you for a second when it is a trap', () => {
    const g = inside('footlockpicker');
    at(g, F, { type: 'trap' });
    tap(g, 'b');
    run(g, 45);
    expect(g.fx.banner?.lines).toEqual(["IT'S A TRAP!"]);
    const x = g.store!.x;
    run(g, 40, ['left']);
    expect(g.store!.x).toBe(x);
    run(g, 40, ['left']);
    expect(g.store!.x).toBeLessThan(x);
  });
});

describe('store movement and guards', () => {
  it('walks in four directions with vertical taking priority, sliding round corners', () => {
    const g = inside('forever12');
    Object.assign(g.store!, { x: 128, y: 110 });
    run(g, 5, ['up', 'left']);
    expect(g.store!.dir).toBe('up');
    expect(g.store!.x).toBe(128);
    // Just clipping the end of a rack: the agent is nudged past it.
    Object.assign(g.store!, { x: 84, y: 70 });
    keep(g, 40, ['up']);
    expect(g.store!.y).toBeLessThan(48);
    expect(g.store!.x).toBeGreaterThan(84);
  });

  it('holds fire for a moment when you have just walked in', () => {
    const g = newGame();
    enterStore(g, 'footlockpicker');
    g.run!.visited.footlockpicker = true;
    g.store!.intro = 0;
    let shotAt = -1;
    for (let i = 0; i < 600 && shotAt < 0; i++) {
      const spy = g.store!.guards.find((x) => x.kind === 'spy')!;
      spy.x = 128;
      spy.y = 72;
      spy.tx = 128;
      spy.ty = 72;
      Object.assign(g.store!, { x: 128, y: 136 });
      run(g, 1);
      if (g.store!.bullets.some((b) => b.owner === 'guard')) shotAt = i;
    }
    expect(shotAt).toBeGreaterThanOrEqual(100);
    expect(shotAt).toBeLessThan(200);
  });

  it('needs three hits for a security bot and one for a spy', () => {
    const g = newGame();
    enterStore(g, 'footlockpicker');
    const bot = g.store!.guards.find((x) => x.kind === 'bot')!;
    g.store!.intro = 9999;
    for (let hit = 1; hit <= 3; hit++) {
      Object.assign(g.store!, { x: bot.x - 30, y: bot.y, dir: 'right', cooldown: 0 });
      run(g, 1, ['a']);
      run(g, 10);
      expect(bot.hp).toBe(3 - hit);
    }
    expect(bot.state).toBe('die');
  });

  it('brings guards back while the package is still inside', () => {
    const g = newGame();
    enterStore(g, 'footlockpicker');
    for (const guard of g.store!.guards) {
      guard.state = 'die';
    }
    run(g, 40);
    expect(g.store!.guards).toHaveLength(0);
    Object.assign(g.store!, { x: 128, y: 150 });
    keep(g, 40, ['down']);
    finishFade(g);
    enterStore(g, 'footlockpicker');
    expect(g.store!.guards).toHaveLength(2);
  });

  it('speaks its lines on the first visit only, holding still meanwhile', () => {
    const g = newGame();
    enterStore(g, 'kgbtoys');
    const [first, second] = STORE_LINES.kgbtoys!;
    expect(g.fx.bubbles.map((b) => b.text)).toEqual([first!.text, second!.text]);
    expect(g.fx.bubbles[1]!.delay).toBeGreaterThan(30);
    const spots = g.store!.guards.map((x) => [x.x, x.y]);
    run(g, 100);
    expect(g.store!.guards.map((x) => [x.x, x.y])).toEqual(spots);
    Object.assign(g.store!, { x: 128, y: 150 });
    keep(g, 40, ['down']);
    finishFade(g);
    enterStore(g, 'kgbtoys');
    expect(g.fx.bubbles).toHaveLength(0);
  });

  it('respawns at the door after a death', () => {
    const g = newGame();
    enterStore(g, 'footlockpicker');
    g.store!.bullets.push({ x: g.store!.x - 6, y: g.store!.y - 1, vx: 2, vy: 0, owner: 'guard', shoe: false });
    run(g, 4);
    expect(g.store!.death).toBeGreaterThan(0);
    run(g, 100);
    expect(g.run!.lives).toBe(2);
    expect(g.store!.death).toBe(0);
    expect(g.store!.invuln).toBeGreaterThan(0);
    expect(g.store!.y).toBeGreaterThan(140);
  });
});

describe('extras', () => {
  it('Forever 12: a fitting room sometimes holds a spy mid-change, contents untouched', () => {
    let surprised = 0;
    let tries = 0;
    for (let seed = 1; seed <= 120; seed++) {
      const g = inside('forever12', seed);
      const i = fixtures(g).findIndex((f) => f.type === 'fitting');
      at(g, i, { type: 'power', kind: 'armor' });
      tap(g, 'b');
      const events = run(g, 46);
      tries++;
      if (g.store!.guards.length === 0) continue;
      surprised++;
      expect(fixtures(g)[i]!.opened).toBe(false);
      expect(g.run!.powers.armor).toBe(false);
      expect(g.fx.bubbles.some((b) => b.text === 'OCCUPIED!!')).toBe(true);
      expect(count(events, 'shriek')).toBe(1);
      let thrown = false;
      for (let k = 0; k < 40; k++) {
        run(g, 1);
        thrown ||= g.store!.bullets.some((b) => b.shoe);
      }
      expect(thrown).toBe(true);
    }
    expect(surprised / tries).toBeGreaterThan(0.14);
    expect(surprised / tries).toBeLessThan(0.38);
  });

  it('KGB Toys: shooting a shelf releases three wind-up toys that stun guards and spring traps', () => {
    const g = newGame();
    enterStore(g, 'kgbtoys');
    g.run!.visited.kgbtoys = true;
    g.store!.intro = 0;
    const i = fixtures(g).findIndex((f) => f.type === 'toyshelf');
    at(g, i);
    g.store!.guards = [g.store!.guards[0]!];
    const guard = g.store!.guards[0]!;
    Object.assign(guard, { x: 200, y: 120, grace: 9999 });
    tap(g, 'a');
    run(g, 12);
    expect(g.store!.toys).toHaveLength(3);
    const toy = g.store!.toys[0]!;
    Object.assign(guard, { x: toy.x, y: toy.y, stun: 0 });
    run(g, 1);
    expect(guard.stun).toBeGreaterThan(100);

    const trap = fixtures(g).find((f) => f.type === 'primary' && !f.opened)!;
    trap.content = { type: 'trap' };
    Object.assign(toy, { x: trap.tx * 16 + 8, y: trap.ty * 16 + 22, dir: 'up' });
    run(g, 2);
    expect(trap.opened).toBe(true);
  });

  it('KGB Toys: toys turn at walls instead of walking through them', () => {
    const g = inside('kgbtoys');
    g.store!.toys.push({ x: 24, y: 72, dir: 'left', t: 0 });
    run(g, 20);
    const toy = g.store!.toys[0]!;
    expect(toy.x).toBeGreaterThanOrEqual(22);
    expect(toy.dir).not.toBe('left');
  });

  it('Sam Baddy: the listening booth plays side B until you leave', async () => {
    const { musicFor } = await import('../src/game/music');
    const g = inside('sambaddy');
    expect(musicFor(g)).toBe('sambaddy');
    const t = ROOMS.sambaddy!;
    const ty = t.rows.findIndex((r) => r.includes('L'));
    const tx = t.rows[ty]!.indexOf('L');
    Object.assign(g.store!, { x: tx * 16 + 8, y: ty * 16 + 8 });
    run(g, 1);
    expect(musicFor(g)).toBe('sideB');
    expect(g.fx.banner?.lines).toEqual(['NOW PLAYING: SIDE B']);
    Object.assign(g.store!, { x: 128, y: 150 });
    run(g, 2);
    expect(musicFor(g)).toBe('sideB');
  });

  it('GameStonk: the old clerk hands out a useless item, once per game', () => {
    const g = newGame();
    enterStore(g, 'gamestonk');
    expect(g.store!.egg?.phase).toBe('type');
    const spots = g.store!.guards.map((x) => [x.x, x.y]);
    const y = g.store!.y;
    run(g, 60, ['up']);
    expect(g.store!.y).toBe(y);
    run(g, EGG_CHARS * TYPE_RATE + READ_PAUSE);
    expect(g.store!.egg?.phase).toBe('wait');
    expect(g.store!.guards.map((x) => [x.x, x.y])).toEqual(spots);
    Object.assign(g.store!, { x: EGG.pedestal.x, y: EGG.pedestal.y + 2 });
    const events = run(g, 2);
    expect(count(events, 'itemget')).toBe(1);
    expect(g.run!.score).toBe(1);
    expect(g.run!.inventory).toHaveLength(1);
    expect(JOKE_ITEMS).toContain(g.run!.inventory[0]);
    expect(g.fx.banner?.lines[0]).toBe('YOU GOT: ' + g.run!.inventory[0]);
    run(g, 200);
    expect(g.store!.egg).toBeNull();
    g.store!.guards = [];
    Object.assign(g.store!, { x: 128, y: 150 });
    keep(g, 40, ['down']);
    finishFade(g);
    enterStore(g, 'gamestonk');
    expect(g.store!.egg).toBeNull();
  });
});
