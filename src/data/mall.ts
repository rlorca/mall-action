// The mall's layout. X runs 0..48, floors are 3 units apart (P=0 .. R=5).
import { LEVEL_W } from '../core/constants';

export type ShaftId = 'A' | 'B' | 'C';

export interface ShaftDef {
  id: ShaftId;
  x: number;
  bottom: number;
  top: number;
  mode: 'manual' | 'auto';
  /** Floor the car waits at when a level starts. */
  start: number;
}

export const SHAFTS: readonly ShaftDef[] = [
  { id: 'A', x: 14, bottom: 2, top: 5, mode: 'manual', start: 5 },
  { id: 'C', x: 27, bottom: 1, top: 5, mode: 'auto', start: 3 },
  { id: 'B', x: 40, bottom: 0, top: 4, mode: 'manual', start: 2 },
];

export interface EscalatorDef {
  id: string;
  bottom: number;
  top: number;
  /** X of the bottom and top landings. */
  xb: number;
  xt: number;
}

export const ESCALATORS: readonly EscalatorDef[] = [
  { id: 'upper', bottom: 3, top: 4, xb: 17.6, xt: 22 },
  { id: 'lower', bottom: 1, top: 2, xb: 30, xt: 34.4 },
];

export type StoreId =
  | 'forever' | 'radio' | 'crook' | 'gamestonk' | 'kgb' | 'blockbluster' | 'spenders'
  | 'sambaddy' | 'sharper' | 'hotspy' | 'circuit' | 'footlock' | 'borderline';

export type Role = 'target' | 'shop' | 'closed';

export interface StorefrontDef {
  id: StoreId;
  name: string;
  floor: number;
  x: number;
  role: Role;
}

export const STOREFRONT_W = 4.8;

export const STOREFRONTS: readonly StorefrontDef[] = [
  { id: 'forever', name: 'FOREVER 12', floor: 4, x: 3.2, role: 'target' },
  { id: 'radio', name: 'RADIOSHOCK', floor: 4, x: 9, role: 'target' },
  { id: 'crook', name: 'CROOKSTONE', floor: 4, x: 31, role: 'shop' },
  { id: 'gamestonk', name: 'GAMESTONK', floor: 4, x: 36.2, role: 'shop' },
  { id: 'kgb', name: 'KGB TOYS', floor: 3, x: 3.2, role: 'target' },
  { id: 'spenders', name: "SPENDER'S GIFTS", floor: 3, x: 9, role: 'shop' },
  { id: 'blockbluster', name: 'BLOCKBLUSTER VIDEO', floor: 3, x: 31, role: 'closed' },
  { id: 'sambaddy', name: 'SAM BADDY', floor: 2, x: 3.2, role: 'target' },
  { id: 'sharper', name: 'SHARPER IMAGINE', floor: 2, x: 9, role: 'shop' },
  { id: 'hotspy', name: 'HOT SPY ON A STICK', floor: 2, x: 19, role: 'target' },
  { id: 'circuit', name: 'CIRCUIT PITY', floor: 2, x: 44.5, role: 'closed' },
  { id: 'footlock', name: 'FOOT LOCKPICKER', floor: 1, x: 5.5, role: 'target' },
  { id: 'borderline', name: 'BORDERLINE BOOKS', floor: 1, x: 13.5, role: 'closed' },
];

export const storefront = (id: StoreId): StorefrontDef => {
  const def = STOREFRONTS.find((s) => s.id === id);
  if (!def) throw new Error(`unknown store ${id}`);
  return def;
};

export const TARGET_STORES = STOREFRONTS.filter((s) => s.role === 'target').map((s) => s.id);
export const OPEN_STORES = STOREFRONTS.filter((s) => s.role !== 'closed').map((s) => s.id);

export interface Spot {
  floor: number;
  x: number;
}

export const KIOSKS: readonly Spot[] = [
  { floor: 4, x: 43.6 },
  { floor: 3, x: 43.3 },
  { floor: 2, x: 24 },
  { floor: 1, x: 23.8 },
];

export const PHOTO_BOOTH: Spot = { floor: 3, x: 23.6 };

export const FOUNTAINS: readonly Spot[] = [
  { floor: 3, x: 36 },
  { floor: 1, x: 20.5 },
];

export const GETAWAY_CAR: Spot = { floor: 0, x: 8 };

export interface LampDef extends Spot {
  kind: 'lamp' | 'disco';
}

/** Lamps hang in corridor gaps, clear of every store sign. */
export const LAMPS: readonly LampDef[] = [
  { floor: 4, x: 12.25, kind: 'lamp' },
  { floor: 4, x: 24.2, kind: 'lamp' },
  { floor: 3, x: 12.25, kind: 'lamp' },
  { floor: 3, x: 40.9 + 0.7, kind: 'lamp' },
  { floor: 2, x: 12.25, kind: 'disco' },
  { floor: 2, x: 22.3, kind: 'disco' },
  { floor: 2, x: 36.2, kind: 'disco' },
  { floor: 1, x: 18, kind: 'lamp' },
  { floor: 1, x: 44.8, kind: 'lamp' },
];

export const BENCHES: readonly Spot[] = [
  { floor: 4, x: 24.2 }, { floor: 4, x: 46 }, { floor: 3, x: 45.8 }, { floor: 2, x: 37.4 }, { floor: 1, x: 44.6 },
];

export const PLANTS: readonly Spot[] = [
  { floor: 4, x: 0.4 }, { floor: 4, x: 25.4 }, { floor: 4, x: 47.4 }, { floor: 3, x: 0.4 }, { floor: 3, x: 47.4 },
  { floor: 2, x: 0.4 }, { floor: 2, x: 25.3 }, { floor: 1, x: 9.6 }, { floor: 1, x: 47.2 }, { floor: 4, x: 41.7 },
];

export const PILLARS: readonly number[] = [2, 14, 20, 26, 32, 46];

/** The janitor's beat on 1F, and the walkers' stretches on 2F. */
export const JANITOR_BEAT = { floor: 1, lo: 29.6, hi: 37.4 };
export const WALKER_BEATS = [
  { floor: 2, lo: 3, hi: 11 },
  { floor: 2, lo: 29.5, hi: 37 },
];

/** The zip line from the skyscraper to the anchor post on the roof. */
export const ZIPLINE = {
  fromX: 1.4,
  fromY: 5 * 3 + 4.8,
  postX: 7.2,
  postY: 5 * 3 + 2.1,
  releaseX: 6.1,
};

export const LEVEL_MIN_X = 0.4;
export const LEVEL_MAX_X = LEVEL_W - 0.4;
