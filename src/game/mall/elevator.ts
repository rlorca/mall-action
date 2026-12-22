/**
 * Elevator cars. A car is a platform in a shaft. From a given floor its opening is:
 *   car     - stopped here, doors open: walk in
 *   grate   - the car is above: stand on the grate (and beware of being crushed)
 *   pit     - the car is below: fall in
 *   blocked - the car body is passing this floor: a wall
 */
import { chance, int } from '../../core/rng';
import type { Pad } from '../../core/input';
import { addBubble, showBanner, shake } from '../fx';
import { sfx } from '../common';
import { ELEVATOR_LINES, FLOOR_BANNERS } from '../copy';
import { difficulty } from '../difficulty';
import { CAR_H, FLOOR_Y, nearestFloor, SHAFT_IDS, SHAFT_W, SHAFTS } from './layout';
import { hurtPlayer } from './hurt';
import { killSpy, makeSpy } from './spies';
import type { Car, Game, Level, ShaftId } from '../types';

export const AUTO_WAIT = 120;
export const PLAYER_HEIGHT = 22;
/** How close (from the car floor to the floor below) before a descending car hits a head. */
export const CRUSH_GAP = 20;

export type Opening = 'car' | 'grate' | 'pit' | 'blocked';

export function shaftCenter(id: ShaftId): number {
  return SHAFTS[id].x + SHAFT_W / 2;
}

export function serves(id: ShaftId, floor: number): boolean {
  return floor >= SHAFTS[id].top && floor <= SHAFTS[id].bottom;
}

/** The shaft opening on `floor` that a point at `x` is standing in. */
export function shaftAt(floor: number, x: number): ShaftId | null {
  for (const id of SHAFT_IDS) {
    const s = SHAFTS[id];
    if (serves(id, floor) && x > s.x + 2 && x < s.x + SHAFT_W - 2) return id;
  }
  return null;
}

export function classify(car: Car, floor: number): Opening {
  const fy = FLOOR_Y[floor]!;
  if (!car.moving && car.y === fy) return 'car';
  if (car.y <= fy - CAR_H) return 'grate';
  if (car.y >= fy + CAR_H) return 'pit';
  return 'blocked';
}

export function supportAt(L: Level, floor: number, x: number): { kind: 'floor' | Opening; shaft: ShaftId | null } {
  const shaft = shaftAt(floor, x);
  if (!shaft) return { kind: 'floor', shaft: null };
  return { kind: classify(L.cars[shaft], floor), shaft };
}

/** Send a car to a floor. A car with the player inside ignores calls. */
export function callCar(game: Game, L: Level, id: ShaftId, floor: number): boolean {
  const car = L.cars[id];
  if (!serves(id, floor) || L.player.car === id) return false;
  if (!car.moving && car.y === FLOOR_Y[floor]) return false;
  if (car.calledTo === floor) return true;
  car.calledTo = floor;
  car.target = floor;
  car.wait = 0;
  sfx(game, 'tick');
  return true;
}

/** The next floor a released car glides on to. */
export function nextStop(car: Car, dir: 1 | -1): number {
  const s = SHAFTS[car.id];
  if (dir < 0) {
    for (let f = s.bottom; f >= s.top; f--) if (FLOOR_Y[f]! <= car.y) return f;
    return s.top;
  }
  for (let f = s.top; f <= s.bottom; f++) if (FLOOR_Y[f]! >= car.y) return f;
  return s.bottom;
}

function playerInside(L: Level, car: Car): boolean {
  return L.player.car === car.id && L.player.state !== 'dying';
}

/** Is the player jumping about inside this car's opening? */
function playerHopping(L: Level, car: Car): boolean {
  const p = L.player;
  return p.state === 'air' && shaftAt(p.floor, p.x) === car.id && Math.abs(car.y - FLOOR_Y[p.floor]!) < 1;
}

function stop(game: Game, L: Level, car: Car): void {
  car.moving = false;
  car.target = null;
  car.wait = 0;
  const floor = nearestFloor(car.y);
  const p = L.player;
  const inside = playerInside(L, car);
  if (car.calledTo === floor) {
    // A called car picks the caller up.
    if (p.state === 'ground' && !p.roof && p.floor === floor && shaftAt(floor, p.x) === car.id) p.car = car.id;
  }
  car.calledTo = null;
  const near = inside || (Math.abs(floor - p.floor) <= 1 && Math.abs(shaftCenter(car.id) - p.x) < 180);
  if (near) sfx(game, 'ding');
  if (inside) showBanner(game.fx, [FLOOR_BANNERS[floor]!], 100);
  else if (floor === p.floor && !L.arrival && p.state !== 'dying') maybeSpyFromCar(game, L, car, floor);
}

/** Now and then a spy steps out of a car that stops nearby. */
function maybeSpyFromCar(game: Game, L: Level, car: Car, floor: number): void {
  const dist = Math.abs(shaftCenter(car.id) - L.player.x);
  const cap = difficulty(game.run!.loop, L.alarm, game.run!.blackFriday).spyCap;
  if (dist < 48 || dist > 180 || L.spies.length >= cap || !chance(game.rng, 0.2)) return;
  if (L.player.roof === car.id) return;
  const spy = makeSpy(L, shaftCenter(car.id), floor);
  spy.dir = L.player.x < spy.x ? -1 : 1;
  L.spies.push(spy);
  const line = ELEVATOR_LINES[int(game.rng, ELEVATOR_LINES.length)]!;
  addBubble(game.fx, line, spy.x, FLOOR_Y[floor]! - 30, { type: 'spy', id: spy.id });
}

function depart(car: Car, floor: number): void {
  car.target = floor;
  car.wait = 0;
}

function stepCar(game: Game, L: Level, car: Car, pad: Pad): void {
  const s = SHAFTS[car.id];
  const topY = FLOOR_Y[s.top]!;
  const botY = FLOOR_Y[s.bottom]!;
  const prevY = car.y;
  // Remembered before arriving clears it: a called car never crushes its caller.
  const calledTo = car.calledTo;
  const inside = playerInside(L, car) && L.player.frozen === 0;
  const drive: -1 | 0 | 1 = pad.held.up ? -1 : pad.held.down ? 1 : 0;
  let driven = false;

  if (inside && !s.auto) {
    const canMove = (drive < 0 && car.y > topY) || (drive > 0 && car.y < botY);
    if (drive !== 0 && canMove) {
      car.y += drive;
      car.dir = drive;
      car.moving = true;
      car.target = null;
      car.calledTo = null;
      driven = true;
      if (car.y === (drive < 0 ? topY : botY)) stop(game, L, car);
    } else if (car.moving && car.target === null) {
      car.target = nextStop(car, car.dir);
    }
  }

  // The automatic car only leaves with a passenger who presses a button.
  if (inside && s.auto && !car.moving && car.target === null) {
    const dir = pad.pressed.up ? -1 : pad.pressed.down ? 1 : 0;
    if (dir !== 0) {
      const here = nearestFloor(car.y);
      const choices: number[] = [];
      for (let f = s.top; f <= s.bottom; f++) if (dir < 0 ? f < here : f > here) choices.push(f);
      if (choices.length) depart(car, choices[int(game.rng, choices.length)]!);
    }
  }

  if (!driven && car.target !== null) {
    const ty = FLOOR_Y[car.target]!;
    if (car.y !== ty) {
      car.dir = ty > car.y ? 1 : -1;
      car.y += car.dir;
      car.moving = true;
    }
    if (car.y === ty) stop(game, L, car);
  }

  if (s.auto && !car.moving && car.target === null) {
    if (playerInside(L, car) || playerHopping(L, car)) car.wait = 0;
    else if (++car.wait >= AUTO_WAIT) {
      const here = nearestFloor(car.y);
      const choices: number[] = [];
      for (let f = s.top; f <= s.bottom; f++) if (f !== here) choices.push(f);
      depart(car, choices[int(game.rng, choices.length)]!);
    }
  }

  crush(game, L, car, prevY, calledTo);
}

/** Anyone on a grate under a descending car, or on the roof at the top of the shaft. */
function crush(game: Game, L: Level, car: Car, prevY: number, calledTo: number | null): void {
  if (car.y === prevY) return;
  const s = SHAFTS[car.id];
  const p = L.player;
  if (car.y > prevY) {
    for (let floor = s.top; floor <= s.bottom; floor++) {
      const fy = FLOOR_Y[floor]!;
      if (car.y < fy - CRUSH_GAP || car.y > fy) continue;
      const underneath = p.state !== 'dying' && !p.car && !p.roof && p.floor === floor
        && (p.state === 'ground' || p.state === 'air') && shaftAt(floor, p.x) === car.id && p.y > car.y - CAR_H;
      if (underneath && calledTo !== floor) {
        hurtPlayer(game, 'crush');
        sfx(game, 'crush');
      }
      for (const spy of L.spies) {
        if (spy.floor === floor && spy.state !== 'die' && shaftAt(floor, spy.x) === car.id) {
          killSpy(game, L, spy, 'crush');
          sfx(game, 'crush');
          shake(game.fx, 14);
        }
      }
    }
  } else if (p.roof === car.id && p.state !== 'dying' && car.y - CAR_H - PLAYER_HEIGHT < FLOOR_Y[s.top]! - CAR_H - 12) {
    hurtPlayer(game, 'crush');
    sfx(game, 'crush');
  }
}

export function stepCars(game: Game, L: Level, pad: Pad): void {
  for (const id of SHAFT_IDS) {
    const car = L.cars[id];
    stepCar(game, L, car, pad);
    const p = L.player;
    if (p.state !== 'dying') {
      if (p.car === id) p.y = car.y;
      if (p.roof === id && p.state === 'ground') p.y = car.y - CAR_H;
      if (p.car === id || p.roof === id) p.floor = nearestFloor(p.y);
    }
  }
  const aboard = L.player.car ?? L.player.roof;
  if (!aboard) L.player.riding = false;
  else if (L.cars[aboard].moving) L.player.riding = true;
}
