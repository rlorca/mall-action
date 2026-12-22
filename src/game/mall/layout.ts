/** The static floor plan of the mall. World pixels; y grows downward. */
import type { ShaftId, StoreId } from '../types';

export const MALL_W = 768;
export const MALL_H = 336;
export const VIEW_W = 256;
export const VIEW_H = 224;

export const FLOOR_NAMES = ['R', '4F', '3F', '2F', '1F', 'P'] as const;
/** Walking surface of each floor, roof first. */
export const FLOOR_Y: readonly number[] = [80, 128, 176, 224, 272, 320];
export const FLOOR_GAP = 48;
export const ROOF = 0;
export const PARKING = 5;

export const SHAFT_W = 24;
export const CAR_H = 44;

export interface ShaftDef {
  id: ShaftId;
  x: number;
  top: number;
  bottom: number;
  auto: boolean;
}

export const SHAFTS: Record<ShaftId, ShaftDef> = {
  A: { id: 'A', x: 180, top: 0, bottom: 3, auto: false },
  B: { id: 'B', x: 564, top: 1, bottom: 5, auto: false },
  C: { id: 'C', x: 372, top: 0, bottom: 4, auto: true },
};
export const SHAFT_IDS: readonly ShaftId[] = ['A', 'B', 'C'];

export interface Landing {
  floor: number;
  x: number;
}
export const ESCALATORS: readonly { lower: Landing; upper: Landing }[] = [
  { lower: { floor: 2, x: 96 }, upper: { floor: 1, x: 152 } },
  { lower: { floor: 4, x: 152 }, upper: { floor: 3, x: 96 } },
];

export type StoreRole = 'target' | 'shop' | 'closed';
export type Theme =
  | 'fashion' | 'electronics' | 'toys' | 'food' | 'sports'
  | 'music' | 'gadgets' | 'novelty' | 'games';

export type Display =
  | 'mannequins' | 'rack' | 'tvs' | 'walkies' | 'chair' | 'pedestals' | 'consoles' | 'moon'
  | 'bears' | 'robot' | 'lease' | 'vhs' | 'lava' | 'plasma' | 'vinyl' | 'boombox'
  | 'vacuum' | 'orb' | 'lemonade' | 'corndogs' | 'deadtv' | 'sneakers' | 'balls' | 'closingsale';

export interface StoreDef {
  id: StoreId;
  name: string;
  floor: number;
  /** Left edge; storefronts are STORE_W wide with the door in the middle. */
  x: number;
  role: StoreRole;
  theme: Theme | null;
  windows: readonly [Display, Display];
}

export const STORE_W = 80;
export const DOOR_HALF = 9;

export const STORES: readonly StoreDef[] = [
  { id: 'forever12', name: 'FOREVER 12', floor: 1, x: 8, role: 'target', theme: 'fashion', windows: ['mannequins', 'rack'] },
  { id: 'radioshock', name: 'RADIOSHOCK', floor: 1, x: 216, role: 'target', theme: 'electronics', windows: ['tvs', 'walkies'] },
  { id: 'crookstone', name: 'CROOKSTONE', floor: 1, x: 420, role: 'shop', theme: 'gadgets', windows: ['chair', 'pedestals'] },
  { id: 'gamestonk', name: 'GAMESTONK', floor: 1, x: 604, role: 'shop', theme: 'games', windows: ['consoles', 'moon'] },
  { id: 'kgbtoys', name: 'KGB TOYS', floor: 2, x: 224, role: 'target', theme: 'toys', windows: ['bears', 'robot'] },
  { id: 'blockbluster', name: 'BLOCKBLUSTER VIDEO', floor: 2, x: 412, role: 'closed', theme: null, windows: ['lease', 'vhs'] },
  { id: 'spenders', name: "SPENDER'S GIFTS", floor: 2, x: 604, role: 'shop', theme: 'novelty', windows: ['lava', 'plasma'] },
  { id: 'sambaddy', name: 'SAM BADDY', floor: 3, x: 4, role: 'target', theme: 'music', windows: ['vinyl', 'boombox'] },
  { id: 'sharper', name: 'SHARPER IMAGINE', floor: 3, x: 232, role: 'shop', theme: 'gadgets', windows: ['vacuum', 'orb'] },
  { id: 'hotspy', name: 'HOT SPY ON A STICK', floor: 3, x: 420, role: 'target', theme: 'food', windows: ['lemonade', 'corndogs'] },
  { id: 'circuitpity', name: 'CIRCUIT PITY', floor: 3, x: 604, role: 'closed', theme: null, windows: ['deadtv', 'deadtv'] },
  { id: 'footlockpicker', name: 'FOOT LOCKPICKER', floor: 4, x: 232, role: 'target', theme: 'sports', windows: ['sneakers', 'balls'] },
  { id: 'borderline', name: 'BORDERLINE BOOKS', floor: 4, x: 420, role: 'closed', theme: null, windows: ['closingsale', 'closingsale'] },
];

export function storeDef(id: StoreId): StoreDef {
  return STORES.find((s) => s.id === id)!;
}

export function doorX(s: StoreDef): number {
  return s.x + STORE_W / 2;
}

export const TARGET_COUNT = STORES.filter((s) => s.role === 'target').length;

/** One directory kiosk per shopping floor. */
export const KIOSKS: readonly Landing[] = [
  { floor: 1, x: 534 },
  { floor: 2, x: 720 },
  { floor: 3, x: 140 },
  { floor: 4, x: 204 },
];
export const BOOTH: Landing = { floor: 2, x: 332 };
export const FOUNTAINS: readonly Landing[] = [
  { floor: 2, x: 528 },
  { floor: 4, x: 660 },
];
export const WAGON: Landing = { floor: 5, x: 96 };
export const ANCHOR_X = 120;

export const LAMP_SPOTS: readonly { floor: number; x: number }[] = [
  { floor: 1, x: 120 }, { floor: 1, x: 340 }, { floor: 1, x: 724 },
  { floor: 2, x: 52 }, { floor: 2, x: 356 }, { floor: 2, x: 736 },
  { floor: 3, x: 120 }, { floor: 3, x: 344 }, { floor: 3, x: 532 }, { floor: 3, x: 732 },
  { floor: 4, x: 60 }, { floor: 4, x: 344 }, { floor: 4, x: 540 }, { floor: 4, x: 728 },
];
/** Floor whose hanging lamps are disco balls. */
export const DISCO_FLOOR = 3;

export type DecorKind = 'plant' | 'bench' | 'pillar' | 'vent';
export const DECOR: readonly { kind: DecorKind; floor: number; x: number }[] = [
  { kind: 'vent', floor: 0, x: 272 }, { kind: 'vent', floor: 0, x: 480 }, { kind: 'vent', floor: 0, x: 672 },
  { kind: 'bench', floor: 1, x: 736 }, { kind: 'plant', floor: 1, x: 326 },
  { kind: 'plant', floor: 2, x: 20 }, { kind: 'bench', floor: 2, x: 748 }, { kind: 'plant', floor: 2, x: 62 },
  { kind: 'plant', floor: 3, x: 352 }, { kind: 'bench', floor: 3, x: 536 }, { kind: 'plant', floor: 3, x: 720 },
  { kind: 'bench', floor: 4, x: 80 }, { kind: 'plant', floor: 4, x: 344 }, { kind: 'bench', floor: 4, x: 520 }, { kind: 'plant', floor: 4, x: 712 },
  { kind: 'pillar', floor: 5, x: 184 }, { kind: 'pillar', floor: 5, x: 312 }, { kind: 'pillar', floor: 5, x: 440 }, { kind: 'pillar', floor: 5, x: 656 },
];

export const JANITOR_RANGE: readonly [number, number] = [412, 548];
/** A wet patch may never reach outside this stretch (keeps it off the shafts). */
export const WET_LIMITS: readonly [number, number] = [400, 560];
export const WET_HALF = 24;
export const WALKER_RANGES: readonly [number, number][] = [[212, 364], [404, 556]];
export const WALKER_FLOOR = 3;
export const JANITOR_FLOOR = 4;
/** Stretches between shafts where the mall cop can patrol. */
export const COP_BEATS: readonly { floor: number; a: number; b: number }[] = [
  { floor: 1, a: 212, b: 364 }, { floor: 1, a: 404, b: 556 }, { floor: 1, a: 596, b: 756 },
  { floor: 2, a: 212, b: 364 }, { floor: 2, a: 404, b: 556 }, { floor: 2, a: 596, b: 756 },
  { floor: 3, a: 596, b: 756 },
  { floor: 4, a: 12, b: 364 }, { floor: 4, a: 596, b: 756 },
];

/** The floor whose corridor (or slab below it) contains a world y. */
export function floorOfY(y: number): number {
  for (let f = 0; f < FLOOR_Y.length; f++) if (y <= FLOOR_Y[f]!) return f;
  return FLOOR_Y.length - 1;
}

/** The floor whose surface is closest to y. */
export function nearestFloor(y: number): number {
  return Math.max(0, Math.min(FLOOR_Y.length - 1, Math.round((y - FLOOR_Y[0]!) / FLOOR_GAP)));
}

export function cableY(x: number): number {
  // From the skyscraper at (28, 4) down to the anchor post at (120, 56).
  return 4 + ((x - 28) * 52) / (ANCHOR_X - 28);
}
