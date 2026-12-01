// Store guards: spies who hunt tile by tile and security bots on patrol.
import {
  AIM_FRAMES, BOT_HITS, BOT_SPEED, DROP_CHANCE, GUARD_SPEED, LAST_WORDS_CHANCE, MIN_SHOT_INTERVAL, POINTS,
  SPY_BULLET_SPEED,
} from '../../core/constants';
import { chance, pick, random, shuffle } from '../../core/rng';
import { SPY_LAST_WORDS } from '../../data/copy';
import type { Cell } from '../../data/stores';
import { shotInterval, speedMul } from '../difficulty';
import { hurtAgent, invincible } from '../damage';
import { bubble, emit, fx, popup } from '../messages';
import { spyDrop } from '../powerups';
import { addScore } from '../score';
import type { Dir, Game, Guard, StoreState } from '../types';
import { DIR_VECTORS } from './agent';
import { boxFree, clearLine, findPath, isDoorCell, isSolid, type Room } from './room';
import { roomOf } from './store';

export function makeGuard(
  id: number, type: Guard['type'], x: number, z: number, beat: [Cell, Cell] | null, shotIn: number,
): Guard {
  return {
    id, type, x, z, dir: 'down', hp: type === 'bot' ? BOT_HITS : 1, state: 'idle', timer: 0, shotIn,
    next: null, stun: 0, flash: 0, beat, toTarget: true, surprised: false, aim: null,
  };
}

const cellOf = (x: number, z: number): Cell => [Math.floor(x), Math.floor(z)];

function occupied(store: StoreState, self: Guard, c: number, r: number): boolean {
  return store.guards.some((o) => {
    if (o === self || o.state === 'die') return false;
    const [oc, or] = cellOf(o.x, o.z);
    return (oc === c && or === r) || (o.next?.[0] === c && o.next?.[1] === r);
  });
}

const dirTo = (dx: number, dz: number): Dir =>
  Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'right' : 'left') : dz > 0 ? 'down' : 'up';

/** How far a guard can lean out of the middle of a tile to line up a shot. */
const LEAN = 0.45;

export interface Lane {
  dir: Dir;
  /** Where the bullet starts. */
  x: number;
  z: number;
}

/** A clear straight shot from a guard at the agent, if there is one. */
export function lineOfFire(room: Room, guard: Guard, ax: number, az: number): Lane | null {
  const dx = ax - guard.x;
  const dz = az - guard.z;
  const lined = Math.min(Math.abs(dx), Math.abs(dz)) < 0.7;
  if (!lined || Math.hypot(dx, dz) > 12) return null;
  const dir = dirTo(dx, dz);
  const vertical = dir === 'up' || dir === 'down';
  const lean = (v: number): number => Math.max(-LEAN, Math.min(LEAN, v));
  const x = vertical ? guard.x + lean(dx) : guard.x;
  const z = vertical ? guard.z : guard.z + lean(dz);
  // The bullet flies straight, so check that exact lane.
  const clear = clearLine(room, x, z, vertical ? x : ax, vertical ? az : z);
  return clear ? { dir, x, z } : null;
}

function chooseStep(g: Game, store: StoreState, guard: Guard): Cell | null {
  const room = roomOf(store.id);
  const here = cellOf(guard.x, guard.z);
  const goal = cellOf(store.agent.x, Math.min(room.d - 1, store.agent.z));
  const blocked = (c: number, r: number): boolean => isDoorCell(room, c, r) || occupied(store, guard, c, r);
  const neighbours = (shuffle(g.rng, [[1, 0], [-1, 0], [0, 1], [0, -1]])
    .map(([dc, dr]) => [here[0] + dc, here[1] + dr]) as Cell[])
    .filter(([c, r]) => !isSolid(room, c, r) && !blocked(c, r));
  // Mostly head for the agent, but keep a couple of paces back.
  if (random(g.rng) < 0.72) {
    const path = findPath(room, here, goal, blocked);
    if (path && path.length > 2 && !blocked(path[0][0], path[0][1])) return path[0];
    if (path && path.length <= 2) {
      // Close by: step to a tile that lines up for a shot.
      const lined = neighbours.find(([c, r]) => (c === goal[0] || r === goal[1])
        && Math.abs(c - goal[0]) + Math.abs(r - goal[1]) >= 2);
      return lined ?? null;
    }
  }
  const far = neighbours.filter(([c, r]) => Math.abs(c - goal[0]) + Math.abs(r - goal[1]) > 1);
  return far.length ? far[0] : null;
}

function stepSpyGuard(g: Game, store: StoreState, guard: Guard): void {
  const room = roomOf(store.id);
  const a = store.agent;
  const target = a.mode === 'normal';

  if (guard.state === 'aim') {
    if (--guard.shotIn <= 0) {
      const [dx, dz] = DIR_VECTORS[guard.dir];
      const from = guard.aim ?? guard;
      store.bullets.push({
        id: store.nextId++, owner: 'spy', x: from.x + dx * 0.2, z: from.z + dz * 0.2,
        vx: dx * SPY_BULLET_SPEED, vz: dz * SPY_BULLET_SPEED, life: 130,
      });
      emit(g, 'enemyShot');
      fx(g, 'muzzle', guard.x + dx * 0.55, 0.85, guard.z + dz * 0.55, 'store');
      guard.state = 'recover';
      guard.timer = 0;
      guard.shotIn = Math.max(MIN_SHOT_INTERVAL, shotInterval(g.loop) + Math.round((random(g.rng) - 0.5) * 30));
    }
    return;
  }
  if (guard.state === 'recover') {
    guard.shotIn--;
    if (guard.timer >= 16) guard.state = 'idle';
    return;
  }
  if (guard.shotIn > AIM_FRAMES) guard.shotIn--;
  const lane = target && store.grace === 0 ? lineOfFire(room, guard, a.x, a.z) : null;
  if (lane && guard.shotIn <= AIM_FRAMES && !guard.next) {
    guard.dir = lane.dir;
    guard.aim = { x: lane.x, z: lane.z };
    guard.state = 'aim';
    guard.timer = 0;
    guard.shotIn = AIM_FRAMES;
    return;
  }
  if (!guard.next) {
    // A short pause on each tile keeps the room readable.
    if (guard.state === 'idle' && guard.timer < 10) return;
    guard.next = chooseStep(g, store, guard);
    if (!guard.next) {
      guard.state = 'idle';
      guard.timer = 0;
      guard.dir = dirTo(a.x - guard.x, a.z - guard.z);
      return;
    }
  }
  const tx = guard.next[0] + 0.5;
  const tz = guard.next[1] + 0.5;
  const dx = tx - guard.x;
  const dz = tz - guard.z;
  const speed = GUARD_SPEED * speedMul(g.loop);
  guard.dir = dirTo(dx, dz);
  guard.state = 'move';
  if (Math.abs(dx) + Math.abs(dz) <= speed) {
    guard.x = tx;
    guard.z = tz;
    guard.next = null;
    guard.state = 'idle';
    guard.timer = 0;
  } else if (Math.abs(dx) > 0.001) {
    guard.x += Math.sign(dx) * Math.min(speed, Math.abs(dx));
  } else {
    guard.z += Math.sign(dz) * Math.min(speed, Math.abs(dz));
  }
}

function stepBot(g: Game, store: StoreState, guard: Guard): void {
  const room = roomOf(store.id);
  const [from, to] = guard.beat!;
  const goal = guard.toTarget ? to : from;
  const dx = goal[0] + 0.5 - guard.x;
  const dz = goal[1] + 0.5 - guard.z;
  const speed = BOT_SPEED * speedMul(g.loop);
  if (Math.abs(dx) + Math.abs(dz) <= speed) {
    guard.toTarget = !guard.toTarget;
    return;
  }
  const sx = Math.abs(dx) > 0.001 ? Math.sign(dx) * Math.min(speed, Math.abs(dx)) : 0;
  const sz = sx === 0 ? Math.sign(dz) * Math.min(speed, Math.abs(dz)) : 0;
  guard.dir = dirTo(sx, sz);
  const aheadX = guard.x + sx + Math.sign(sx) * 0.4;
  const aheadZ = guard.z + sz + Math.sign(sz) * 0.4;
  if (!boxFree(room, guard.x + sx, guard.z + sz, 0.3)
    || occupied(store, guard, Math.floor(aheadX), Math.floor(aheadZ)) && cellOf(aheadX, aheadZ).join() !== cellOf(guard.x, guard.z).join()) {
    guard.toTarget = !guard.toTarget;
    return;
  }
  guard.x += sx;
  guard.z += sz;
  guard.state = 'move';
}

export function hitGuard(g: Game, store: StoreState, guard: Guard): void {
  if (guard.state === 'die') return;
  guard.hp--;
  guard.flash = 10;
  if (guard.hp > 0) {
    emit(g, 'ping');
    fx(g, 'sparks', guard.x, 0.9, guard.z, 'store');
    return;
  }
  guard.state = 'die';
  guard.timer = 0;
  guard.next = null;
  addScore(g, POINTS.spy);
  popup(g, guard.x, 1.7, guard.z, String(POINTS.spy), 'store');
  emit(g, 'hurt');
  fx(g, 'puff', guard.x, 0.9, guard.z, 'store');
  g.events.push({ type: 'spyKilled', cause: 'shot' });
  const progress = g.stores[store.id];
  // Guards of a store that still hides a package return on the next visit.
  const guardsPackage = progress.fixtures.some((f) => f.content.kind === 'package' && !f.opened);
  if (!guardsPackage && !guard.surprised && !progress.fallen.includes(guard.id)) progress.fallen.push(guard.id);
  g.bubbles = g.bubbles.filter((b) => !(b.anchor.kind === 'guard' && b.anchor.id === guard.id));
  if (guard.type === 'spy') {
    if (chance(g.rng, LAST_WORDS_CHANCE)) {
      bubble(g, { kind: 'point', x: guard.x, y: 1.9, z: guard.z }, pick(g.rng, SPY_LAST_WORDS), 90);
    }
    if (chance(g.rng, DROP_CHANCE)) {
      store.items.push({ id: store.nextId++, type: spyDrop(g.rng), x: guard.x, z: guard.z, life: 900 });
    }
  }
}

export function stepGuards(g: Game, store: StoreState): void {
  const a = store.agent;
  const frozen = store.hold > 0 || (store.cave !== null && store.cave.phase !== 'done');
  for (const guard of store.guards) {
    guard.timer++;
    if (guard.flash > 0) guard.flash--;
    if (guard.state === 'die') continue;
    if (guard.stun > 0) {
      guard.stun--;
      guard.state = 'idle';
      continue;
    }
    if (frozen) continue;
    if (guard.type === 'spy') stepSpyGuard(g, store, guard);
    else stepBot(g, store, guard);
    if (a.mode === 'normal' && Math.abs(a.x - guard.x) < 0.55 && Math.abs(a.z - guard.z) < 0.55) {
      // A flashing agent flattens spies on contact; bots are merely harmless.
      if (!invincible(g)) hurtAgent(g, guard.type === 'bot' ? 'bot' : 'contact');
      else if (guard.type === 'spy') hitGuard(g, store, guard);
    }
  }
}
