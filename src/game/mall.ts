/**
 * Mall (side-scrolling cross-section) rules: physics, elevators, escalators, spies, NPCs, lights,
 * coins, kiosks, photo booth, alarm, PA, exit. Pure: mutates GameState, emits events, no rendering.
 */
import { Btn, isHeld, isPressed, type PadFrame } from '../core/input';
import { ELEVATOR_LINES, FLOOR_BANNERS, LAST_WORDS, PA_LINES, TEXT } from './copy';
import {
  ANCHOR_X, CAR_H, ESCALATORS, FLOOR0_Y, FOUNTAINS, JANITOR, KIOSKS, LEVEL_W, NUM_PACKAGES, PARKING, PHOTO_BOOTH,
  SHAFTS, STORES, WAGON, WET_W, ZIP_END, ZIP_START, doorX, floorAt, floorY, shaftOpeningsOn, shaftServes,
  type ShaftDef, type StoreDef, type StoreId,
} from './layout';
import {
  BASE, POINTS, POWER_NAMES, addScore, applyPower as import_applyPower, banner, bubble, difficulty, jumpVelocity, losePowerOnDeath, maxBullets, popup, sfx, shake,
  shotCooldown, walkSpeed,
} from './rules';
import { FOOD, NON_FOOD, type Body, type Car, type GameState, type LevelState, type MallSpy, type SupportKind } from './types';

export const GRAVITY = 0.25;
export const MAX_FALL = 6;
export const PLAYER_H = 24;
export const DUCK_H = 14;
export const HALF_W = 5;
/** A landing more than this far below the take-off/apex kills (more than one floor). */
export const FATAL_FALL = 56;
export const STEP_UP = 8;
export const RESPAWN_FRAMES = 100;
export const INVULN_FRAMES = 120;
export const AUTO_CALL_FRAMES = 30;
export const AUTO_CAR_WAIT = 120;
export const CAR_SPEED = 1;
export const ESC_FRAMES = 64;
export const SPY_DEATH_FRAMES = 24;
export const BOOTH_FRAMES = 300;
export const KIOSK_COOLDOWN = 20 * 60;
export const FOUNTAIN_COOLDOWN = 15 * 60;
export const COP_CHASE = 10 * 60;
export const COP_FREEZE = 3 * 60;
export const WET_FRAMES = 10 * 60;
export const DARK_FRAMES = 120;
export const SELFIE_FRAMES = 150;
/** spies only open fire from on screen */
export const SPY_SHOOT_RANGE = 112;

const MALL = 'mall' as const;

// =====================================================================================
// surfaces & bodies
// =====================================================================================

export interface Surface {
  y: number;
  kind: Exclude<SupportKind, null>;
  car: number;
}

export function shaftIndexAt(x: number): number {
  return SHAFTS.findIndex((s) => x >= s.x && x < s.x + s.w);
}

/** Every surface an actor whose centre is at x could stand on, at any height. */
export function surfacesAt(level: LevelState, x: number): Surface[] {
  const out: Surface[] = [];
  if (x < 0 || x > LEVEL_W) return out;
  const si = shaftIndexAt(x);
  for (let f = 0; f < 6; f++) {
    const s = si >= 0 ? SHAFTS[si] : undefined;
    if (s && shaftServes(s, f)) continue; // opening handled below
    out.push({ y: floorY(f), kind: 'floor', car: -1 });
  }
  if (si >= 0) {
    const s = SHAFTS[si];
    const car = level.cars[si];
    out.push({ y: car.y, kind: 'carFloor', car: si });
    out.push({ y: car.y - CAR_H, kind: 'carRoof', car: si });
    for (let f = s.top; f <= s.bottom; f++) {
      if (floorY(f) > car.y + 0.5) out.push({ y: floorY(f), kind: 'grate', car: si });
    }
  }
  return out;
}

/** Surface the body is standing on right now (within tolerance). */
export function supportAt(level: LevelState, x: number, y: number, tol = 0.6): Surface | undefined {
  let best: Surface | undefined;
  for (const s of surfacesAt(level, x)) if (Math.abs(s.y - y) <= tol && (!best || s.y < best.y)) best = s;
  return best;
}

/** First surface crossed while moving down from y0 to y1. */
export function landingBetween(level: LevelState, x: number, y0: number, y1: number): Surface | undefined {
  let best: Surface | undefined;
  for (const s of surfacesAt(level, x)) if (s.y >= y0 - 0.01 && s.y <= y1 && (!best || s.y < best.y)) best = s;
  return best;
}

/** Shaft openings form walls between floors: can the body move horizontally from x to nx at height y? */
export function canMoveX(level: LevelState, x: number, nx: number, y: number): boolean {
  if (nx < 6 || nx > LEVEL_W - 6) return false;
  const si = shaftIndexAt(x);
  const ni = shaftIndexAt(nx);
  if (si >= 0 && ni !== si) {
    // leaving a shaft: only through a floor opening (feet within a step of a served floor)
    const s = SHAFTS[si];
    let ok = false;
    for (let f = s.top; f <= s.bottom; f++) {
      const fy = floorY(f);
      if (y <= fy + 0.6 && y >= fy - STEP_UP) ok = true;
    }
    if (!ok) return false;
  }
  if (ni >= 0 && ni !== si) {
    // entering a shaft from a floor is always possible at floor level
    const s = SHAFTS[ni];
    let ok = false;
    for (let f = s.top; f <= s.bottom; f++) if (Math.abs(y - floorY(f)) <= STEP_UP) ok = true;
    if (!ok) return false;
  }
  // between floors (falling) outside shafts nothing blocks
  return true;
}

function startFall(b: Body): void {
  b.airborne = true;
  b.support = null;
  b.car = -1;
  b.vy = Math.max(b.vy, 0);
  b.fallStartY = b.y;
}

/**
 * Generic vertical physics for a mall body. Returns the fall distance when it landed this step
 * (0 when it did not land), or -1 if it is still airborne.
 */
export function bodyPhysics(level: LevelState, b: Body, stepUp = false): number {
  if (!b.airborne) {
    // carried by a car
    if ((b.support === 'carFloor' || b.support === 'carRoof') && b.car >= 0) b.y += level.cars[b.car].dy;
    const s = supportAt(level, b.x, b.y, 1.1);
    if (s) {
      b.y = s.y;
      b.support = s.kind;
      b.car = s.car;
      return 0;
    }
    if (stepUp) {
      const up = surfacesAt(level, b.x).filter((s2) => s2.y < b.y && s2.y >= b.y - STEP_UP);
      if (up.length) {
        const s2 = up.reduce((a, c) => (c.y > a.y ? c : a));
        b.y = s2.y;
        b.support = s2.kind;
        b.car = s2.car;
        return 0;
      }
    }
    startFall(b);
  }
  // airborne
  const y0 = b.y;
  b.vy = Math.min(MAX_FALL, b.vy + GRAVITY);
  b.y += b.vy;
  if (b.vy < 0) {
    b.fallStartY = Math.min(b.fallStartY, b.y);
    return -1;
  }
  b.fallStartY = Math.min(b.fallStartY, y0);
  const land = landingBetween(level, b.x, y0, b.y);
  if (land) {
    b.y = land.y;
    b.vy = 0;
    b.airborne = false;
    b.support = land.kind;
    b.car = land.car;
    return Math.max(0.0001, land.y - b.fallStartY);
  }
  if (b.y > floorY(PARKING) + 200) return 999; // fell out of the world
  return -1;
}

export function onWet(level: LevelState, x: number, y: number): boolean {
  return level.wet.some((w) => Math.abs(floorY(w.floor) - y) < 1 && x >= w.x0 && x <= w.x1);
}

export function bodyFloor(b: { y: number }): number {
  return floorAt(b.y);
}

function sameLane(y1: number, y2: number): boolean {
  return Math.abs(y1 - y2) < 10;
}

// =====================================================================================
// player helpers
// =====================================================================================

export function playerHeight(g: GameState): number {
  const p = g.level!.player;
  return p.duck ? DUCK_H : PLAYER_H;
}

export function playerVisibleToSpies(g: GameState): boolean {
  const l = g.level!;
  const p = l.player;
  if (g.scene !== 'mall') return false;
  if (l.arrival.phase !== 'done') return false;
  return p.mode === 'normal' || p.mode === 'escalator' || p.mode === 'frozen';
}

export function killPlayer(g: GameState, reason: string, bullet = false): boolean {
  const l = g.level!;
  const p = l.player;
  if (p.mode === 'dead' || p.mode === 'hidden' || p.mode === 'door') return false;
  if (l.arrival.phase !== 'done') return false;
  if (p.invuln > 0 || g.power.invincible > 0) return false;
  if (bullet && g.power.armor) {
    g.power.armor = false;
    sfx(g, 'hurt');
    p.invuln = 30;
    popup(g, MALL, p.x, p.y - 28, 'ARMOR!');
    return false;
  }
  p.mode = 'dead';
  p.t = 0;
  p.vx = 0;
  p.duck = false;
  p.kick = false;
  p.esc = null;
  p.deadReason = reason;
  g.lives--;
  losePowerOnDeath(g.power);
  sfx(g, reason === 'crush' ? 'crush' : 'death');
  if (reason === 'crush' || reason === 'lamp') shake(g, 12);
  return true;
}

function respawnPlayer(g: GameState): void {
  const l = g.level!;
  const p = l.player;
  p.x = l.safe.x;
  p.y = l.safe.y;
  p.vx = 0;
  p.vy = 0;
  p.airborne = false;
  p.support = 'floor';
  p.car = -1;
  p.slide = 0;
  p.mode = 'normal';
  p.duck = false;
  p.kick = false;
  p.invuln = INVULN_FRAMES;
  p.t = 0;
  p.esc = null;
  l.spies = [];
  l.bullets = [];
  l.spawnT = Math.max(l.spawnT, 120);
  g.fx.bubbles = g.fx.bubbles.filter((b) => b.scene !== MALL || b.follow === undefined);
}

/** Called by the continue screen: fresh lives where you fell. */
export function continueHere(g: GameState): void {
  respawnPlayer(g);
}

export function handlePlayerDeathTimer(g: GameState): 'respawn' | 'out' | null {
  const p = g.level!.player;
  if (p.mode !== 'dead') return null;
  p.t++;
  if (p.t < RESPAWN_FRAMES) return null;
  if (g.lives > 0) {
    respawnPlayer(g);
    return 'respawn';
  }
  return 'out';
}

// =====================================================================================
// elevators
// =====================================================================================

export function carAtFloor(car: Car): number {
  for (let f = car.shaft.top; f <= car.shaft.bottom; f++) if (Math.abs(car.y - floorY(f)) < 0.01) return f;
  return -1;
}

function playerInCar(l: LevelState, i: number): boolean {
  const p = l.player;
  return p.mode === 'normal' && !p.airborne && p.support === 'carFloor' && p.car === i;
}

function spyInCar(l: LevelState, i: number): boolean {
  return l.spies.some((s) => s.mode !== 'dead' && !s.airborne && s.support === 'carFloor' && s.car === i);
}

export function callCar(l: LevelState, i: number, floor: number): boolean {
  const car = l.cars[i];
  if (!shaftServes(car.shaft, floor)) return false;
  if (playerInCar(l, i)) return false;
  if (carAtFloor(car) === floor && !car.moving) return false;
  if (car.target === floor && car.calledByPlayer) return false;
  car.target = floor;
  car.calledByPlayer = true;
  car.wait = 0;
  return true;
}

function carStopped(g: GameState, i: number): void {
  const l = g.level!;
  const car = l.cars[i];
  const p = l.player;
  const f = carAtFloor(car);
  car.moving = false;
  car.dir = 0;
  car.target = null;
  car.calledByPlayer = false;
  car.wait = 0;
  const inside = playerInCar(l, i);
  const near =
    g.scene === MALL && Math.abs(car.shaft.x + 12 - p.x) <= 220 && Math.abs(floorAt(p.y) - f) <= 1 && p.mode !== 'dead';
  if (inside || near) sfx(g, 'ding');
  if (inside) {
    banner(g, [FLOOR_BANNERS[f]], 'floor', 100);
  } else if (near && l.arrival.phase === 'done' && f >= 0) {
    // sometimes a spy steps out
    const d = difficulty(g.loop, l.alarm, g.blackFriday);
    const dx = Math.abs(car.shaft.x + 12 - p.x);
    if (dx >= 48 && l.spies.filter((s) => s.mode !== 'dead').length < d.spyCap && g.rng.chance(0.35)) {
      const spy = spawnSpy(g, car.shaft.x + 12, floorY(f), 'carFloor', i);
      spy.mode = 'walk';
      spy.face = p.x < spy.x ? -1 : 1;
      spy.age = 0;
      bubble(g, MALL, spy.x, spy.y - 26, g.rng.pick(ELEVATOR_LINES), 120, spy.id);
    }
  }
}

function nextFloorInDir(car: Car, dir: -1 | 1): number {
  // floors are indexed top (0) to bottom; dir -1 = up = smaller index
  const s = car.shaft;
  if (dir < 0) {
    for (let f = s.bottom; f >= s.top; f--) if (floorY(f) < car.y - 0.01) return f;
    return s.top;
  }
  for (let f = s.top; f <= s.bottom; f++) if (floorY(f) > car.y + 0.01) return f;
  return s.bottom;
}

function updateCars(g: GameState, pad: PadFrame, allowDrive: boolean): void {
  const l = g.level!;
  const rng = g.rng;
  l.cars.forEach((car, i) => {
    const s = car.shaft;
    const y0 = car.y;
    const wasMoving = car.moving;
    const topY = floorY(s.top);
    const botY = floorY(s.bottom);
    const inside = playerInCar(l, i);
    car.driven = false;

    if (inside && allowDrive && l.player.mode === 'normal') {
      const up = isHeld(pad, Btn.Up);
      const down = isHeld(pad, Btn.Down);
      if (up !== down) {
        const dir: -1 | 1 = up ? -1 : 1;
        const canMove = dir < 0 ? car.y > topY + 0.01 : car.y < botY - 0.01;
        if (canMove) {
          car.driven = true;
          car.dir = dir;
          car.moving = true;
          car.target = null;
          car.calledByPlayer = false;
          car.y = Math.max(topY, Math.min(botY, car.y + dir * CAR_SPEED));
        }
      }
    } else if (!car.moving && car.target === null && s.auto) {
      // automatic car: wait ~2 s, then pick a random other floor; never leaves while occupied
      if (inside || spyInCar(l, i)) car.wait = 0;
      else if (++car.wait >= AUTO_CAR_WAIT) {
        const here = carAtFloor(car);
        const options: number[] = [];
        for (let f = s.top; f <= s.bottom; f++) if (f !== here) options.push(f);
        car.target = rng.pick(options);
      }
    }

    if (!car.driven && car.moving && car.target === null) {
      // released (or abandoned) between floors: glide on to the next floor in the same direction
      car.target = carAtFloor(car) >= 0 ? carAtFloor(car) : nextFloorInDir(car, car.dir < 0 ? -1 : 1);
    }
    if (!car.driven && car.target !== null) {
      const ty = floorY(car.target);
      if (Math.abs(car.y - ty) <= CAR_SPEED) {
        car.y = ty;
        car.moving = true; // so the stop below fires
      } else {
        car.dir = ty < car.y ? -1 : 1;
        car.moving = true;
        car.y += car.dir * CAR_SPEED;
      }
    }

    car.dy = car.y - y0;
    const aligned = carAtFloor(car) >= 0;
    if (car.moving && !car.driven && aligned && (car.target === null || Math.abs(car.y - floorY(car.target)) < 0.01)) {
      carStopped(g, i);
    } else if (car.driven && aligned && (car.y <= topY + 0.01 || car.y >= botY - 0.01) && wasMoving && car.dy !== 0) {
      // driven into the end of the shaft: stop exactly once
      carStopped(g, i);
    }
  });
}

/** Crushing: a descending car onto bodies below it; a rising car squashing its roof riders into the shaft top. */
function crushChecks(g: GameState): void {
  const l = g.level!;
  l.cars.forEach((car, i) => {
    if (car.dy === 0) return;
    const s = car.shaft;
    const inShaft = (x: number) => x >= s.x && x < s.x + s.w;
    if (car.dy > 0) {
      // descending: cab floor (car.y) coming down onto heads
      const hits = (b: Body, h: number) =>
        inShaft(b.x) && !(b.support === 'carFloor' && b.car === i) && !(b.support === 'carRoof' && b.car === i) &&
        b.y > car.y + 0.5 && car.y > b.y - h + 0.5;
      const p = l.player;
      if ((p.mode === 'normal' || p.mode === 'frozen') && hits(p, playerHeight(g))) {
        const pickup = car.calledByPlayer && car.target === floorAt(p.y) && Math.abs(p.y - floorY(car.target)) < 1;
        if (!pickup) killPlayer(g, 'crush');
      }
      for (const spy of l.spies) {
        if (spy.mode === 'dead') continue;
        if (hits(spy, spy.mode === 'duck' ? DUCK_H : PLAYER_H)) killSpy(g, spy, 'crush', POINTS.spySpecial);
      }
    } else {
      // rising: roof riders hit the top of the shaft
      const ceiling = floorY(s.top) - 44;
      const p = l.player;
      if (p.mode === 'normal' && !p.airborne && p.support === 'carRoof' && p.car === i && p.y - PLAYER_H < ceiling) {
        killPlayer(g, 'crush');
      }
      for (const spy of l.spies) {
        if (spy.mode !== 'dead' && !spy.airborne && spy.support === 'carRoof' && spy.car === i && spy.y - PLAYER_H < ceiling) {
          killSpy(g, spy, 'crush', POINTS.spySpecial);
        }
      }
    }
  });
}

// =====================================================================================
// player
// =====================================================================================

function nearDoor(p: { x: number; y: number }): StoreDef | undefined {
  const f = floorAt(p.y);
  if (Math.abs(floorY(f) - p.y) > 0.6) return undefined;
  return STORES.find((s) => s.floor === f && Math.abs(doorX(s) - p.x) <= 8);
}

export function storeEnterable(g: GameState, s: StoreDef): boolean {
  if (s.role === 'closed') return false;
  if (s.role === 'target' && g.level!.cleared[s.id]) return false;
  return true;
}

function nearShaftForCall(p: { x: number; y: number }): number {
  const f = floorAt(p.y);
  if (Math.abs(floorY(f) - p.y) > 0.6) return -1;
  return SHAFTS.findIndex((s) => shaftServes(s, f) && p.x >= s.x - 12 && p.x < s.x + s.w + 12);
}

function firePlayer(g: GameState): void {
  const l = g.level!;
  const p = l.player;
  const volleys = new Set(l.bullets.filter((b) => b.owner === 'player').map((b) => b.volley));
  if (volleys.size >= maxBullets(g.power)) return;
  if (p.cooldown > 0) return;
  l.volley++;
  const by = p.y - (p.duck ? 6 : 16);
  const bx = p.x + p.face * 8;
  const vys = g.power.weapon?.kind === 'spread' ? [-0.55, 0, 0.55] : [0];
  for (const vy of vys) l.bullets.push({ x: bx, y: by, vx: 4 * p.face, vy, y0: by, owner: 'player', volley: l.volley, dist: 0 });
  p.cooldown = shotCooldown(g.power);
  p.shootPose = 10;
  sfx(g, 'shot');
  // spies decide (once per volley) whether to duck
  for (const spy of l.spies) {
    if (spy.mode === 'dead' || spy.mode === 'emerge' || spy.lastVolley === l.volley) continue;
    if (!sameLane(spy.y, p.y) || Math.sign(spy.x - p.x) !== p.face) continue;
    spy.lastVolley = l.volley;
    if (g.rng.chance(0.1)) {
      spy.mode = 'duck';
      spy.t = 0;
    }
  }
  // the mall cop doesn't like guns
  const c = l.cop;
  if (c.cooldown <= 0 && c.chase <= 0 && sameLane(floorY(c.floor), p.y) && Math.abs(c.x - p.x) <= 128 && Math.sign(p.x - c.x) === c.dir) {
    c.chase = COP_CHASE;
    c.whistle = 40;
    sfx(g, 'whistle');
    bubble(g, MALL, c.x, floorY(c.floor) - 26, TEXT.copHey, 120, -2);
  }
}

function updatePlayer(g: GameState, pad: PadFrame): void {
  const l = g.level!;
  const p = l.player;
  if (p.invuln > 0) p.invuln--;
  if (p.cooldown > 0) p.cooldown--;
  if (p.shootPose > 0) p.shootPose--;

  switch (p.mode) {
    case 'dead':
      return;
    case 'hidden': {
      p.t++;
      const leave = p.t > 20 && (isPressed(pad, Btn.Left) || isPressed(pad, Btn.Right) || isPressed(pad, Btn.Down));
      if (p.t >= BOOTH_FRAMES || leave) {
        p.mode = 'normal';
        sfx(g, 'door');
        if (!g.photo) {
          g.photo = true;
          g.fx.photoStrip = 180;
          sfx(g, 'camera');
          banner(g, [TEXT.photoStrip], 'item', 120);
        }
      }
      return;
    }
    case 'frozen':
      if (++p.t >= COP_FREEZE) p.mode = 'normal';
      bodyPhysics(l, p);
      return;
    case 'door':
      return;
    case 'escalator': {
      const e = ESCALATORS[p.esc!.id];
      p.esc!.t++;
      const k = Math.min(1, p.esc!.t / ESC_FRAMES);
      const a = p.esc!.up ? k : 1 - k;
      p.x = e.xBottom + (e.xTop - e.xBottom) * a;
      p.y = floorY(e.floorBottom) + (floorY(e.floorTop) - floorY(e.floorBottom)) * a;
      p.walkT++;
      if (isPressed(pad, Btn.A)) firePlayer(g);
      if (k >= 1) {
        p.mode = 'normal';
        p.esc = null;
        p.airborne = false;
        p.support = 'floor';
        p.car = -1;
        p.x += p.face * 2;
      }
      return;
    }
    default:
      break;
  }
  if (p.mode !== 'normal') return;

  const speed = walkSpeed(g.power);
  const left = isHeld(pad, Btn.Left);
  const right = isHeld(pad, Btn.Right);
  const upP = isPressed(pad, Btn.Up);
  const downP = isPressed(pad, Btn.Down);
  const inCarIdx = !p.airborne && p.support === 'carFloor' ? p.car : -1;
  const car = inCarIdx >= 0 ? l.cars[inCarIdx] : undefined;
  const carMoving = car ? carAtFloor(car) < 0 || car.moving : false;

  // shooting (fresh press; rapid fire also auto-fires while held)
  if (isPressed(pad, Btn.A) || (g.power.weapon?.kind === 'rapid' && isHeld(pad, Btn.A))) firePlayer(g);

  if (!p.airborne) {
    p.duck = false;
    // ---- context actions on Up / Down ----
    if (p.slide === 0 && !car) {
      if (upP) {
        const esc = ESCALATORS.find((e) => floorAt(p.y) === e.floorBottom && Math.abs(p.x - e.xBottom) <= 6 && Math.abs(p.y - floorY(e.floorBottom)) < 1);
        const door = nearDoor(p);
        const kiosk = KIOSKS.find((k) => floorAt(p.y) === k.floor && Math.abs(p.x - k.x) <= 10);
        const booth = floorAt(p.y) === PHOTO_BOOTH.floor && Math.abs(p.x - (PHOTO_BOOTH.x + PHOTO_BOOTH.w / 2)) <= 10;
        const wagon = floorAt(p.y) === PARKING && Math.abs(p.x - (WAGON.x + WAGON.w / 2)) <= WAGON.w / 2;
        if (esc) {
          p.mode = 'escalator';
          p.esc = { id: esc.id, up: true, t: 0 };
          p.face = esc.xTop > esc.xBottom ? 1 : -1;
          p.x = esc.xBottom;
          return;
        }
        if (door) {
          if (storeEnterable(g, door)) {
            enterDoor(g, door.id);
            return;
          }
        } else if (kiosk) {
          useKiosk(g);
        } else if (booth) {
          p.mode = 'hidden';
          p.t = 0;
          p.x = PHOTO_BOOTH.x + PHOTO_BOOTH.w / 2;
          sfx(g, 'door');
          return;
        } else if (wagon) {
          tryExit(g);
          return;
        }
      }
      if (downP) {
        const esc = ESCALATORS.find((e) => floorAt(p.y) === e.floorTop && Math.abs(p.x - e.xTop) <= 6 && Math.abs(p.y - floorY(e.floorTop)) < 1);
        if (esc) {
          p.mode = 'escalator';
          p.esc = { id: esc.id, up: false, t: 0 };
          p.face = esc.xBottom > esc.xTop ? 1 : -1;
          p.x = esc.xTop;
          return;
        }
        const door = nearDoor(p);
        if (door && storeEnterable(g, door)) {
          enterDoor(g, door.id);
          return;
        }
      }
      // calling a car
      const si = nearShaftForCall(p);
      if (si >= 0) {
        const f = floorAt(p.y);
        const c = l.cars[si];
        if (carAtFloor(c) !== f || c.moving) {
          if (upP || downP) {
            if (callCar(l, si, f)) sfx(g, 'blip');
          } else if (p.stillT >= AUTO_CALL_FRAMES && !(c.target === f && c.calledByPlayer)) {
            callCar(l, si, f);
          }
        }
      }
    }

    // ---- movement ----
    if (p.slide !== 0) {
      p.vx = p.slide * speed;
      p.face = p.slide > 0 ? 1 : -1;
    } else if (car && carMoving) {
      p.vx = 0; // driving
    } else if (car && (isHeld(pad, Btn.Up) || isHeld(pad, Btn.Down)) && !(left || right)) {
      p.vx = 0;
    } else {
      p.duck = isHeld(pad, Btn.Down) && !car && !(left || right);
      if (left !== right && !p.duck) {
        p.vx = left ? -speed : speed;
        p.face = left ? -1 : 1;
      } else p.vx = 0;
    }

    // ---- jump ----
    const canJump = p.slide === 0 && !(car && carMoving);
    if (canJump && isPressed(pad, Btn.B)) {
      p.airborne = true;
      p.vy = -jumpVelocity(g.power);
      p.fallStartY = p.y;
      p.kick = p.vx !== 0;
      p.duck = false;
      p.support = null;
      p.car = -1;
      sfx(g, p.kick ? 'kick' : 'jump');
    }
  }

  // ---- horizontal move ----
  if (p.vx !== 0) {
    const nx = p.x + p.vx;
    if (canMoveX(l, p.x, nx, p.y)) {
      p.x = nx;
      p.walkT++;
    } else {
      if (p.slide !== 0) p.slide = 0;
      if (p.airborne) p.vx = 0;
    }
  }
  if (p.vx === 0 && !p.airborne && !p.duck && !left && !right && !isHeld(pad, Btn.Up) && !isHeld(pad, Btn.Down)) p.stillT++;
  else p.stillT = 0;

  // ---- vertical ----
  const wasAir = p.airborne;
  const fall = bodyPhysics(l, p, true);
  if (fall > 0 && wasAir) {
    if (fall > FATAL_FALL) {
      killPlayer(g, 'fall');
      return;
    }
    if (fall > 4) sfx(g, 'thud');
    const wet = onWet(l, p.x, p.y);
    if (wet && p.vx !== 0) {
      p.slide = p.vx > 0 ? 1 : -1; // a jump-kick landing on the wet floor keeps kicking
      sfx(g, 'slide');
    } else {
      p.kick = false;
      p.vx = 0;
    }
  } else if (fall === 0 && !wasAir) {
    // walking on the ground: wet patch?
    const wet = onWet(l, p.x, p.y);
    if (wet && p.slide === 0 && p.vx !== 0) {
      p.slide = p.vx > 0 ? 1 : -1;
      sfx(g, 'slide');
    } else if (!wet && p.slide !== 0) {
      p.slide = 0;
      p.kick = false;
    }
  }
  if (fall === 999) killPlayer(g, 'fall');

  // ---- safe spot for respawn ----
  if (!p.airborne && p.support === 'floor' && p.slide === 0 && !onWet(l, p.x, p.y)) {
    const nearShaft = SHAFTS.some((s) => p.x > s.x - 16 && p.x < s.x + s.w + 16);
    const dark = l.darkness.some((d) => d.floor === floorAt(p.y) && Math.abs(d.x - p.x) < 56);
    if (!nearShaft && !dark) l.safe = { x: p.x, y: p.y };
  }

  // ---- pickups & coins ----
  for (let i = l.pickups.length - 1; i >= 0; i--) {
    const it = l.pickups[i];
    if (Math.abs(it.x - p.x) < 10 && Math.abs(it.y - p.y) < 12) {
      l.pickups.splice(i, 1);
      import_applyPower(g, it.kind);
      popup(g, MALL, p.x, p.y - 28, POWER_LABEL(it.kind));
    }
  }
  for (let i = l.coins.length - 1; i >= 0; i--) {
    const c = l.coins[i];
    if (Math.abs(c.x - p.x) < 9 && c.y > p.y - PLAYER_H - 4 && c.y < p.y + 2) {
      l.coins.splice(i, 1);
      if (c.gold) {
        g.lives++;
        sfx(g, 'oneup');
        popup(g, MALL, c.x, c.y - 10, TEXT.extraLife);
      } else {
        addScore(g, POINTS.coin);
        sfx(g, 'coin');
        popup(g, MALL, c.x, c.y - 10, '50');
      }
    }
  }
}

const POWER_LABEL = (k: keyof typeof POWER_NAMES) => POWER_NAMES[k];

function enterDoor(g: GameState, id: StoreId): void {
  const p = g.level!.player;
  p.mode = 'door';
  p.vx = 0;
  sfx(g, 'door');
  g.fade = { t: 0, dur: 30, action: 'enterStore', store: id, done: false };
}

function useKiosk(g: GameState): void {
  const l = g.level!;
  if (l.kioskCd > 0) {
    popup(g, MALL, l.player.x, l.player.y - 30, 'REBOOTING...');
    sfx(g, 'buzzer');
    return;
  }
  l.kioskCd = KIOSK_COOLDOWN;
  l.kioskPanel = { t: 240, store: nearestPackageStore(g) };
  sfx(g, 'blip');
}

export function nearestPackageStore(g: GameState): StoreId | null {
  const l = g.level!;
  const p = l.player;
  const pf = floorAt(p.y);
  let best: StoreId | null = null;
  let bestD = Infinity;
  for (const s of STORES) {
    if (s.role !== 'target' || l.cleared[s.id]) continue;
    const d = Math.abs(s.floor - pf) * 400 + Math.abs(doorX(s) - p.x);
    if (d < bestD) {
      bestD = d;
      best = s.id;
    }
  }
  return best;
}

function tryExit(g: GameState): void {
  const l = g.level!;
  if (l.exitFired) return;
  if (l.packages >= NUM_PACKAGES) {
    l.exitFired = true;
    l.player.mode = 'door';
    sfx(g, 'door');
    g.fade = { t: 0, dur: 40, action: 'levelClear', done: false };
  } else if (l.lockedMsgCd <= 0) {
    l.lockedMsgCd = 60;
    banner(g, [TEXT.carLocked + (NUM_PACKAGES - l.packages)], 'info', 100);
    sfx(g, 'buzzer');
  }
}

// =====================================================================================
// spies
// =====================================================================================

export function spawnSpy(g: GameState, x: number, y: number, support: SupportKind = 'floor', car = -1): MallSpy {
  const l = g.level!;
  const spy: MallSpy = {
    id: l.nextId++,
    x,
    y,
    vx: 0,
    vy: 0,
    support,
    car,
    airborne: false,
    fallStartY: y,
    slide: 0,
    mode: 'emerge',
    face: l.player.x < x ? -1 : 1,
    t: 0,
    age: 0,
    aimLow: false,
    shootCd: 0,
    targetX: x,
    waitShaft: false,
    lastVolley: -1,
    walkT: 0,
  };
  l.spies.push(spy);
  return spy;
}

/** Doors that may release a spy right now. */
export function spawnDoors(g: GameState): StoreDef[] {
  const l = g.level!;
  const p = l.player;
  const pf = floorAt(p.y);
  return STORES.filter((s) => {
    if (s.role === 'closed') return false;
    if (s.role === 'target' && l.cleared[s.id]) return false;
    if (Math.abs(s.floor - pf) > 1) return false;
    const dx = Math.abs(doorX(s) - p.x);
    return dx >= 64 && dx <= 200;
  });
}

function trySpawn(g: GameState): void {
  const l = g.level!;
  const d = difficulty(g.loop, l.alarm, g.blackFriday);
  if (--l.spawnT > 0) return;
  const alive = l.spies.filter((s) => s.mode !== 'dead').length;
  if (alive >= d.spyCap || !playerVisibleToSpies(g)) {
    l.spawnT = 30;
    return;
  }
  const doors = spawnDoors(g);
  if (!doors.length) {
    l.spawnT = 30;
    return;
  }
  const s = g.rng.pick(doors);
  spawnSpy(g, doorX(s), floorY(s.floor));
  sfx(g, 'door');
  l.spawnT = d.spawnInterval;
}

export function killSpy(g: GameState, spy: MallSpy, kind: 'shot' | 'crush' | 'flat', points: number): void {
  if (spy.mode === 'dead') return;
  spy.mode = 'dead';
  spy.t = 0;
  spy.deathKind = kind;
  spy.vx = 0;
  addScore(g, points);
  popup(g, MALL, spy.x, spy.y - 30, String(points));
  if (kind === 'crush') {
    sfx(g, 'crush');
    shake(g, 8);
  } else sfx(g, 'death');
  if (g.rng.chance(0.35)) bubble(g, MALL, spy.x, spy.y - 26, g.rng.pick(LAST_WORDS), 90, spy.id);
  if (g.rng.chance(0.05) && !spy.airborne) {
    const kind2 = g.rng.chance(0.5) ? g.rng.pick(FOOD) : g.rng.pick(NON_FOOD);
    g.level!.pickups.push({ x: spy.x, y: spy.y, kind: kind2, t: 600 });
  }
}

export function spyCanSee(g: GameState, spy: MallSpy): boolean {
  const l = g.level!;
  const p = l.player;
  if (!playerVisibleToSpies(g)) return false;
  if (!sameLane(spy.y, p.y) || Math.abs(spy.x - p.x) > 160) return false;
  if (l.darkness.some((d) => sameLane(floorY(d.floor), p.y) && Math.abs(d.x - p.x) < 56)) return false;
  return true;
}

function spyGroundAhead(l: LevelState, spy: MallSpy, nx: number): boolean {
  const s = supportAt(l, nx, spy.y, 0.6);
  if (!s) return false;
  // never step onto a car that is passing through
  if ((s.kind === 'carFloor' || s.kind === 'carRoof') && l.cars[s.car].moving && shaftIndexAt(spy.x) !== s.car) return false;
  return canMoveX(l, spy.x, nx, spy.y);
}

function pickWander(g: GameState, spy: MallSpy): void {
  const l = g.level!;
  const f = floorAt(spy.y);
  spy.waitShaft = false;
  const shafts = SHAFTS.filter((s) => shaftServes(s, f));
  if (shafts.length && g.rng.chance(0.3)) {
    const s = g.rng.pick(shafts);
    spy.targetX = s.x + s.w / 2;
    spy.waitShaft = true;
    return;
  }
  spy.targetX = Math.max(16, Math.min(LEVEL_W - 16, spy.x + g.rng.int(-160, 160)));
  void l;
}

function updateSpies(g: GameState): void {
  const l = g.level!;
  const p = l.player;
  const d = difficulty(g.loop, l.alarm, g.blackFriday);
  for (const spy of l.spies) {
    if (spy.mode === 'dead') {
      spy.t++;
      if (spy.airborne) bodyPhysics(l, spy);
      continue;
    }
    spy.t++;
    if (spy.mode === 'emerge') {
      if (spy.t >= 30) {
        spy.mode = 'walk';
        spy.t = 0;
        spy.age = 0;
        spy.shootCd = BASE.firstShot;
        pickWander(g, spy);
      }
      continue;
    }
    spy.age++;
    if (spy.shootCd > 0) spy.shootCd--;
    const sees = spyCanSee(g, spy);
    let vx = 0;
    switch (spy.mode) {
      case 'duck':
        if (spy.t >= 30) {
          spy.mode = 'walk';
          spy.t = 0;
        }
        break;
      case 'aim':
        if (sees) spy.face = p.x < spy.x ? -1 : 1;
        if (spy.t >= BASE.aimFrames) {
          const by = spy.y - (spy.aimLow ? 6 : 16);
          l.bullets.push({ x: spy.x + spy.face * 8, y: by, vx: 2 * spy.face, vy: 0, y0: by, owner: 'enemy', volley: 0, dist: 0 });
          sfx(g, 'enemyShot');
          spy.mode = 'recover';
          spy.t = 0;
          spy.shootCd = d.shootInterval;
        }
        break;
      case 'recover':
        if (spy.t >= 14) {
          spy.mode = 'walk';
          spy.t = 0;
        }
        break;
      case 'wait':
        if (sees || spy.t > 240 || supportAt(l, spy.x, spy.y)?.kind !== 'grate') {
          spy.mode = 'walk';
          spy.t = 0;
          pickWander(g, spy);
        }
        break;
      case 'walk':
        if (sees) {
          spy.face = p.x < spy.x ? -1 : 1;
          const dist = Math.abs(p.x - spy.x);
          if (dist > 40) vx = spy.face * d.spySpeed;
          if (spy.age >= BASE.firstShot && spy.shootCd <= 0 && !spy.airborne && dist <= SPY_SHOOT_RANGE) {
            spy.mode = 'aim';
            spy.t = 0;
            spy.aimLow = g.rng.chance(0.5);
            vx = 0;
          }
        } else {
          const dx = spy.targetX - spy.x;
          if (Math.abs(dx) < 1.5) {
            const sup = supportAt(l, spy.x, spy.y);
            if (spy.waitShaft && sup?.kind === 'grate') {
              spy.mode = 'wait';
              spy.t = 0;
            } else if (spy.t > 40) {
              spy.t = 0;
              pickWander(g, spy);
            }
          } else {
            spy.face = dx < 0 ? -1 : 1;
            vx = spy.face * d.spySpeed * 0.8;
          }
        }
        break;
    }
    if (spy.slide !== 0) vx = spy.slide * d.spySpeed;
    if (vx !== 0 && !spy.airborne) {
      const nx = spy.x + vx;
      // never walk into a pit (but a shaft with a grate or car is fine)
      if (spyGroundAhead(l, spy, nx)) {
        spy.x = nx;
        spy.walkT++;
      } else {
        spy.slide = 0;
        if (!sees) {
          spy.targetX = spy.x - spy.face * g.rng.int(40, 120);
          spy.waitShaft = false;
        }
      }
      const wet = onWet(l, spy.x, spy.y);
      if (wet && spy.slide === 0) spy.slide = vx > 0 ? 1 : -1;
      else if (!wet) spy.slide = 0;
    }
    const fall = bodyPhysics(l, spy);
    if (fall > FATAL_FALL) {
      killSpy(g, spy, 'flat', 0);
      continue;
    }

    // contact with the player
    if (p.mode === 'normal' && Math.abs(spy.x - p.x) < 10 && spy.y > p.y - playerHeight(g) && spy.y - PLAYER_H < p.y && l.arrival.phase === 'done') {
      const kicking = p.kick && (p.airborne || p.slide !== 0);
      if (g.power.invincible > 0) killSpy(g, spy, 'shot', POINTS.spyShot);
      else if (kicking) killSpy(g, spy, 'shot', p.slide !== 0 ? POINTS.spySpecial : POINTS.spyShot);
      else killPlayer(g, 'touch');
    }
  }
  l.spies = l.spies.filter((s) => !(s.mode === 'dead' && s.t > SPY_DEATH_FRAMES + 30));
}

// =====================================================================================
// bullets
// =====================================================================================

function laneFloor(y: number): number {
  // bullets fly at chest (-16) or knee (-6) height above a floor
  return floorAt(y + 10);
}

function updateBullets(g: GameState): void {
  const l = g.level!;
  const p = l.player;
  const keep: typeof l.bullets = [];
  outer: for (const b of l.bullets) {
    b.x += b.vx;
    b.y += b.vy;
    b.dist += Math.abs(b.vx);
    if (b.x < 0 || b.x > LEVEL_W || b.dist > 300 || Math.abs(b.y - b.y0) > 30) continue;
    const f = laneFloor(b.y0);
    const fy = floorY(f);
    // bullets stop at shaft walls when not at an opening? (openings are at floor level, so they pass)
    // walkers block bullets from both sides
    for (const w of l.walkers) {
      if (w.floor === f && Math.abs(w.x - b.x) < 6 && b.y > fy - 24 && b.y < fy) {
        if (b.owner === 'player') {
          addScore(g, POINTS.walker);
          w.hey = 60;
          bubble(g, MALL, w.x, fy - 26, TEXT.hey, 60, -10 - l.walkers.indexOf(w));
          popup(g, MALL, w.x, fy - 34, '-200');
        }
        continue outer;
      }
    }
    // the cop's helmet
    const c = l.cop;
    if (c.floor === f && Math.abs(c.x - b.x) < 7 && b.y > fy - 26 && b.y < fy) {
      sfx(g, 'ping');
      continue;
    }
    if (b.owner === 'player') {
      // lamps: cord and shade reach down to standing-shot height
      for (const lamp of l.lamps) {
        if (lamp.state !== 'hang' || lamp.floor !== f) continue;
        if (Math.abs(lamp.x - b.x) <= 6 && b.y >= fy - 44 && b.y <= fy - 13) {
          lamp.state = 'fall';
          lamp.vy = 0;
          lamp.dir = Math.sign(b.vx) || 1;
          sfx(g, 'lampFall');
          continue outer;
        }
      }
      // fountains
      for (let i = 0; i < FOUNTAINS.length; i++) {
        const fo = FOUNTAINS[i];
        if (fo.floor !== f || b.x < fo.x || b.x > fo.x + fo.w || b.y < fy - 20) continue;
        if (l.fountainCd[i] <= 0) {
          sprayCoins(g, i);
          continue outer;
        }
      }
      for (const spy of l.spies) {
        if (spy.mode === 'dead' || spy.mode === 'emerge') continue;
        const h = spy.mode === 'duck' ? DUCK_H : PLAYER_H;
        if (Math.abs(spy.x - b.x) < 6 && b.y > spy.y - h && b.y < spy.y + 1) {
          killSpy(g, spy, 'shot', POINTS.spyShot);
          continue outer;
        }
      }
    } else {
      if ((p.mode === 'normal' || p.mode === 'escalator' || p.mode === 'frozen') && Math.abs(p.x - b.x) < 6) {
        const h = playerHeight(g);
        if (b.y > p.y - h && b.y < p.y + 1) {
          if (p.invuln > 0) {
            // blinking after a respawn: bullets pass through
          } else if (g.power.invincible > 0) {
            continue; // absorbed by the Cinnabomb glow
          } else {
            killPlayer(g, 'shot', true); // dies, or armour absorbs it
            continue;
          }
        }
      }
    }
    keep.push(b);
  }
  l.bullets = keep;
}

// =====================================================================================
// NPCs, lights, coins
// =====================================================================================

function sprayCoins(g: GameState, i: number): void {
  const l = g.level!;
  const fo = FOUNTAINS[i];
  const n = g.rng.int(3, 5);
  const gold = g.rng.chance(1 / 20);
  for (let k = 0; k < n; k++) {
    l.coins.push({
      x: fo.x + fo.w / 2,
      y: floorY(fo.floor) - 18,
      vx: g.rng.range(-1.4, 1.4),
      vy: g.rng.range(-3.2, -2),
      gold: gold && k === 0,
      t: 480,
      floorY: floorY(fo.floor),
    });
  }
  l.fountainCd[i] = FOUNTAIN_COOLDOWN;
  sfx(g, 'coin');
}

function updateCoins(l: LevelState): void {
  for (const c of l.coins) {
    c.t--;
    c.vy += 0.2;
    c.x += c.vx;
    c.y += c.vy;
    if (c.y >= c.floorY - 1) {
      c.y = c.floorY - 1;
      c.vy = -Math.abs(c.vy) * 0.45;
      c.vx *= 0.8;
      if (Math.abs(c.vy) < 0.6) c.vy = 0;
    }
    c.x = Math.max(8, Math.min(LEVEL_W - 8, c.x));
  }
  l.coins = l.coins.filter((c) => c.t > 0);
  for (const pk of l.pickups) pk.t--;
  l.pickups = l.pickups.filter((pk) => pk.t > 0);
}

function updateLamps(g: GameState): void {
  const l = g.level!;
  const p = l.player;
  for (const lamp of l.lamps) {
    const fy = floorY(lamp.floor);
    if (lamp.state === 'fall') {
      lamp.vy = Math.min(6, lamp.vy + 0.3);
      lamp.y += lamp.vy;
      if (lamp.y >= fy - 6) {
        lamp.y = fy - 6;
        shake(g, 6);
        const victims = (x: number) => Math.abs(x - lamp.x) < 11;
        for (const spy of l.spies) if (spy.mode !== 'dead' && sameLane(spy.y, fy) && victims(spy.x)) killSpy(g, spy, 'crush', POINTS.spySpecial);
        if (sameLane(p.y, fy) && victims(p.x)) killPlayer(g, 'lamp');
        if (lamp.disco) {
          lamp.state = 'roll';
          lamp.t = 0;
          sfx(g, 'thud');
        } else {
          lamp.state = 'gone';
          sfx(g, 'glass');
          l.darkness.push({ floor: lamp.floor, x: lamp.x, t: DARK_FRAMES });
        }
      }
    } else if (lamp.state === 'roll') {
      lamp.t++;
      const nx = lamp.x + lamp.dir * 2;
      const sup = supportAt(l, nx, fy, 0.6);
      if (nx < 10 || nx > LEVEL_W - 10) {
        lamp.state = 'gone';
        sfx(g, 'glass');
        shake(g, 4);
      } else if (!sup) {
        lamp.state = 'gone'; // into the pit
        sfx(g, 'crush');
      } else {
        lamp.x = nx;
        for (const spy of l.spies) if (spy.mode !== 'dead' && sameLane(spy.y, fy) && Math.abs(spy.x - lamp.x) < 9) killSpy(g, spy, 'flat', POINTS.spySpecial);
        if (sameLane(p.y, fy) && Math.abs(p.x - lamp.x) < 9 && !p.airborne) killPlayer(g, 'lamp');
      }
    }
  }
  for (const d of l.darkness) d.t--;
  l.darkness = l.darkness.filter((d) => d.t > 0);
}

function updateJanitor(g: GameState): void {
  const l = g.level!;
  const j = l.janitor;
  j.t++;
  if (j.mode === 'walk') {
    j.x += j.dir * 0.4;
    if (j.x < JANITOR.minX) { j.x = JANITOR.minX; j.dir = 1; }
    if (j.x > JANITOR.maxX) { j.x = JANITOR.maxX; j.dir = -1; }
    if (--j.nextMop <= 0) {
      j.mode = 'mop';
      j.t = 0;
    }
  } else if (j.t >= 90) {
    const cx = Math.max(JANITOR.mopMin, Math.min(JANITOR.mopMax, j.x + j.dir * 20));
    const patch = { floor: JANITOR.floor, x0: cx - WET_W / 2, x1: cx + WET_W / 2, t: WET_FRAMES };
    const clash = shaftOpeningsOn(JANITOR.floor).some((o) => patch.x1 > o.x0 - 4 && patch.x0 < o.x1 + 4);
    if (!clash) {
      l.wet = l.wet.filter((w) => w.x1 < patch.x0 || w.x0 > patch.x1);
      l.wet.push(patch);
    }
    j.mode = 'walk';
    j.t = 0;
    j.nextMop = g.rng.int(360, 480);
  }
  for (const w of l.wet) w.t--;
  l.wet = l.wet.filter((w) => w.t > 0);
}

function updateWalkers(g: GameState): void {
  const l = g.level!;
  const p = l.player;
  for (const w of l.walkers) {
    w.walkT++;
    if (w.hey > 0) w.hey--;
    w.x += w.dir * 0.8;
    if (w.x < w.minX) { w.x = w.minX; w.dir = 1; }
    if (w.x > w.maxX) { w.x = w.maxX; w.dir = -1; }
    // touching one just pushes you along
    if (p.mode === 'normal' && !p.airborne && sameLane(p.y, floorY(w.floor)) && Math.abs(p.x - w.x) < 10) {
      const push = w.x < p.x ? 1 : -1;
      const nx = w.x + push * 10;
      if (canMoveX(l, p.x, nx, p.y)) p.x = nx;
    }
  }
}

function updateCop(g: GameState): void {
  const l = g.level!;
  const c = l.cop;
  const p = l.player;
  const fy = floorY(c.floor);
  c.walkT++;
  if (c.whistle > 0) c.whistle--;
  if (c.cooldown > 0) c.cooldown--;
  let speed = 0.6;
  if (c.chase > 0) {
    c.chase--;
    if (sameLane(p.y, fy) && playerVisibleToSpies(g)) {
      c.dir = p.x < c.x ? -1 : 1;
      speed = 1.2;
      if (Math.abs(p.x - c.x) < 10 && p.mode === 'normal' && p.invuln <= 0) {
        p.mode = 'frozen';
        p.t = 0;
        p.vx = 0;
        addScore(g, POINTS.cop);
        popup(g, MALL, p.x, p.y - 30, TEXT.detained);
        banner(g, [TEXT.detained], 'info', 90);
        sfx(g, 'whistle');
        c.chase = 0;
        c.cooldown = 300;
        c.dir = (c.dir * -1) as 1 | -1;
      }
    } else if (c.chase > 60) c.chase = 60;
  }
  const nx = c.x + c.dir * speed;
  const ok = nx > 12 && nx < LEVEL_W - 12 && !!supportAt(l, nx, fy, 0.6) && canMoveX(l, c.x, nx, fy);
  if (ok) c.x = nx;
  else c.dir = (c.dir * -1) as 1 | -1;
}

function updateTimers(g: GameState): void {
  const l = g.level!;
  const d = difficulty(g.loop, l.alarm, g.blackFriday);
  l.time++;
  if (!l.alarm && l.time >= d.alarmAt) {
    l.alarm = true;
    banner(g, [TEXT.alarm], 'alarm', 180);
    sfx(g, 'alarm');
  }
  if (--l.paT <= 0) {
    const options = PA_LINES.map((_, i) => i);
    const i = g.rng.pickNot(options, l.lastPa);
    l.lastPa = i;
    l.paT = 3600 + g.rng.int(-600, 600);
    banner(g, PA_LINES[i], 'pa', 300);
    sfx(g, 'chime');
  }
  if (l.kioskCd > 0) l.kioskCd--;
  if (l.kioskPanel && --l.kioskPanel.t <= 0) l.kioskPanel = null;
  if (l.lockedMsgCd > 0) l.lockedMsgCd--;
  for (let i = 0; i < l.fountainCd.length; i++) if (l.fountainCd[i] > 0) l.fountainCd[i]--;
}

// =====================================================================================
// arrival
// =====================================================================================

export function zipY(x: number): number {
  const t = (x - ZIP_START.x) / (ANCHOR_X - ZIP_START.x);
  return ZIP_START.y + (FLOOR0_Y - 24 - ZIP_START.y) * t;
}

function updateArrival(g: GameState, pad: PadFrame): void {
  const l = g.level!;
  const a = l.arrival;
  const p = l.player;
  a.t++;
  switch (a.phase) {
    case 'zip':
      if (a.t === 1) sfx(g, 'zip');
      p.mode = 'zip';
      p.face = 1;
      p.x = ZIP_START.x + 4 + (ZIP_END.x - ZIP_START.x - 4) * Math.min(1, a.t / 90);
      p.y = zipY(p.x) + 25;
      if (a.t >= 90) {
        a.phase = 'drop';
        a.t = 0;
        p.mode = 'drop';
        p.airborne = true;
        p.vy = 0;
        p.vx = 0.4;
        p.fallStartY = p.y;
      }
      break;
    case 'drop': {
      p.x += p.vx;
      const fall = bodyPhysics(l, p);
      if (fall >= 0) {
        sfx(g, 'thud');
        a.phase = 'crouch';
        a.t = 0;
        p.mode = 'crouch';
        p.vx = 0;
        shake(g, 3);
      }
      break;
    }
    case 'crouch':
      if (a.t >= 24) {
        a.phase = 'selfie';
        a.t = 0;
        p.mode = 'selfie';
      }
      break;
    case 'selfie':
      if (a.t === 20) {
        sfx(g, 'camera');
        g.fx.flash = 8;
      }
      if (a.t >= SELFIE_FRAMES + 20 || (a.t > 20 && pad.pressed !== 0)) {
        a.phase = 'done';
        a.t = 0;
        p.mode = 'normal';
        p.support = 'floor';
        p.airborne = false;
        l.safe = { x: p.x, y: p.y };
      }
      break;
    default:
      break;
  }
}

// =====================================================================================
// main mall step
// =====================================================================================

export function stepMall(g: GameState, pad: PadFrame): void {
  const l = g.level!;
  const playing = l.arrival.phase === 'done';
  if (!playing) updateArrival(g, pad);

  updateCars(g, pad, playing);
  crushChecks(g);
  if (playing) {
    updatePlayer(g, pad);
    updateTimers(g);
    trySpawn(g);
  } else if (l.player.mode !== 'drop') {
    // keep the arriving agent glued to whatever he stands on
  }
  updateSpies(g);
  updateBullets(g);
  updateLamps(g);
  updateJanitor(g);
  updateWalkers(g);
  updateCop(g);
  updateCoins(l);
}

/** Steps that run while the player is inside a store: the mall world keeps ticking quietly. */
export function stepMallBackground(g: GameState): void {
  const l = g.level!;
  l.time++;
  updateCars(g, { held: 0, pressed: 0 }, false);
  updateJanitor(g);
  updateWalkers(g);
  for (const d of l.darkness) d.t--;
  l.darkness = l.darkness.filter((d) => d.t > 0);
  if (l.kioskCd > 0) l.kioskCd--;
  for (let i = 0; i < l.fountainCd.length; i++) if (l.fountainCd[i] > 0) l.fountainCd[i]--;
  const d = difficulty(g.loop, l.alarm, g.blackFriday);
  if (!l.alarm && l.time >= d.alarmAt) {
    l.alarm = true;
    banner(g, [TEXT.alarm], 'alarm', 180);
    sfx(g, 'alarm');
  }
}

/** Is the player riding inside an elevator car (for muzak + hum)? */
export function playerRiding(g: GameState): { inside: boolean; moving: boolean } {
  const l = g.level;
  if (!l || g.scene !== 'mall') return { inside: false, moving: false };
  const p = l.player;
  if (p.mode !== 'normal' || p.airborne || p.support !== 'carFloor') return { inside: false, moving: false };
  const car = l.cars[p.car];
  return { inside: true, moving: car.dy !== 0 };
}

export function _shaftForTest(id: string): ShaftDef {
  return SHAFTS.find((s) => s.id === id)!;
}
