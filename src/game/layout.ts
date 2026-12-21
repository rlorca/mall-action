/** The mall's floor plan. World y grows downwards; floorY() is where feet stand. */
export const SCREEN_W = 256;
export const SCREEN_H = 240;
export const HUD_H = 16;
export const LEVEL_W = 768;
export const FLOOR_H = 48;
export const FLOORS = 6;
export const LEVEL_H = 352;
/** Free height of a corridor: 48 minus a 4 px slab. */
export const CEIL = 44;
export const WALL = 16;
export const VIEW_H = SCREEN_H - HUD_H;
export const FLOOR = { R: 0, F4: 1, F3: 2, F2: 3, F1: 4, P: 5 } as const;
export const floorY = (i: number): number => 96 + FLOOR_H * i;
/** Index of the corridor a y coordinate falls in. */
export const floorAt = (y: number): number => Math.max(0, Math.min(FLOORS - 1, Math.ceil((y - 96) / FLOOR_H)));

export type StoreId =
  | 'forever12' | 'radioshock' | 'crookstone' | 'gamestonk' | 'kgb' | 'blockbluster' | 'spenders'
  | 'sambaddy' | 'imagine' | 'hotspy' | 'circuitpity' | 'lockpicker' | 'borderline';
/** Stores one can walk into. */
export type OpenStoreId = Exclude<StoreId, 'blockbluster' | 'circuitpity' | 'borderline'>;
export type Role = 'target' | 'shop' | 'closed';
export type Theme = 'fashion' | 'electronics' | 'toys' | 'food' | 'sports' | 'music' | 'gadgets' | 'novelty' | 'games';
export interface StoreDef { id: StoreId; name: string; floor: number; x: number; role: Role; theme?: Theme }
export const STORE_W = 80;
const st = (id: StoreId, name: string, floor: number, x: number, role: Role, theme?: Theme): StoreDef =>
  theme ? { id, name, floor, x, role, theme } : { id, name, floor, x, role };
export const STORES: readonly StoreDef[] = [
  st('forever12', 'FOREVER 12', 1, 32, 'target', 'fashion'),
  st('radioshock', 'RADIOSHOCK', 1, 208, 'target', 'electronics'),
  st('crookstone', 'CROOKSTONE', 1, 352, 'shop', 'gadgets'),
  st('gamestonk', 'GAMESTONK', 1, 512, 'shop', 'games'),
  st('kgb', 'KGB TOYS', 2, 48, 'target', 'toys'),
  st('blockbluster', 'BLOCKBLUSTER VIDEO', 2, 336, 'closed'),
  st('spenders', "SPENDER'S GIFTS", 2, 544, 'shop', 'novelty'),
  st('sambaddy', 'SAM BADDY', 3, 48, 'target', 'music'),
  st('imagine', 'SHARPER IMAGINE', 3, 208, 'shop', 'gadgets'),
  st('hotspy', 'HOT SPY ON A STICK', 3, 336, 'target', 'food'),
  st('circuitpity', 'CIRCUIT PITY', 3, 552, 'closed'),
  st('lockpicker', 'FOOT LOCKPICKER', 4, 48, 'target', 'sports'),
  st('borderline', 'BORDERLINE BOOKS', 4, 256, 'closed'),
];
export const storeDef = (id: StoreId): StoreDef => STORES.find((s) => s.id === id)!;
export const doorX = (s: StoreDef): number => s.x + STORE_W / 2;
export const PACKAGE_COUNT = STORES.filter((s) => s.role === 'target').length;

export interface ShaftDef { name: 'A' | 'B' | 'C'; x: number; top: number; bottom: number; auto: boolean; start: number }
export const SHAFT_W = 32;
export const SHAFTS: readonly ShaftDef[] = [
  { name: 'A', x: 160, top: 0, bottom: 3, auto: false, start: 0 },
  { name: 'B', x: 640, top: 1, bottom: 5, auto: false, start: 3 },
  { name: 'C', x: 448, top: 0, bottom: 4, auto: true, start: 2 },
];
export const serves = (s: ShaftDef, floor: number): boolean => floor >= s.top && floor <= s.bottom;

/** Escalators run diagonally between a bottom landing on the lower floor and a top landing on the upper. */
export interface EscalatorDef { lower: number; upper: number; bottomX: number; topX: number }
export const ESCALATORS: readonly EscalatorDef[] = [
  { lower: 2, upper: 1, bottomX: 232, topX: 304 },
  { lower: 4, upper: 3, bottomX: 584, topX: 512 },
];

export interface LampDef { x: number; floor: number; disco: boolean }
export const LAMPS: readonly LampDef[] = [
  { x: 136, floor: 1, disco: false }, { x: 328, floor: 1, disco: false }, { x: 496, floor: 1, disco: false }, { x: 616, floor: 1, disco: false }, { x: 712, floor: 1, disco: false },
  { x: 144, floor: 2, disco: false }, { x: 320, floor: 2, disco: false }, { x: 432, floor: 2, disco: false }, { x: 632, floor: 2, disco: false },
  { x: 144, floor: 3, disco: true }, { x: 298, floor: 3, disco: true }, { x: 432, floor: 3, disco: true }, { x: 536, floor: 3, disco: true }, { x: 712, floor: 3, disco: true },
  { x: 152, floor: 4, disco: false }, { x: 240, floor: 4, disco: false }, { x: 400, floor: 4, disco: false }, { x: 616, floor: 4, disco: false }, { x: 712, floor: 4, disco: false },
];
export interface Spot { x: number; floor: number }
export const KIOSKS: readonly Spot[] = [{ x: 696, floor: 1 }, { x: 208, floor: 2 }, { x: 320, floor: 3 }, { x: 376, floor: 4 }];
export const BOOTH: Spot = { x: 712, floor: 2 };
export const FOUNTAINS: readonly Spot[] = [{ x: 512, floor: 2 }, { x: 200, floor: 4 }];
export const BENCHES: readonly Spot[] = [
  { x: 612, floor: 1 }, { x: 320, floor: 2 }, { x: 736, floor: 3 }, { x: 408, floor: 4 }, { x: 696, floor: 4 },
];
export const PLANTS: readonly Spot[] = [
  { x: 24, floor: 1 }, { x: 124, floor: 1 }, { x: 736, floor: 1 }, { x: 28, floor: 2 }, { x: 680, floor: 2 }, { x: 28, floor: 3 },
  { x: 688, floor: 3 }, { x: 28, floor: 4 }, { x: 352, floor: 4 }, { x: 736, floor: 4 },
];
export const PILLARS = [40, 200, 296, 392, 488, 584, 696] as const;
/** The getaway station wagon on P. */
export const WAGON = { x: 120, w: 56 };
export const ZIP = { x0: 26, y0: 14, x1: 122, y1: 62, dropX: 112, postX: 124 };

/** Floor-to-floor links; used to prove that every floor can be reached. */
export function reachableFloors(from = 0): Set<number> {
  const seen = new Set([from]);
  const todo = [from];
  while (todo.length) {
    const f = todo.pop()!;
    const next: number[] = [];
    for (const s of SHAFTS) if (serves(s, f)) for (let j = s.top; j <= s.bottom; j++) next.push(j);
    for (const e of ESCALATORS) {
      if (e.lower === f) next.push(e.upper);
      if (e.upper === f) next.push(e.lower);
    }
    for (const n of next) if (!seen.has(n)) { seen.add(n); todo.push(n); }
  }
  return seen;
}
/** Shaft whose opening on this floor contains x (inset narrows the opening on both sides). */
export function openingAt(floor: number, x: number, inset = 0): number {
  return SHAFTS.findIndex((s) => serves(s, floor) && x >= s.x + inset && x < s.x + SHAFT_W - inset);
}
