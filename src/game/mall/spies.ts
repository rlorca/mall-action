/** Black suit, fedora, sunglasses: how they appear, think, shoot and die. */
import { chance, int, pick } from '../../core/rng';
import { addBubble } from '../fx';
import { award, sfx } from '../common';
import { LAST_WORDS } from '../copy';
import { difficulty } from '../difficulty';
import { FOOD, GEAR } from '../powerups';
import { POINTS } from '../scoring';
import { doorX, FLOOR_Y, MALL_W, SHAFT_IDS, STORES, VIEW_W } from './layout';
import { classify, serves, shaftAt, shaftCenter } from './elevator';
import { inWetPatch, storeOpen } from './player';
import type { Game, Level, Spy } from '../types';

export const EMERGE_FRAMES = 24;
export const AIM_FRAMES = 30;
/** A spy cannot start aiming before this age, so the first shot takes ~2 s. */
export const FIRST_AIM_AGE = 95;
export const DIE_FRAMES = 24;
export const DUCK_FRAMES = 30;
export const DODGE_CHANCE = 0.1;
export const SIGHT = 160;
export const STAND_OFF = 40;
export const LAST_WORDS_CHANCE = 0.35;
export const DROP_CHANCE = 0.05;
export const SPY_BULLET_SPEED = 2;

export type KillCause = 'shot' | 'kick' | 'star' | 'crush' | 'lamp' | 'disco' | 'slide';

export function makeSpy(L: Level, x: number, floor: number): Spy {
  return {
    id: L.nextId++, x, floor, dir: 1, state: 'emerge', t: 0, age: 0, cool: 0, aimHigh: true,
    volleySeen: 0, goal: null, goalT: 0, slide: 0,
  };
}

export function playerVisible(L: Level): boolean {
  return !L.arrival && L.player.state !== 'booth' && L.player.state !== 'dying';
}

export function killSpy(game: Game, L: Level, spy: Spy, cause: KillCause): void {
  if (spy.state === 'die') return;
  spy.state = 'die';
  spy.t = 0;
  spy.slide = 0;
  const hazard = cause === 'crush' || cause === 'lamp' || cause === 'disco' || cause === 'slide';
  const y = FLOOR_Y[spy.floor]!;
  award(game, hazard ? POINTS.spyHazard : POINTS.spyShot, spy.x, y - 24);
  sfx(game, 'hurt');
  if (chance(game.rng, LAST_WORDS_CHANCE)) {
    addBubble(game.fx, pick(game.rng, LAST_WORDS), spy.x, y - 30, null, 90);
  }
  if (chance(game.rng, DROP_CHANCE)) {
    const kind = chance(game.rng, 0.5) ? pick(game.rng, FOOD) : pick(game.rng, GEAR);
    L.drops.push({ x: spy.x, y: y - 14, vy: -1.5, floor: spy.floor, kind, t: 0 });
  }
}

export function stepSpawner(game: Game, L: Level): void {
  if (!playerVisible(L) || --L.spawnT > 0) return;
  const run = game.run!;
  const d = difficulty(run.loop, L.alarm, run.blackFriday);
  const p = L.player;
  const living = L.spies.filter((s) => s.state !== 'die').length;
  const doors = STORES.filter((s) => {
    const dist = Math.abs(doorX(s) - p.x);
    return storeOpen(L, s) && Math.abs(s.floor - p.floor) <= 1 && dist >= 64 && dist <= 200;
  });
  if (living >= d.spyCap || doors.length === 0) {
    L.spawnT = 30;
    return;
  }
  const door = pick(game.rng, doors);
  const spy = makeSpy(L, doorX(door), door.floor);
  spy.dir = p.x < spy.x ? -1 : 1;
  L.spies.push(spy);
  L.spawnT = d.spawnInterval + int(game.rng, 60);
}

/**
 * Spies never walk into pits, moving cars or off the edge of the world. A grate
 * holds them; a waiting car can be stepped out of (from `from`), never into.
 */
export function spyCanStand(L: Level, floor: number, x: number, from = x): boolean {
  if (x < 8 || x > MALL_W - 8) return false;
  const shaft = shaftAt(floor, x);
  if (!shaft) return true;
  const kind = classify(L.cars[shaft], floor);
  return kind === 'grate' || (kind === 'car' && shaftAt(floor, from) === shaft);
}

function walk(L: Level, spy: Spy, speed: number): boolean {
  const nx = spy.x + spy.dir * speed;
  if (!spyCanStand(L, spy.floor, nx, spy.x)) return false;
  spy.x = nx;
  if (inWetPatch(L, spy.floor, spy.x)) spy.slide = spy.dir;
  return true;
}

function fire(game: Game, L: Level, spy: Spy): void {
  const y = FLOOR_Y[spy.floor]! - (spy.aimHigh ? 14 : 6);
  L.bullets.push({ x: spy.x + spy.dir * 8, y, vx: spy.dir * SPY_BULLET_SPEED, vy: 0, owner: 'spy', volley: 0 });
  sfx(game, 'enemyShot');
}

function wander(game: Game, L: Level, spy: Spy, speed: number): void {
  if (spy.goal !== null) {
    const shaft = SHAFT_IDS.find((id) => serves(id, spy.floor) && shaftCenter(id) === spy.goal);
    if (!shaft || classify(L.cars[shaft], spy.floor) !== 'grate') {
      spy.goal = null;
    } else if (Math.abs(spy.x - spy.goal) > 1) {
      spy.dir = spy.goal > spy.x ? 1 : -1;
      spy.state = 'walk';
      if (!walk(L, spy, speed)) spy.goal = null;
    } else {
      // Loiter on the grate, waiting for a lift that may never be gentle.
      spy.state = 'idle';
      if (++spy.goalT > 300) spy.goal = null;
    }
    return;
  }
  spy.state = 'walk';
  if (chance(game.rng, 1 / 200)) spy.dir = spy.dir === 1 ? -1 : 1;
  if (!walk(L, spy, speed * 0.75)) spy.dir = spy.dir === 1 ? -1 : 1;
  if (chance(game.rng, 1 / 180)) {
    const grates = SHAFT_IDS.filter((id) => serves(id, spy.floor) && classify(L.cars[id], spy.floor) === 'grate'
      && Math.abs(shaftCenter(id) - spy.x) < 200);
    if (grates.length) {
      spy.goal = shaftCenter(pick(game.rng, grates));
      spy.goalT = 0;
    }
  }
}

export function stepSpies(game: Game, L: Level): void {
  const run = game.run!;
  const d = difficulty(run.loop, L.alarm, run.blackFriday);
  const p = L.player;
  const visible = playerVisible(L);
  for (const spy of L.spies) {
    if (spy.state === 'die') {
      spy.t++;
      continue;
    }
    const under = shaftAt(spy.floor, spy.x);
    if (under && classify(L.cars[under], spy.floor) === 'pit') {
      // The car left from under him.
      spy.state = 'die';
      spy.t = 0;
      continue;
    }
    spy.age++;
    if (spy.cool > 0) spy.cool--;
    if (spy.state === 'emerge') {
      if (++spy.t >= EMERGE_FRAMES) spy.state = 'walk';
      continue;
    }
    if (spy.slide !== 0) {
      const nx = spy.x + spy.slide;
      if (spyCanStand(L, spy.floor, nx, spy.x)) spy.x = nx;
      else spy.slide = 0;
      spy.state = 'walk';
      if (!inWetPatch(L, spy.floor, spy.x)) spy.slide = 0;
      continue;
    }
    if (spy.state === 'duck') {
      if (++spy.t >= DUCK_FRAMES) spy.state = 'walk';
      continue;
    }
    const dx = p.x - spy.x;
    const sees = visible && p.floor === spy.floor && Math.abs(p.y - FLOOR_Y[spy.floor]!) < 30 && Math.abs(dx) < SIGHT;
    if (spy.state === 'aim') {
      if (!visible) spy.state = 'walk';
      else if (++spy.t >= AIM_FRAMES) {
        fire(game, L, spy);
        spy.state = 'idle';
        spy.cool = d.shootInterval - AIM_FRAMES + int(game.rng, 12);
      }
      continue;
    }
    if (!sees) {
      wander(game, L, spy, d.spySpeed);
      continue;
    }
    spy.goal = null;
    spy.dir = dx < 0 ? -1 : 1;
    const onScreen = spy.x > L.cam.x - 4 && spy.x < L.cam.x + VIEW_W + 4;
    if (spy.age >= FIRST_AIM_AGE && spy.cool <= 0 && onScreen) {
      spy.state = 'aim';
      spy.t = 0;
      spy.aimHigh = chance(game.rng, 0.5);
    } else if (Math.abs(dx) > STAND_OFF) {
      spy.state = walk(L, spy, d.spySpeed) ? 'walk' : 'idle';
    } else {
      spy.state = 'idle';
    }
  }
  L.spies = L.spies.filter((s) => !(s.state === 'die' && s.t >= DIE_FRAMES));
}
