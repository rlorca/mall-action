// Four-way movement with Zelda-style corner assist, shooting, and searching.
import { BODY_HALF, PLAYER_BULLET_SPEED, TOUCH_REACH, VOLLEY_WINDOW } from '../../core/constants';
import type { Pad } from '../../core/input';
import { emit, fx } from '../messages';
import { maxBullets, searchFrames, shotCooldown, walkSpeed } from '../powerups';
import type { Dir, Game, StoreAgent, StoreState } from '../types';
import { revealFixture } from './search';
import { boxFree, type Room } from './room';
import { leaveStore, roomOf } from './store';

export const DIR_VECTORS: Record<Dir, readonly [number, number]> = {
  up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
};

const TURNS: Record<Dir, readonly Dir[]> = {
  up: ['up', 'left', 'right'], down: ['down', 'right', 'left'],
  left: ['left', 'down', 'up'], right: ['right', 'up', 'down'],
};

/** The movement direction asked for. Vertical input takes priority. */
export function moveDirection(pad: Pad, latchDown = false): Dir | null {
  const down = pad.held.down && !latchDown;
  if (pad.held.up !== down) return pad.held.up ? 'up' : 'down';
  if (pad.held.left !== pad.held.right) return pad.held.left ? 'left' : 'right';
  return null;
}

/** Move one step, sliding around corners that are nearly cleared. */
export function moveBody(room: Room, a: { x: number; z: number }, dir: Dir, speed: number): boolean {
  const [dx, dz] = DIR_VECTORS[dir];
  const nx = a.x + dx * speed;
  const nz = a.z + dz * speed;
  if (boxFree(room, nx, nz)) {
    a.x = nx;
    a.z = nz;
    return true;
  }
  // Close the last sliver up to the obstacle.
  for (let part = speed / 2; part > 0.004; part /= 2) {
    if (boxFree(room, a.x + dx * part, a.z + dz * part)) {
      a.x += dx * part;
      a.z += dz * part;
      break;
    }
  }
  // Corner assist: ease sideways towards a gap that is within reach.
  const horizontal = dx !== 0;
  const here = horizontal ? a.z : a.x;
  for (const offset of [0.12, -0.12, 0.24, -0.24, 0.36, -0.36, 0.46, -0.46]) {
    const side = here + offset;
    const open = horizontal ? boxFree(room, nx, side) : boxFree(room, side, nz);
    if (!open) continue;
    const step = Math.sign(offset) * Math.min(speed, Math.abs(offset));
    const sx = horizontal ? a.x : a.x + step;
    const sz = horizontal ? a.z + step : a.z;
    if (!boxFree(room, sx, sz)) continue;
    a.x = sx;
    a.z = sz;
    return true;
  }
  return false;
}

export interface SearchTarget {
  fixture: number;
  dir: Dir;
}

/** The unopened fixture the agent is touching, in front first, then either side. */
export function searchTarget(g: Game, store: StoreState): SearchTarget | null {
  const a = store.agent;
  const progress = g.stores[store.id];
  for (const dir of TURNS[a.dir]) {
    const [dx, dz] = DIR_VECTORS[dir];
    // A thin probe just beyond the body on that side.
    const x0 = dx === 0 ? a.x - BODY_HALF : dx > 0 ? a.x + BODY_HALF : a.x - BODY_HALF - TOUCH_REACH;
    const x1 = dx === 0 ? a.x + BODY_HALF : x0 + TOUCH_REACH;
    const z0 = dz === 0 ? a.z - BODY_HALF : dz > 0 ? a.z + BODY_HALF : a.z - BODY_HALF - TOUCH_REACH;
    const z1 = dz === 0 ? a.z + BODY_HALF : z0 + TOUCH_REACH;
    let best = -1;
    let bestOverlap = 0;
    progress.fixtures.forEach((f, i) => {
      if (f.opened) return;
      const [c, r] = f.cell;
      const ox = Math.min(x1, c + 1) - Math.max(x0, c);
      const oz = Math.min(z1, r + 1) - Math.max(z0, r);
      if (ox <= 0.001 || oz <= 0.001) return;
      const across = dx === 0 ? ox : oz;
      if (across > bestOverlap + 1e-6 && across >= 0.04) {
        bestOverlap = across;
        best = i;
      }
    });
    if (best >= 0) return { fixture: best, dir };
  }
  return null;
}

function shoot(g: Game, store: StoreState): void {
  const a = store.agent;
  const powers = g.player.powers;
  const spread = powers.weapon?.type === 'spread';
  const live = store.bullets.filter((b) => b.owner === 'player').length;
  if (a.shootCooldown > 0 || live + (spread ? 3 : 1) > maxBullets(powers)) return;
  a.shootCooldown = Math.max(shotCooldown(powers), VOLLEY_WINDOW / 2);
  a.shootPose = 12;
  const [dx, dz] = DIR_VECTORS[a.dir];
  for (const angle of spread ? [-0.26, 0, 0.26] : [0]) {
    const vx = (dx * Math.cos(angle) - dz * Math.sin(angle)) * PLAYER_BULLET_SPEED;
    const vz = (dx * Math.sin(angle) + dz * Math.cos(angle)) * PLAYER_BULLET_SPEED;
    store.bullets.push({ id: store.nextId++, owner: 'player', x: a.x + dx * 0.2, z: a.z + dz * 0.2, vx, vz, life: 80 });
  }
  emit(g, 'shot');
  fx(g, 'muzzle', a.x + dx * 0.55, 0.85, a.z + dz * 0.55, 'store');
}

const inputsFrozen = (store: StoreState): boolean => store.cave?.phase === 'talk' || store.cave?.phase === 'got';

export function stepStoreAgent(g: Game, pad: Pad): void {
  const store = g.store!;
  const a: StoreAgent = store.agent;
  a.timer++;
  if (a.invuln > 0) a.invuln--;
  if (a.shootCooldown > 0) a.shootCooldown--;
  if (a.shootPose > 0) a.shootPose--;
  if (!pad.held.down) a.latchDown = false;
  a.walking = false;

  if (a.mode === 'dying') return;
  if (a.mode === 'holding') {
    if (a.timer >= 60) {
      a.mode = 'normal';
      a.holding = null;
      a.timer = 0;
    }
    return;
  }
  if (a.stun > 0) {
    a.stun--;
    return;
  }
  if (inputsFrozen(store)) return;

  const room = roomOf(store.id);
  if (a.search) {
    const turned = (['up', 'down', 'left', 'right'] as const).some(
      (d) => pad.pressed[d] && d !== a.search!.dir,
    );
    if (turned || pad.pressed.a) {
      a.search = null;
    } else {
      a.search.frames++;
      if (a.search.frames % 10 === 1) emit(g, 'tick');
      if (a.search.frames >= a.search.total) {
        const index = a.search.fixture;
        a.search = null;
        revealFixture(g, store, index);
      }
      return;
    }
  }

  if (pad.pressed.a) shoot(g, store);

  // One tap of B starts a search that runs on its own.
  if (pad.pressed.b) {
    const target = searchTarget(g, store);
    if (target) {
      a.dir = target.dir;
      a.search = { fixture: target.fixture, frames: 0, total: searchFrames(g.player.powers), dir: target.dir };
      emit(g, 'tick');
      return;
    }
  }

  const dir = moveDirection(pad, a.latchDown);
  if (!dir) return;
  a.dir = dir;
  a.walking = moveBody(room, a, dir, walkSpeed(g.player.powers));
  if (a.z > room.d - 0.04 && dir === 'down') leaveStore(g);
}
