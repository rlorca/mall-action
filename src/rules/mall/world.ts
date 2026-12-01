// Geometry queries about the mall: where the ground is, what a shaft opening
// currently looks like, and where non-player characters may walk.
import { BODY_HALF, CAR_H, CAR_HALF, SHAFT_HEADROOM, floorY, FLOOR_H, ROOF } from '../../core/constants';
import { LEVEL_MAX_X, LEVEL_MIN_X, SHAFTS, type ShaftDef, type ShaftId } from '../../data/mall';
import type { Car, MallState } from '../types';

export const shaftDef = (id: ShaftId): ShaftDef => SHAFTS.find((s) => s.id === id)!;
export const carOf = (m: MallState, id: ShaftId): Car => m.cars.find((c) => c.id === id)!;

export const serves = (s: ShaftDef, floor: number): boolean => floor >= s.bottom && floor <= s.top;

/** Height of the ceiling at the top of a shaft. */
export const shaftCeiling = (s: ShaftDef): number => floorY(s.top) + CAR_H + SHAFT_HEADROOM;

/** The shaft whose opening on this floor contains x, if any. */
export function shaftAt(x: number, floor: number): ShaftDef | null {
  for (const s of SHAFTS) {
    if (serves(s, floor) && Math.abs(x - s.x) < CAR_HALF) return s;
  }
  return null;
}

/**
 * What an opening looks like from a floor:
 *  level   - the car is parked here with its doors open
 *  grate   - the car is above: the opening is covered by a grate
 *  roof    - the car roof sits within a step of the floor
 *  pit     - open shaft
 *  blocked - the car (doors shut, or its body) is in the way
 */
export type Opening = 'level' | 'grate' | 'roof' | 'pit' | 'blocked';

export function openingState(car: Car, floor: number): Opening {
  const dy = car.y - floorY(floor);
  if (Math.abs(dy) < 0.04) return car.moving ? 'blocked' : 'level';
  if (dy > 0) return 'grate';
  const roof = dy + CAR_H;
  if (roof > 0.35) return 'blocked';
  if (roof >= -0.35) return 'roof';
  return 'pit';
}

/** Can a walking character stand at x on this floor (spies, cop)? */
export function walkable(m: MallState, x: number, floor: number): boolean {
  if (x < LEVEL_MIN_X || x > LEVEL_MAX_X) return false;
  const s = shaftAt(x, floor);
  if (!s) return true;
  const state = openingState(carOf(m, s.id), floor);
  return state === 'grate' || state === 'level';
}

/** Nearest floor index for a feet height. */
export const floorAt = (y: number): number =>
  Math.max(0, Math.min(ROOF, Math.round(y / FLOOR_H)));

/** Floor a character at height y is standing on or falling toward. */
export const floorBelow = (y: number): number =>
  Math.max(0, Math.min(ROOF, Math.floor((y + 0.2) / FLOOR_H)));

export interface Segment {
  lo: number;
  hi: number;
}

/** The stretches of floor between the shaft openings that serve it. */
export function floorSegments(floor: number): Segment[] {
  const cuts = SHAFTS.filter((s) => serves(s, floor)).map((s) => s.x).sort((a, b) => a - b);
  const out: Segment[] = [];
  let lo = 0;
  for (const x of cuts) {
    out.push({ lo, hi: x - CAR_HALF });
    lo = x + CAR_HALF;
  }
  out.push({ lo, hi: 48 });
  return out;
}

export const segmentAt = (x: number, floor: number): Segment =>
  floorSegments(floor).find((s) => x >= s.lo - BODY_HALF && x <= s.hi + BODY_HALF)
  ?? { lo: LEVEL_MIN_X, hi: LEVEL_MAX_X };
