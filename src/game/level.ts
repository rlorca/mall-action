/** Building a fresh loop of the mall: hiding packages, filling fixtures, placing people. */
import { chance, int, pick, weighted, type Rng } from '../core/rng';
import { difficulty } from './difficulty';
import {
  COP_BEATS, FLOOR_Y, JANITOR_RANGE, LAMP_SPOTS, DISCO_FLOOR, SHAFTS, SHAFT_IDS, STORES,
  WALKER_RANGES, type StoreDef,
} from './mall/layout';
import { fixtureSpots, ROOMS } from './store/rooms';
import { FOOD, type PowerKind } from './powerups';
import { ARRIVAL_POSTS } from './copy';
import type { Car, Content, Level, MallPlayer, Room, Run, ShaftId, StoreId } from './types';

const POWER_TABLE: readonly (readonly [PowerKind, number])[] = [
  ['rapid', 22], ['spread', 18], ['armor', 16], ['sneakers', 14], ['radar', 10],
  ['oneup', 5], ['cinnabomb', 5], ['juice', 5], ['pretzel', 5],
];

export function rollPower(rng: Rng, store: StoreId | null): PowerKind {
  // Food mostly comes from the food court stand.
  if (store === 'hotspy' && chance(rng, 0.8)) return pick(rng, FOOD);
  return weighted(rng, POWER_TABLE);
}

export function createRoom(rng: Rng, store: StoreDef, blackFriday: boolean): Room {
  const template = ROOMS[store.id]!;
  const spots = fixtureSpots(template);
  const packageAt = store.role === 'target' ? int(rng, spots.length) : -1;
  return {
    id: store.id,
    dead: template.guards.map(() => false),
    fixtures: spots.map((spot, i) => {
      let content: Content;
      if (i === packageAt) content = { type: 'package' };
      else if (blackFriday) content = { type: 'power', kind: rollPower(rng, store.id) };
      else if (store.role === 'shop') {
        content = chance(rng, 0.45) ? { type: 'power', kind: rollPower(rng, store.id) } : { type: 'nothing' };
      } else {
        const roll = int(rng, 100);
        if (roll < 22) content = { type: 'power', kind: rollPower(rng, store.id) };
        else if (roll < 40) content = { type: 'trap' };
        else content = { type: 'nothing' };
      }
      return { ...spot, content, opened: false, revealed: false, released: false };
    }),
  };
}

export function createPlayer(): MallPlayer {
  return {
    x: 30, y: FLOOR_Y[0]!, floor: 0, dir: 1, state: 'ground', vx: 0, vy: 0, duck: false, kick: false,
    shootT: 0, cooldown: 0, walkT: 0, car: null, roof: null, riding: false, fallFrom: FLOOR_Y[0]!, esc: null,
    boothT: 0, invuln: 0, frozen: 0, slide: 0, deathT: 0, deathCause: null,
    safe: { floor: 0, x: 110 }, stillT: 0,
  };
}

function createCar(id: ShaftId, floor: number): Car {
  return { id, y: FLOOR_Y[floor]!, moving: false, dir: 1, target: null, calledTo: null, wait: 0 };
}

export function createCars(): Record<ShaftId, Car> {
  const start: Record<ShaftId, number> = { A: SHAFTS.A.top, B: 3, C: 2 };
  return Object.fromEntries(SHAFT_IDS.map((id) => [id, createCar(id, start[id])])) as Record<ShaftId, Car>;
}

export function createLevel(rng: Rng, run: Run): Level {
  const rooms: Level['rooms'] = {};
  for (const s of STORES) if (s.role !== 'closed') rooms[s.id] = createRoom(rng, s, run.blackFriday);
  const beat = pick(rng, COP_BEATS);
  const d = difficulty(run.loop, false, run.blackFriday);
  return {
    t: 0,
    packages: 0,
    cleared: {},
    rooms,
    player: createPlayer(),
    cars: createCars(),
    spies: [],
    bullets: [],
    lamps: LAMP_SPOTS.map((l) => {
      const disco = l.floor === DISCO_FLOOR;
      return {
        floor: l.floor, x: l.x, kind: disco ? 'disco' as const : 'lamp' as const, state: 'hang' as const,
        y: FLOOR_Y[l.floor]! - 12, vy: 0, dir: 1 as const,
      };
    }),
    janitor: { x: JANITOR_RANGE[0] + 20, dir: 1, mop: 0, next: 240 },
    wet: [],
    walkers: WALKER_RANGES.map(([a, b], i) => ({ x: i === 0 ? a + 30 : b - 30, dir: (i === 0 ? 1 : -1) as 1 | -1, a, b, hey: 0 })),
    cop: { x: (beat.a + beat.b) / 2, floor: beat.floor, dir: 1, a: beat.a, b: beat.b, chase: 0, cool: 0 },
    coins: [],
    drops: [],
    fountainCool: [0, 0],
    kioskCool: [0, 0, 0, 0],
    kiosk: null,
    photo: 0,
    spawnT: Math.min(300, d.spawnInterval + 90),
    alarm: false,
    paT: 2400 + int(rng, 600),
    paLast: -1,
    arrival: { phase: 'zip', t: 0, post: pick(rng, ARRIVAL_POSTS), vy: 0 },
    dark: [],
    cam: { x: 0, y: 0 },
    nextId: 1,
    volley: 0,
    exited: false,
  };
}
