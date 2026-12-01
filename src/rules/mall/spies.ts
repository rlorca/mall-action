// Men in black. They come out of shop doors, give chase, take cover now and
// then, wait in shaft openings and telegraph every shot.
import {
  AIM_FRAMES, CAR_HALF, DODGE_CHANCE, DROP_CHANCE, FIRST_SHOT_DELAY, LAST_WORDS_CHANCE, MIN_SHOT_INTERVAL,
  POINTS, SHOT_Y_DUCK, SHOT_Y_STAND, SPY_BULLET_LIFE, SPY_BULLET_SPEED, SPY_DIE_FRAMES, SPY_DUCK_FRAMES,
  SPY_DUCK_H, SPY_EMERGE_FRAMES, SPY_FIRST_SPAWN, SPY_FROM_CAR_CHANCE, SPY_H, SPY_SIGHT, SPY_SPAWN_MAX, SPY_SPAWN_MIN,
  SPY_AIM_RANGE,
  SPY_STOP, WALK_SPEED, MOP_PATCH_HALF, floorY,
} from '../../core/constants';
import { chance, int, pick, random, range } from '../../core/rng';
import { SPY_ELEVATOR_LINES, SPY_LAST_WORDS } from '../../data/copy';
import { JANITOR_BEAT, LEVEL_MAX_X, LEVEL_MIN_X, SHAFTS, STOREFRONTS } from '../../data/mall';
import { shotInterval, spawnInterval, spyCap, spySpeed } from '../difficulty';
import { bubble, emit, fx, popup, shake } from '../messages';
import { spyDrop } from '../powerups';
import { addScore } from '../score';
import type { Game, KillCause, Spy } from '../types';
import type { CarStop } from './elevators';
import { carOf, floorAt, openingState, segmentAt, serves, shaftAt, shaftDef, walkable } from './world';

export const spyHeight = (s: Spy): number => (s.state === 'duck' ? SPY_DUCK_H : SPY_H);

export const liveSpies = (g: Game): Spy[] => g.mall.spies.filter((s) => s.state !== 'die');

/** Spies cannot see someone hidden, dying, arriving or posing. */
export function agentVisible(g: Game): boolean {
  const mode = g.mall.agent.mode;
  return mode === 'normal' || mode === 'escalator' || mode === 'frozen';
}

export function spawnSpy(g: Game, x: number, floor: number, from: 'door' | 'car'): Spy {
  const spy: Spy = {
    id: g.mall.nextId++, x, y: floorY(floor), floor, facing: g.mall.agent.x < x ? -1 : 1,
    state: 'emerge', timer: 0, age: 0, shotIn: FIRST_SHOT_DELAY + int(g.rng, 0, 40), aimHigh: true,
    volleySeen: 0, goal: null, goalWait: 20, waitingAt: null, inCar: null, farFrames: 0, from, cause: null,
  };
  g.mall.spies.push(spy);
  return spy;
}

/** Open storefronts a spy could step out of right now. */
export function spawnDoors(g: Game): Array<{ x: number; floor: number }> {
  const a = g.mall.agent;
  const here = floorAt(a.y);
  return STOREFRONTS.filter((s) => {
    if (s.role === 'closed' || g.stores[s.id].cleared) return false;
    const d = Math.abs(s.x - a.x);
    return Math.abs(s.floor - here) <= 1 && d >= SPY_SPAWN_MIN && d <= SPY_SPAWN_MAX;
  });
}

export function stepSpawner(g: Game): void {
  const m = g.mall;
  if (!agentVisible(g) && m.agent.mode !== 'booth') return;
  if (m.spawnIn > 0) {
    m.spawnIn--;
    return;
  }
  if (liveSpies(g).length >= spyCap(g.blackFriday)) {
    m.spawnIn = 30;
    return;
  }
  const doors = spawnDoors(g);
  if (!doors.length) {
    m.spawnIn = 30;
    return;
  }
  const door = pick(g.rng, doors);
  spawnSpy(g, door.x, door.floor, 'door');
  emit(g, 'door');
  m.spawnIn = spawnInterval(g.loop, g.alarm, g.blackFriday);
}

/** A car stopping near the agent sometimes lets a spy out. */
export function spyFromCar(g: Game, stop: CarStop): void {
  const m = g.mall;
  const a = m.agent;
  const x = shaftDef(stop.car.id).x;
  // Not before the level's first spy is due.
  if (stop.ridden || g.levelFrames < SPY_FIRST_SPAWN) return;
  if (!agentVisible(g) || a.inCar === stop.car.id || a.onRoof === stop.car.id) return;
  if (stop.floor < 1 || stop.floor > 4 || stop.floor !== floorAt(a.y)) return;
  const d = Math.abs(x - a.x);
  if (d < 2.5 || d > SPY_SPAWN_MAX || liveSpies(g).length >= spyCap(g.blackFriday)) return;
  if (!chance(g.rng, SPY_FROM_CAR_CHANCE)) return;
  const spy = spawnSpy(g, x, stop.floor, 'car');
  spy.inCar = stop.car.id;
  bubble(g, { kind: 'spy', id: spy.id }, pick(g.rng, SPY_ELEVATOR_LINES), 90, SPY_EMERGE_FRAMES / 2);
}

export function killSpy(g: Game, spy: Spy, cause: KillCause): void {
  if (spy.state === 'die') return;
  spy.state = 'die';
  spy.timer = 0;
  spy.cause = cause;
  const stylish = cause === 'crush' || cause === 'lamp' || cause === 'disco' || cause === 'slide';
  const points = stylish ? POINTS.stylishKill : POINTS.spy;
  addScore(g, points);
  popup(g, spy.x, spy.y + 1.6, 0, String(points), 'mall');
  fx(g, 'puff', spy.x, spy.y + 0.9, 0.1, 'mall');
  g.events.push({ type: 'spyKilled', cause });
  emit(g, cause === 'crush' ? 'crush' : 'hurt');
  if (cause === 'crush') shake(g, 6);
  // Their last words hang where they fell.
  g.bubbles = g.bubbles.filter((b) => !(b.anchor.kind === 'spy' && b.anchor.id === spy.id));
  if (chance(g.rng, LAST_WORDS_CHANCE)) {
    bubble(g, { kind: 'point', x: spy.x, y: spy.y + 1.8, z: 0 }, pick(g.rng, SPY_LAST_WORDS), 90);
  }
  if (chance(g.rng, DROP_CHANCE)) {
    g.mall.items.push({
      id: g.mall.nextId++, type: spyDrop(g.rng), x: spy.x, y: floorY(spy.floor), floor: spy.floor, life: 600,
    });
  }
}

/** One chance per volley to duck a bullet that is on its way. */
export function considerDuck(g: Game, spy: Spy): void {
  if (spy.state !== 'idle' && spy.state !== 'walk' && spy.state !== 'aim' && spy.state !== 'recover') return;
  for (const b of g.mall.bullets) {
    if (b.owner !== 'player' || b.floor !== spy.floor || b.volley === spy.volleySeen) continue;
    const ahead = (spy.x - b.x) * Math.sign(b.vx);
    if (ahead < 0.4 || ahead > 3.5) continue;
    spy.volleySeen = b.volley;
    if (chance(g.rng, DODGE_CHANCE) && b.y > spy.y + SPY_DUCK_H) {
      spy.state = 'duck';
      spy.timer = 0;
      spy.shotIn = Math.max(spy.shotIn, AIM_FRAMES + 12);
      return;
    }
  }
}

function fire(g: Game, spy: Spy): void {
  const m = g.mall;
  const y = spy.y + (spy.aimHigh ? SHOT_Y_STAND : SHOT_Y_DUCK);
  m.bullets.push({
    id: m.nextId++, owner: 'spy', x: spy.x + spy.facing * 0.15, y, vx: spy.facing * SPY_BULLET_SPEED, vy: 0,
    floor: spy.floor, life: SPY_BULLET_LIFE, volley: 0,
  });
  emit(g, 'enemyShot');
  fx(g, 'muzzle', spy.x + spy.facing * 0.6, y, 0.1, 'mall');
}

/** Step towards dir if the way ahead is floor. */
function tryWalk(g: Game, spy: Spy, dir: 1 | -1, speed: number): boolean {
  const m = g.mall;
  const next = spy.x + dir * speed;
  if (spy.inCar) {
    const car = carOf(m, spy.inCar);
    const def = shaftDef(spy.inCar);
    if (car.moving && Math.abs(next - def.x) > CAR_HALF - 0.3) return false;
  }
  if (!walkable(m, next, spy.floor) || !walkable(m, next + dir * 0.28, spy.floor)) {
    // Standing in the opening itself, a spy may always step back out.
    const inside = shaftAt(spy.x, spy.floor);
    if (!(inside && walkable(m, next, spy.floor))) return false;
  }
  spy.x = next;
  spy.facing = dir;
  return true;
}

function chooseGoal(g: Game, spy: Spy): void {
  spy.waitingAt = null;
  if (chance(g.rng, 0.3)) {
    // Loiter in a shaft opening whose car is overhead.
    const spots = SHAFTS.filter((s) => serves(s, spy.floor) && Math.abs(s.x - spy.x) < 10
      && openingState(carOf(g.mall, s.id), spy.floor) === 'grate');
    if (spots.length) {
      const s = pick(g.rng, spots);
      spy.goal = s.x + range(g.rng, -0.35, 0.35);
      spy.waitingAt = s.id;
      return;
    }
  }
  const seg = segmentAt(spy.x, spy.floor);
  const lo = Math.max(LEVEL_MIN_X, seg.lo + 0.4, spy.x - 6);
  const hi = Math.min(LEVEL_MAX_X, seg.hi - 0.4, spy.x + 6);
  spy.goal = lo < hi ? range(g.rng, lo, hi) : spy.x;
}

function wander(g: Game, spy: Spy, speed: number): void {
  if (spy.goal === null) {
    spy.state = 'idle';
    if (spy.goalWait > 0) spy.goalWait--;
    else chooseGoal(g, spy);
    return;
  }
  const d = spy.goal - spy.x;
  if (Math.abs(d) <= speed) {
    spy.goal = null;
    spy.goalWait = spy.waitingAt ? int(g.rng, 150, 260) : int(g.rng, 40, 150);
    spy.state = 'idle';
    return;
  }
  if (tryWalk(g, spy, d > 0 ? 1 : -1, speed * 0.8)) {
    spy.state = 'walk';
  } else {
    spy.goal = null;
    spy.waitingAt = null;
    spy.goalWait = 30;
    spy.state = 'idle';
  }
}

function trackCar(g: Game, spy: Spy): void {
  const m = g.mall;
  if (spy.inCar) {
    const car = carOf(m, spy.inCar);
    const def = shaftDef(spy.inCar);
    spy.y = car.y;
    spy.floor = floorAt(car.y);
    if (!car.moving && Math.abs(spy.x - def.x) >= CAR_HALF) spy.inCar = null;
  } else {
    spy.y = floorY(spy.floor);
    const s = shaftAt(spy.x, spy.floor);
    if (s && openingState(carOf(m, s.id), spy.floor) === 'level') spy.inCar = s.id;
  }
}

export function stepSpy(g: Game, spy: Spy): void {
  spy.age++;
  spy.timer++;
  if (spy.state === 'die') return;
  trackCar(g, spy);
  const a = g.mall.agent;
  const dx = a.x - spy.x;
  const speed = spySpeed(g.loop, g.alarm);

  if (spy.state === 'emerge') {
    spy.shotIn = Math.max(AIM_FRAMES + 12, spy.shotIn - 1);
    // Leaving a car means walking out into the corridor.
    if (spy.timer >= SPY_EMERGE_FRAMES) {
      spy.state = 'idle';
      spy.timer = 0;
      if (spy.from === 'car') spy.goal = spy.x + (dx > 0 ? 2 : -2);
    }
    return;
  }

  // A wet floor takes spies for a ride too.
  const patch = g.mall.patch;
  const onPatch = patch !== null && spy.floor === JANITOR_BEAT.floor && !spy.inCar
    && Math.abs(spy.x - patch.x) < MOP_PATCH_HALF;
  if (spy.state === 'slide') {
    if (!onPatch || !tryWalk(g, spy, spy.facing, WALK_SPEED)) {
      spy.state = 'idle';
      spy.timer = 0;
    }
    return;
  }
  if (onPatch && spy.state === 'walk') {
    spy.state = 'slide';
    spy.timer = 0;
    return;
  }

  if (spy.state === 'duck') {
    if (spy.timer >= SPY_DUCK_FRAMES) {
      spy.state = 'idle';
      spy.timer = 0;
    }
    return;
  }

  // Jumping does not hide anyone: the whole corridor height counts as this floor.
  const rise = a.y - spy.y;
  const sees = agentVisible(g) && rise > -0.7 && rise < 1.7 && Math.abs(dx) <= SPY_SIGHT;

  if (spy.state === 'aim') {
    if (!sees || Math.sign(dx) !== spy.facing && Math.abs(dx) > 0.4) {
      spy.state = 'idle';
      spy.shotIn = AIM_FRAMES + 12;
      return;
    }
    if (--spy.shotIn <= 0) {
      fire(g, spy);
      spy.state = 'recover';
      spy.timer = 0;
      spy.shotIn = Math.max(MIN_SHOT_INTERVAL, shotInterval(g.loop) + Math.round((random(g.rng) - 0.5) * 16));
    }
    return;
  }

  if (spy.state === 'recover') {
    spy.shotIn--;
    if (spy.timer >= 14) {
      spy.state = 'idle';
      spy.timer = 0;
    }
    return;
  }

  if (sees) {
    spy.goal = null;
    spy.waitingAt = null;
    spy.facing = dx >= 0 ? 1 : -1;
    if (spy.shotIn > AIM_FRAMES) {
      spy.shotIn--;
    } else if (Math.abs(dx) <= SPY_AIM_RANGE) {
      spy.state = 'aim';
      spy.timer = 0;
      spy.shotIn = AIM_FRAMES;
      spy.aimHigh = chance(g.rng, 0.5);
      return;
    }
    if (Math.abs(dx) > SPY_STOP && tryWalk(g, spy, spy.facing, speed)) spy.state = 'walk';
    else spy.state = 'idle';
    return;
  }

  spy.shotIn = Math.max(AIM_FRAMES + 12, spy.shotIn - 1);
  wander(g, spy, speed);
}

export function stepSpies(g: Game): void {
  const a = g.mall.agent;
  for (const spy of g.mall.spies) {
    considerDuck(g, spy);
    stepSpy(g, spy);
    const far = Math.abs(spy.floor - floorAt(a.y)) >= 2 || Math.abs(spy.x - a.x) > 18;
    spy.farFrames = far ? spy.farFrames + 1 : 0;
  }
  g.mall.spies = g.mall.spies.filter(
    (s) => !(s.state === 'die' && s.timer >= SPY_DIE_FRAMES) && s.farFrames < 180,
  );
}
