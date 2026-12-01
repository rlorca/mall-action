// The special things: wind-up toys, the listening booth, dropped items and the
// old clerk who thinks it is dangerous to go alone.
import { POINTS, STORE_GRACE, TOY_LIFE, TOY_STUN, secs } from '../../core/constants';
import { pick, shuffle } from '../../core/rng';
import { BANNERS, CLERK_LINES, JOKE_ITEMS } from '../../data/copy';
import { banner, emit, fx, popup } from '../messages';
import { givePowerup } from '../powerups';
import { addScore } from '../score';
import type { Dir, Game, StoreState, Toy } from '../types';
import { DIR_VECTORS } from './agent';
import { boxFree, tileAt } from './room';
import { roomOf } from './store';

const TOY_HALF = 0.2;
const TOY_SPEED = 0.045;
const DIRS: readonly Dir[] = ['up', 'right', 'down', 'left'];

/** Shooting a toy shelf frees three wind-up toys (once per shelf). */
export function releaseToys(g: Game, store: StoreState, index: number): boolean {
  const fixture = g.stores[store.id].fixtures[index];
  if (fixture.kind !== 'Y' || fixture.toysReleased) return false;
  const room = roomOf(store.id);
  const [c, r] = fixture.cell;
  const spots = ([[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]] as const)
    .filter(([dc, dr]) => r + dr < room.d && boxFree(room, c + dc + 0.5, r + dr + 0.5, TOY_HALF));
  if (!spots.length) return false;
  fixture.toysReleased = true;
  const headings = shuffle(g.rng, DIRS);
  for (let i = 0; i < 3; i++) {
    const [dc, dr] = spots[i % spots.length];
    store.toys.push({
      id: store.nextId++, x: c + dc + 0.5, z: r + dr + 0.5, dir: headings[i], life: TOY_LIFE - i * 6,
    });
  }
  emit(g, 'blip');
  fx(g, 'confetti', c + 0.5, 1.4, r + 0.5, 'store');
  return true;
}

function springTraps(g: Game, store: StoreState, toy: Toy): void {
  const progress = g.stores[store.id];
  for (const f of progress.fixtures) {
    if (f.opened || f.content.kind !== 'trap') continue;
    const x = f.cell[0] + 0.5;
    const z = f.cell[1] + 0.5;
    // Touching: the toy's body is against the fixture.
    if (Math.max(Math.abs(toy.x - x), Math.abs(toy.z - z)) > 0.5 + TOY_HALF + 0.08) continue;
    if (Math.min(Math.abs(toy.x - x), Math.abs(toy.z - z)) > 0.45) continue;
    f.opened = true;
    f.content = { kind: 'nothing' };
    emit(g, 'smoke');
    fx(g, 'smoke', x, 0.8, z, 'store');
    store.smoke.push({ x, z, frames: 90 });
    for (const guard of store.guards) {
      if (Math.hypot(guard.x - x, guard.z - z) < 2.8) guard.stun = Math.max(guard.stun, TOY_STUN);
    }
  }
}

export function stepToys(g: Game, store: StoreState): void {
  const room = roomOf(store.id);
  for (const toy of store.toys) {
    toy.life--;
    const free = (dir: Dir): boolean => {
      const [dx, dz] = DIR_VECTORS[dir];
      const nz = toy.z + dz * TOY_SPEED;
      return nz < room.d - TOY_HALF && boxFree(room, toy.x + dx * TOY_SPEED, nz, TOY_HALF);
    };
    if (!free(toy.dir)) {
      // March on: turn right at walls, then try the other ways.
      const i = DIRS.indexOf(toy.dir);
      const next = [1, 3, 2].map((k) => DIRS[(i + k) % 4]).find(free);
      if (next) toy.dir = next;
    }
    if (free(toy.dir)) {
      const [dx, dz] = DIR_VECTORS[toy.dir];
      toy.x += dx * TOY_SPEED;
      toy.z += dz * TOY_SPEED;
    }
    for (const guard of store.guards) {
      if (guard.state !== 'die' && guard.stun === 0 && Math.hypot(guard.x - toy.x, guard.z - toy.z) < 0.6) {
        guard.stun = TOY_STUN;
        guard.next = null;
        emit(g, 'ping');
      }
    }
    springTraps(g, store, toy);
  }
  store.toys = store.toys.filter((t) => t.life > 0);
}

export function stepBooth(g: Game, store: StoreState): void {
  const on = tileAt(roomOf(store.id), Math.floor(store.agent.x), Math.floor(store.agent.z)) === 'L';
  if (on && !store.booth) {
    banner(g, BANNERS.sideB, 'good', 150);
    emit(g, 'blip');
  }
  store.booth = on;
}

export function stepStoreItems(g: Game, store: StoreState): void {
  const a = store.agent;
  store.items = store.items.filter((item) => {
    item.life--;
    if (a.mode === 'normal' && Math.hypot(a.x - item.x, a.z - item.z) < 0.55) {
      popup(g, item.x, 1.4, item.z, String(POINTS.powerup), 'store');
      givePowerup(g, item.type);
      return false;
    }
    return item.life > 0;
  });
}

export function stepSmoke(store: StoreState): void {
  for (const s of store.smoke) s.frames--;
  store.smoke = store.smoke.filter((s) => s.frames > 0);
}

// ---- the GameStonk cave -------------------------------------------------------

export const TYPE_RATE = 3;
export const CLERK_TEXT_LENGTH = CLERK_LINES.join('').length;
const TALK_FRAMES = CLERK_TEXT_LENGTH * TYPE_RATE + secs(1.2);
const GOT_FRAMES = secs(2.6);

export function startCaveIfFirstVisit(g: Game, store: StoreState): void {
  if (!roomOf(store.id).def.cave || g.eggDone) return;
  g.eggDone = true;
  store.cave = { phase: 'talk', timer: 0, item: pick(g.rng, JOKE_ITEMS) };
}

export function stepCave(g: Game, store: StoreState): void {
  const cave = store.cave;
  if (!cave || cave.phase === 'done') return;
  const def = roomOf(store.id).def.cave!;
  const a = store.agent;
  cave.timer++;
  if (cave.phase === 'talk') {
    const typed = Math.floor(cave.timer / TYPE_RATE);
    if (cave.timer % (TYPE_RATE * 2) === 0 && typed < CLERK_TEXT_LENGTH) emit(g, 'blip');
    if (cave.timer >= TALK_FRAMES) {
      cave.phase = 'offer';
      cave.timer = 0;
    }
  } else if (cave.phase === 'offer') {
    const [px, pz] = def.pedestal;
    if (a.mode === 'normal' && Math.abs(a.x - px) < 0.5 && Math.abs(a.z - pz) < 0.5) {
      cave.phase = 'got';
      cave.timer = 0;
      a.holding = { kind: 'joke', item: cave.item };
      a.dir = 'down';
      a.search = null;
      a.invuln = GOT_FRAMES;
      addScore(g, POINTS.joke);
      popup(g, a.x, 2, a.z, String(POINTS.joke), 'store');
      g.player.inventory.push(cave.item);
      banner(g, BANNERS.gotItem(cave.item), 'good', GOT_FRAMES);
      g.events.push({ type: 'jingle', name: 'itemget' });
    }
  } else if (cave.timer >= GOT_FRAMES) {
    cave.phase = 'done';
    a.holding = null;
    emit(g, 'smoke');
    fx(g, 'smoke', def.clerk[0], 1, def.clerk[1], 'store');
    store.smoke.push({ x: def.clerk[0], z: def.clerk[1], frames: 60 });
    store.grace = STORE_GRACE;
  }
}
