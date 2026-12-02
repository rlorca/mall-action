/**
 * The mall: a 768 px wide, 6-floor cross-section (Elevator Action style). All units are game pixels;
 * y grows DOWNWARD, an actor's y is the position of its feet. The renderer turns this into an
 * isometric diorama, but the rules only ever see (x, y).
 */
import type { Theme } from '../art/required';

export const LEVEL_W = 768;
export const FLOOR_GAP = 48;
export const FLOOR_NAMES = ['R', '4F', '3F', '2F', '1F', 'P'] as const;
export const NUM_FLOORS = FLOOR_NAMES.length;
export const ROOF = 0;
export const PARKING = 5;
export const FLOOR0_Y = 64;
export const floorY = (i: number): number => FLOOR0_Y + FLOOR_GAP * i;
/** Floor index whose surface is closest to y (clamped). */
export function floorAt(y: number): number {
  return Math.max(0, Math.min(NUM_FLOORS - 1, Math.round((y - FLOOR0_Y) / FLOOR_GAP)));
}

// ---------------- elevators ----------------
export type ShaftId = 'A' | 'B' | 'C';
export interface ShaftDef {
  id: ShaftId;
  /** left edge of the opening */
  x: number;
  w: number;
  /** top-most and bottom-most floor index served */
  top: number;
  bottom: number;
  auto: boolean;
  startFloor: number;
}
export const SHAFT_W = 24;
export const CAR_H = 40;
export const SHAFTS: readonly ShaftDef[] = [
  { id: 'A', x: 96, w: SHAFT_W, top: 0, bottom: 3, auto: false, startFloor: 0 },
  { id: 'C', x: 372, w: SHAFT_W, top: 0, bottom: 4, auto: true, startFloor: 2 },
  { id: 'B', x: 660, w: SHAFT_W, top: 1, bottom: 5, auto: false, startFloor: 1 },
];
export const shaftServes = (s: ShaftDef, floor: number): boolean => floor >= s.top && floor <= s.bottom;

// ---------------- escalators ----------------
export interface EscalatorDef {
  id: number;
  /** lower landing (x on the lower floor) */
  xBottom: number;
  floorBottom: number;
  /** upper landing (x on the upper floor) */
  xTop: number;
  floorTop: number;
}
export const ESCALATORS: readonly EscalatorDef[] = [
  { id: 0, xBottom: 516, floorBottom: 2, xTop: 564, floorTop: 1 }, // 3F <-> 4F
  { id: 1, xBottom: 196, floorBottom: 4, xTop: 244, floorTop: 3 }, // 1F <-> 2F
];

// ---------------- stores ----------------
export type StoreId =
  | 'f12' | 'radioshock' | 'crookstone' | 'gamestonk'
  | 'kgb' | 'blockbluster' | 'spenders'
  | 'sambaddy' | 'sharper' | 'hotspy' | 'circuitpity'
  | 'footlock' | 'borderline';
export type StoreRole = 'target' | 'powerup' | 'closed';
export interface StoreDef {
  id: StoreId;
  name: string;
  /** sign text, pre-wrapped to fit the tiny sign font (<= 16 chars per line) */
  sign: readonly string[];
  floor: number;
  x: number;
  w: number;
  role: StoreRole;
  theme?: Theme;
}
export const STORE_W = 80;
export const DOOR_W = 16;
export const STORES: readonly StoreDef[] = [
  { id: 'f12', name: 'FOREVER 12', sign: ['FOREVER 12'], floor: 1, x: 12, w: STORE_W, role: 'target', theme: 'fashion' },
  { id: 'radioshock', name: 'RADIOSHOCK', sign: ['RADIOSHOCK'], floor: 1, x: 128, w: STORE_W, role: 'target', theme: 'electronics' },
  { id: 'crookstone', name: 'CROOKSTONE', sign: ['CROOKSTONE'], floor: 1, x: 216, w: STORE_W, role: 'powerup', theme: 'gadgets' },
  { id: 'gamestonk', name: 'GAMESTONK', sign: ['GAMESTONK'], floor: 1, x: 420, w: STORE_W, role: 'powerup', theme: 'games' },
  { id: 'kgb', name: 'KGB TOYS', sign: ['KGB TOYS'], floor: 2, x: 12, w: STORE_W, role: 'target', theme: 'toys' },
  { id: 'blockbluster', name: 'BLOCKBLUSTER VIDEO', sign: ['BLOCKBLUSTER', 'VIDEO'], floor: 2, x: 128, w: STORE_W, role: 'closed' },
  { id: 'spenders', name: "SPENDER'S GIFTS", sign: ["SPENDER'S", 'GIFTS'], floor: 2, x: 420, w: STORE_W, role: 'powerup', theme: 'novelty' },
  { id: 'sambaddy', name: 'SAM BADDY', sign: ['SAM BADDY'], floor: 3, x: 12, w: STORE_W, role: 'target', theme: 'music' },
  { id: 'sharper', name: 'SHARPER IMAGINE', sign: ['SHARPER', 'IMAGINE'], floor: 3, x: 128, w: STORE_W, role: 'powerup', theme: 'gadgets' },
  { id: 'hotspy', name: 'HOT SPY ON A STICK', sign: ['HOT SPY', 'ON A STICK'], floor: 3, x: 420, w: STORE_W, role: 'target', theme: 'food' },
  { id: 'circuitpity', name: 'CIRCUIT PITY', sign: ['CIRCUIT PITY'], floor: 3, x: 520, w: STORE_W, role: 'closed' },
  { id: 'footlock', name: 'FOOT LOCKPICKER', sign: ['FOOT', 'LOCKPICKER'], floor: 4, x: 12, w: STORE_W, role: 'target', theme: 'sports' },
  { id: 'borderline', name: 'BORDERLINE BOOKS', sign: ['BORDERLINE', 'BOOKS'], floor: 4, x: 420, w: STORE_W, role: 'closed' },
];
export const storeById = (id: StoreId): StoreDef => STORES.find((s) => s.id === id)!;
export const doorX = (s: StoreDef): number => s.x + s.w / 2;
export const TARGET_STORES = STORES.filter((s) => s.role === 'target').map((s) => s.id);
export const NUM_PACKAGES = 6;

// ---------------- furniture & NPC zones ----------------
export interface Spot {
  floor: number;
  x: number;
}
export const KIOSKS: readonly Spot[] = [
  { floor: 1, x: 330 },
  { floor: 2, x: 600 },
  { floor: 3, x: 300 },
  { floor: 4, x: 330 },
];
export const PHOTO_BOOTH: Spot & { w: number } = { floor: 2, x: 232, w: 24 };
export const FOUNTAINS: readonly (Spot & { w: number })[] = [
  { floor: 2, x: 284, w: 48 },
  { floor: 4, x: 252, w: 48 },
];
export const BENCHES: readonly Spot[] = [
  { floor: 1, x: 720 },
  { floor: 2, x: 700 },
  { floor: 3, x: 720 },
  { floor: 4, x: 720 },
];
export const PLANTS: readonly Spot[] = [
  { floor: 1, x: 616 },
  { floor: 1, x: 752 },
  { floor: 2, x: 352 },
  { floor: 2, x: 752 },
  { floor: 3, x: 616 },
  { floor: 4, x: 160 },
  { floor: 4, x: 520 },
];
/** Hanging lamps (centre x); 2F lamps are disco balls. Never above a sign or a shaft. */
export const LAMPS: readonly Spot[] = [
  { floor: 1, x: 352 },
  { floor: 1, x: 616 },
  { floor: 1, x: 736 },
  { floor: 2, x: 352 },
  { floor: 2, x: 640 },
  { floor: 2, x: 740 },
  { floor: 3, x: 336 },
  { floor: 3, x: 636 },
  { floor: 3, x: 736 },
  { floor: 4, x: 140 },
  { floor: 4, x: 352 },
  { floor: 4, x: 560 },
  { floor: 4, x: 740 },
];
export const DISCO_FLOOR = 3;
export const JANITOR = { floor: 4, minX: 404, maxX: 656, mopMin: 428, mopMax: 632 } as const;
export const WET_W = 48;
export const WALKERS = [
  { floor: 3, minX: 124, maxX: 368, startX: 150 },
  { floor: 3, minX: 400, maxX: 656, startX: 600 },
] as const;
export const COP_FLOORS = [1, 2, 3, 4] as const;
export const WAGON = { floor: PARKING, x: 380, w: 72 } as const;
export const PILLARS = [120, 260, 560] as const;
export const ANCHOR_X = 64;
export const ZIP_START = { x: -8, y: 0 } as const;
export const ZIP_END = { x: 58, y: FLOOR0_Y - 30 } as const;

export function shaftAt(floor: number, x: number, margin = 0): ShaftDef | undefined {
  return SHAFTS.find((s) => shaftServes(s, floor) && x >= s.x - margin && x < s.x + s.w + margin);
}

/** Static obstacles that a wet patch must never overlap (shaft openings) on a floor. */
export function shaftOpeningsOn(floor: number): { x0: number; x1: number }[] {
  return SHAFTS.filter((s) => shaftServes(s, floor)).map((s) => ({ x0: s.x, x1: s.x + s.w }));
}
