import { CEIL, SHAFTS, SHAFT_W, floorY, serves } from './layout';
import type { Rng } from '../core/rng';

/** An elevator car. `y` is the car's floor, so it is level with floor i when y === floorY(i). */
export interface Car { y: number; dir: -1 | 0 | 1; target: number; called: boolean; wait: number }
export type OpeningState = 'here' | 'grate' | 'pit' | 'partial';
export const CAR_WAIT = 120;

export const newCars = (): Car[] =>
  SHAFTS.map((s) => ({ y: floorY(s.start), dir: 0, target: s.start, called: false, wait: CAR_WAIT }));

export const carFloor = (c: Car): number => Math.round((c.y - 96) / 48);

/** What somebody at this floor's opening of a shaft would find. */
export function opening(c: Car, floor: number): OpeningState {
  const d = c.y - floorY(floor);
  if (Math.abs(d) < 1) return 'here';
  if (d < 0) return d > -CEIL ? 'partial' : 'grate';
  return d < CEIL ? 'partial' : 'pit';
}
/** Sends a car to a floor on somebody's behalf. */
export function callCar(c: Car, shaft: number, floor: number): boolean {
  if (!serves(SHAFTS[shaft]!, floor) || opening(c, floor) === 'here') return false;
  c.called = true;
  c.target = floor;
  c.dir = floorY(floor) < c.y ? -1 : 1;
  return true;
}
export interface CarInput {
  /** -1 up, 1 down, 0 released: only while the player stands inside. */
  drive: -1 | 0 | 1;
  playerInside: boolean;
  /** Anyone at all inside: the automatic car waits for them. */
  occupied: boolean;
}
/** Advances one car by a frame. Returns true on the single frame it comes to a stop. */
export function stepCar(c: Car, shaft: number, rng: Rng, io: CarInput): boolean {
  const s = SHAFTS[shaft]!;
  if (c.dir === 0) {
    const here = carFloor(c);
    if (io.playerInside) {
      const next = here + io.drive;
      if (io.drive === 0 || !serves(s, next)) return false;
      c.dir = io.drive;
      c.target = next;
      c.called = false;
    } else if (s.auto && !io.occupied) {
      if (--c.wait > 0) return false;
      const others: number[] = [];
      for (let f = s.top; f <= s.bottom; f++) if (f !== here) others.push(f);
      c.target = rng.pick(others);
      c.dir = c.target < here ? -1 : 1;
    } else return false;
  }
  c.y += c.dir;
  const level = (c.y - 96) / 48;
  if (!Number.isInteger(level)) return false;
  if (io.playerInside && !c.called) {
    // Released (or reversed) between floors: glide on to this one. Still held: carry on past it.
    if (io.drive === c.dir && serves(s, level + c.dir)) return false;
  } else if (level !== c.target) return false;
  c.dir = 0;
  c.called = false;
  c.target = level;
  c.wait = CAR_WAIT;
  return true;
}
export const inColumn = (shaft: number, x: number, inset = 0): boolean =>
  x >= SHAFTS[shaft]!.x + inset && x < SHAFTS[shaft]!.x + SHAFT_W - inset;

export interface Ground { y: number; kind: 'floor' | 'grate' | 'car' | 'roof'; shaft: number }
/** Feet closer than this to a surface count as standing on it: lets people step off a car's roof. */
export const STEP_UP = 6;
/** How far past the lip the centre of a body must be before it falls in. */
export const LIP = 4;

/** The first thing below (or level with) feet at x, y. */
export function groundBelow(cars: readonly Car[], x: number, y: number): Ground {
  for (let i = 0; i < SHAFTS.length; i++) {
    const s = SHAFTS[i]!;
    if (!inColumn(i, x, LIP) || y > floorY(s.bottom) + STEP_UP || y < floorY(s.top) - CEIL) continue;
    const c = cars[i]!;
    let best: Ground = { y: floorY(s.bottom), kind: 'grate', shaft: i };
    for (let f = s.bottom; f >= s.top; f--)
      if (floorY(f) >= y - STEP_UP && c.y < floorY(f)) best = { y: floorY(f), kind: 'grate', shaft: i };
    const roof = c.y - CEIL;
    if (y <= roof + STEP_UP) {
      if (roof < best.y || best.y === floorY(s.bottom)) best = { y: roof, kind: 'roof', shaft: i };
    } else if (y <= c.y + STEP_UP && c.y <= best.y) best = { y: c.y, kind: 'car', shaft: i };
    return best;
  }
  let f = 0;
  while (f < 5 && floorY(f) < y - STEP_UP) f++;
  return { y: floorY(f), kind: 'floor', shaft: -1 };
}
