// Entering, running and leaving a store.
import { INVULN_FRAMES, SPY_DIE_FRAMES, STORE_GRACE, floorY, secs } from '../../core/constants';
import type { Pad } from '../../core/input';
import { int } from '../../core/rng';
import { STORE_LINES } from '../../data/copy';
import { storefront, type StoreId } from '../../data/mall';
import { STORE_ROOMS } from '../../data/stores';
import { bubble, emit } from '../messages';
import type { Game, Guard, StoreAgent, StoreState } from '../types';
import { stepStoreAgent } from './agent';
import { stepStoreBullets } from './bullets';
import { startCaveIfFirstVisit, stepBooth, stepCave, stepSmoke, stepStoreItems, stepToys } from './extras';
import { makeGuard, stepGuards } from './guards';
import { buildRoom, type Room } from './room';

const rooms = new Map<StoreId, Room>();

export function roomOf(id: StoreId): Room {
  let room = rooms.get(id);
  if (!room) {
    const def = STORE_ROOMS[id];
    if (!def) throw new Error(`store ${id} has no interior`);
    room = buildRoom(def);
    rooms.set(id, room);
  }
  return room;
}

export function entranceAgent(room: Room): StoreAgent {
  return {
    x: room.w / 2, z: room.d - 0.55, dir: 'up', walking: false, mode: 'normal', timer: 0, search: null,
    stun: 0, invuln: 0, shootCooldown: 0, shootPose: 0, holding: null, latchDown: true,
  };
}

/** The guards a visit starts with: spies first, then security bots. */
export function createGuards(g: Game, id: StoreId): Guard[] {
  const room = roomOf(id);
  const guards: Guard[] = [];
  let n = 0;
  for (const [c, r] of room.spyStarts) {
    guards.push(makeGuard(n++, 'spy', c + 0.5, r + 0.5, null, STORE_GRACE + int(g.rng, 0, 45)));
  }
  for (const beat of room.def.bots) {
    guards.push(makeGuard(n++, 'bot', beat.from[0] + 0.5, beat.from[1] + 0.5, [beat.from, beat.to], 0));
  }
  return guards;
}

export function createStoreState(g: Game, id: StoreId): StoreState {
  const progress = g.stores[id];
  const fallen = new Set(progress.fallen);
  return {
    id,
    agent: entranceAgent(roomOf(id)),
    guards: createGuards(g, id).filter((guard) => !fallen.has(guard.id)),
    bullets: [], toys: [], items: [], age: 0, grace: STORE_GRACE, hold: 0, cave: null, booth: false,
    nextId: 100, smoke: [], volleyCount: 0,
  };
}

/** First visit of the game: the guards stop to chat. */
function chatter(g: Game, store: StoreState): void {
  if (g.visited[store.id]) return;
  g.visited[store.id] = true;
  const lines = STORE_LINES[store.id];
  if (!lines) return;
  const spies = store.guards.filter((x) => x.type === 'spy');
  let delay = 12;
  for (const line of lines) {
    const speaker = line.speaker === 'bot'
      ? store.guards.find((x) => x.type === 'bot')
      : spies[line.speaker] ?? spies[0];
    if (!speaker) continue;
    bubble(g, { kind: 'guard', id: speaker.id }, line.text, 130, delay);
    delay += secs(1);
  }
  store.hold = secs(2.6);
}

export function enterStore(g: Game, id: StoreId): void {
  g.scene = 'store';
  g.store = createStoreState(g, id);
  g.bubbles = [];
  g.popups = [];
  g.mall.bullets = [];
  g.mall.kioskPanel = null;
  g.fade = { t: 0 };
  emit(g, 'door');
  chatter(g, g.store);
  startCaveIfFirstVisit(g, g.store);
}

export function leaveStore(g: Game): void {
  const store = g.store!;
  const def = storefront(store.id);
  const a = g.mall.agent;
  g.scene = 'mall';
  g.store = null;
  g.bubbles = [];
  g.popups = [];
  g.fade = { t: 0 };
  a.mode = 'normal';
  a.timer = 0;
  a.x = def.x;
  a.y = floorY(def.floor);
  a.grounded = true;
  a.ducking = false;
  a.walking = false;
  a.vx = 0;
  a.vy = 0;
  a.invuln = Math.max(a.invuln, secs(1));
  // The corridor clears a little while the agent is away.
  g.mall.spies = g.mall.spies.filter((s) => s.floor !== def.floor || Math.abs(s.x - def.x) > 4);
  g.mall.bullets = [];
  g.mall.spawnIn = Math.max(g.mall.spawnIn, secs(1.5));
  g.mall.safe = { x: def.x, floor: def.floor };
  emit(g, 'door');
}

/** Back on your feet at the store entrance. */
export function respawnInStore(g: Game): void {
  const store = g.store!;
  const room = roomOf(store.id);
  store.agent = entranceAgent(room);
  store.agent.invuln = INVULN_FRAMES;
  store.bullets = [];
  store.toys = [];
  // Spies are cleared along with the bullets; bots return to their posts.
  const fresh = createGuards(g, store.id);
  store.guards = store.guards
    .filter((guard) => guard.type === 'bot' && guard.state !== 'die')
    .map((guard) => ({ ...fresh.find((f) => f.id === guard.id)!, hp: guard.hp }));
  store.grace = STORE_GRACE;
  store.hold = 0;
  if (store.cave && store.cave.phase !== 'done') store.cave = { ...store.cave, phase: 'offer', timer: 0 };
}

export function stepStore(g: Game, pad: Pad): void {
  const store = g.store!;
  store.age++;
  if (store.grace > 0) store.grace--;
  if (store.hold > 0) store.hold--;
  stepCave(g, store);
  stepStoreAgent(g, pad);
  // Walking out of the door ends the visit.
  if (g.store !== store) return;
  stepGuards(g, store);
  stepToys(g, store);
  stepStoreBullets(g, store);
  stepBooth(g, store);
  stepStoreItems(g, store);
  stepSmoke(store);
  store.guards = store.guards.filter((x) => !(x.state === 'die' && x.timer >= SPY_DIE_FRAMES));
}
