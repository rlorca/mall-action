// Elevator cars. Manual cars move while a direction is held and glide on to the
// next floor when it is released. The automatic car roams on its own, but never
// sets off by itself while someone is standing inside it.
import { AUTO_ANSWER_WAIT, AUTO_WAIT, CAR_SPEED, FLOOR_H, floorY } from '../../core/constants';
import { int } from '../../core/rng';
import { SHAFTS, type ShaftDef, type ShaftId } from '../../data/mall';
import { emit } from '../messages';
import type { Car, Game } from '../types';
import { carOf, serves, shaftDef } from './world';

export const createCars = (): Car[] =>
  SHAFTS.map((s) => ({
    id: s.id, y: floorY(s.start), moving: false, dir: 0, call: null, target: null, wait: AUTO_WAIT,
  }));

/** What the agent, riding inside a car, is asking of it this frame. */
export interface Drive {
  shaft: ShaftId;
  dir: -1 | 0 | 1;
  pressed: boolean;
}

export interface CarStop {
  car: Car;
  floor: number;
  ridden: boolean;
  /** The stop answered a summons. */
  answered: boolean;
}

export interface CarMotion {
  /** Height of each car before it moved this frame. */
  before: Record<ShaftId, number>;
  stops: CarStop[];
}

/** Pause between floors while a rider keeps holding a direction on the auto car. */
const AUTO_RIDER_PAUSE = 24;

const nearestFloor = (car: Car): number => Math.round(car.y / FLOOR_H);

function start(car: Car, dir: -1 | 1): void {
  car.moving = true;
  car.dir = dir;
}

/** The floor level the car passes (or reaches) moving from y to next. */
function crossed(y: number, next: number, dir: -1 | 1): number | null {
  const eps = 1e-6;
  const floor = dir > 0 ? Math.floor((next + eps) / FLOOR_H) : Math.ceil((next - eps) / FLOOR_H);
  const level = floorY(floor);
  const passed = dir > 0 ? level > y + eps : level < y - eps;
  // `+ 0` turns the -0 that Math.ceil can produce into 0.
  return passed ? floor + 0 : null;
}

function stop(g: Game, car: Car, floor: number, ridden: boolean, stops: CarStop[]): void {
  const answered = car.call === floor;
  car.y = floorY(floor);
  car.moving = false;
  car.dir = 0;
  if (answered) car.call = null;
  car.target = null;
  stops.push({ car, floor, ridden, answered });
  // Exactly one ding per stop, heard if it is anywhere near the agent.
  const a = g.mall.agent;
  const near = ridden || (Math.abs(a.y - car.y) <= FLOOR_H * 1.2 && Math.abs(a.x - shaftDef(car.id).x) <= 12);
  if (near) emit(g, 'ding');
}

const dirTo = (car: Car, floor: number): -1 | 1 => (floorY(floor) > car.y ? 1 : -1);

function stepManual(g: Game, car: Car, def: ShaftDef, drive: Drive | null, stops: CarStop[]): void {
  const want = drive?.dir ?? 0;
  if (drive) {
    car.call = null;
    if (!car.moving) {
      if (want !== 0 && serves(def, nearestFloor(car) + want)) start(car, want);
    } else if (want !== 0 && want !== car.dir) {
      car.dir = want;
    }
  } else if (car.call !== null) {
    if (Math.abs(car.y - floorY(car.call)) < 1e-6) {
      if (car.moving) stop(g, car, car.call, false, stops);
      car.call = null;
    } else {
      start(car, dirTo(car, car.call));
    }
  }
  if (!car.moving) return;
  const dir = car.dir as -1 | 1;
  const next = car.y + dir * CAR_SPEED;
  const floor = crossed(car.y, next, dir);
  if (floor !== null) {
    const end = dir > 0 ? def.top : def.bottom;
    const stopHere = floor === end
      || (drive ? drive.dir !== dir : car.call === null || car.call === floor);
    if (stopHere) {
      stop(g, car, floor, drive !== null, stops);
      return;
    }
  }
  car.y = next;
}

function stepAuto(
  g: Game, car: Car, def: ShaftDef, drive: Drive | null, occupied: boolean, stops: CarStop[],
): void {
  if (drive) car.call = null;
  if (!car.moving) {
    if (drive) {
      // Riders send the car one floor at a time; it never leaves on its own.
      if (car.wait > 0) car.wait--;
      const floor = nearestFloor(car);
      if (drive.dir !== 0 && (drive.pressed || car.wait <= 0) && serves(def, floor + drive.dir)) {
        car.target = floor + drive.dir;
        start(car, drive.dir);
      }
    } else if (car.call !== null && Math.abs(car.y - floorY(car.call)) < 1e-6) {
      car.call = null;
      car.wait = AUTO_ANSWER_WAIT;
    } else if (occupied) {
      // Not even a summons moves it with someone standing inside.
      car.wait = AUTO_WAIT;
    } else if (car.call !== null) {
      car.target = car.call;
      start(car, dirTo(car, car.call));
    } else if (--car.wait <= 0) {
      const here = nearestFloor(car);
      let floor = int(g.rng, def.bottom, def.top - 1);
      if (floor >= here) floor++;
      car.target = floor;
      start(car, dirTo(car, floor));
    }
  }
  if (!car.moving) return;
  if (!drive && car.call !== null && car.target !== car.call) {
    car.target = car.call;
    if (Math.abs(car.y - floorY(car.call)) > 1e-6) car.dir = dirTo(car, car.call);
  }
  const dir = car.dir as -1 | 1;
  const next = car.y + dir * CAR_SPEED;
  const floor = crossed(car.y, next, dir);
  if (floor !== null && (floor === car.target || floor === (dir > 0 ? def.top : def.bottom))) {
    const answered = car.call === floor;
    stop(g, car, floor, drive !== null, stops);
    car.wait = drive ? AUTO_RIDER_PAUSE : answered ? AUTO_ANSWER_WAIT : AUTO_WAIT;
    return;
  }

  car.y = next;
}

export function stepCars(g: Game, drive: Drive | null): CarMotion {
  const m = g.mall;
  const motion: CarMotion = { before: { A: 0, B: 0, C: 0 }, stops: [] };
  for (const car of m.cars) {
    motion.before[car.id] = car.y;
    const def = shaftDef(car.id);
    const rider = drive?.shaft === car.id ? drive : null;
    if (def.mode === 'manual') {
      stepManual(g, car, def, rider, motion.stops);
    } else {
      const occupied = m.spies.some((s) => s.inCar === car.id && s.state !== 'die');
      stepAuto(g, car, def, rider, occupied, motion.stops);
    }
  }
  return motion;
}

/** Summon a car to a floor. Ignored while the agent is riding that car. */
export function callCar(g: Game, id: ShaftId, floor: number): boolean {
  const car = carOf(g.mall, id);
  const def = shaftDef(id);
  const a = g.mall.agent;
  if (!serves(def, floor) || a.inCar === id) return false;
  if (!car.moving && Math.abs(car.y - floorY(floor)) < 1e-6) return false;
  car.call = floor;
  return true;
}
