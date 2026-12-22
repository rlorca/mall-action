/** The agent in the side-scrolling mall. */
import type { Pad } from '../../core/input';
import { addPopup, showBanner } from '../fx';
import { sfx } from '../common';
import { PHOTO_STRIP_NAME, TEXT } from '../copy';
import { fireCooldown, jumpSpeed, maxBullets, walkSpeed } from '../powerups';
import {
  BOOTH, CAR_H, DOOR_HALF, doorX, ESCALATORS, FLOOR_Y, KIOSKS, MALL_W, nearestFloor, floorOfY,
  SHAFT_IDS, SHAFT_W, SHAFTS, STORES, TARGET_COUNT, WAGON, WET_HALF, JANITOR_FLOOR, type StoreDef,
} from './layout';
import { callCar, serves, shaftAt, shaftCenter, supportAt } from './elevator';
import { hurtPlayer } from './hurt';
import { copNotices } from './npcs';
import type { Game, Level, MallPlayer, StoreId } from '../types';

export const GRAVITY = 0.17;
export const MAX_FALL = 4;
/** Falling further than this kills. */
export const SAFE_DROP = 48.5;
export const AUTO_CALL_FRAMES = 30;
export const BOOTH_FRAMES = 300;
export const PHOTO_FRAMES = 200;
export const KIOSK_COOLDOWN = 20 * 60;

export function storeOpen(L: Level, s: StoreDef): boolean {
  return s.role === 'shop' || (s.role === 'target' && !L.cleared[s.id]);
}

export function nearestPackageStore(L: Level, floor: number, x: number): StoreId | null {
  let best: StoreId | null = null;
  let bestCost = Infinity;
  for (const s of STORES) {
    if (s.role !== 'target' || L.cleared[s.id]) continue;
    const cost = Math.abs(s.floor - floor) * 200 + Math.abs(doorX(s) - x);
    if (cost < bestCost) {
      best = s.id;
      bestCost = cost;
    }
  }
  return best;
}

export function inWetPatch(L: Level, floor: number, x: number): boolean {
  return floor === JANITOR_FLOOR && L.wet.some((w) => Math.abs(x - w.x) <= WET_HALF);
}

function startFall(p: MallPlayer): void {
  p.state = 'air';
  p.vy = 0;
  p.vx = 0;
  p.fallFrom = p.y;
  p.car = null;
  p.kick = false;
  p.duck = false;
  p.slide = 0;
}

/** Walk along the current floor, honouring shaft walls. */
function moveOnFloor(L: Level, p: MallPlayer, dx: number): void {
  let nx = Math.max(6, Math.min(MALL_W - 6, p.x + dx));
  const there = supportAt(L, p.floor, nx);
  if (there.kind === 'blocked' && shaftAt(p.floor, p.x) !== there.shaft) nx = p.x;
  p.x = nx;
}

/** After moving on the ground, work out what is underfoot. */
function settle(L: Level, p: MallPlayer): void {
  const sup = supportAt(L, p.floor, p.x);
  if (sup.kind === 'pit') startFall(p);
  else p.car = sup.kind === 'car' ? sup.shaft : null;
}

function land(game: Game, L: Level, p: MallPlayer, floor: number): void {
  const fy = FLOOR_Y[floor]!;
  p.y = fy;
  p.floor = floor;
  p.state = 'ground';
  p.vy = 0;
  if (p.y - p.fallFrom > SAFE_DROP) {
    p.kick = false;
    hurtPlayer(game, 'fall');
    return;
  }
  const sup = supportAt(L, floor, p.x);
  p.car = sup.kind === 'car' ? sup.shaft : null;
  if (inWetPatch(L, floor, p.x) && p.vx !== 0) {
    // A jump-kick landing on a wet floor keeps kicking.
    p.slide = p.vx > 0 ? 1 : -1;
  } else {
    p.kick = false;
  }
}

function stepAir(game: Game, L: Level, p: MallPlayer): void {
  const startFloor = floorOfY(p.fallFrom);
  p.x = Math.max(6, Math.min(MALL_W - 6, p.x + p.vx));
  const prevY = p.y;
  p.y += p.vy;
  p.vy = Math.min(MAX_FALL, p.vy + GRAVITY);
  // Falling down a shaft keeps you inside it.
  if (p.y > p.fallFrom + 1) {
    const s = shaftAt(startFloor, p.x);
    if (s) p.x = Math.max(SHAFTS[s].x + 3, Math.min(SHAFTS[s].x + SHAFT_W - 3, p.x));
  }
  if (p.vy <= 0) return;
  // Car roofs.
  for (const id of SHAFT_IDS) {
    const s = SHAFTS[id];
    if (p.x <= s.x + 2 || p.x >= s.x + SHAFT_W - 2) continue;
    const roofY = L.cars[id].y - CAR_H;
    if (prevY <= roofY + 1.5 && p.y >= roofY && roofY >= p.fallFrom - CAR_H && serves(id, floorOfY(p.fallFrom))) {
      p.y = roofY;
      p.roof = id;
      p.state = 'ground';
      p.vy = 0;
      p.kick = false;
      p.floor = nearestFloor(roofY);
      if (roofY - p.fallFrom > SAFE_DROP) hurtPlayer(game, 'fall');
      return;
    }
  }
  // Floors.
  for (let f = 0; f < FLOOR_Y.length; f++) {
    const fy = FLOOR_Y[f]!;
    if (prevY <= fy && p.y >= fy) {
      if (supportAt(L, f, p.x).kind === 'pit') continue;
      land(game, L, p, f);
      return;
    }
  }
  if (p.y > FLOOR_Y[FLOOR_Y.length - 1]!) land(game, L, p, FLOOR_Y.length - 1);
}

export function shoot(game: Game, L: Level, pad: Pad): void {
  const p = L.player;
  const run = game.run!;
  const weapon = run.powers.weapon?.kind;
  const trigger = pad.pressed.a || (weapon === 'rapid' && pad.held.a);
  if (!trigger || p.cooldown > 0) return;
  const live = L.bullets.filter((b) => b.owner === 'player');
  if (weapon === 'spread') {
    if (new Set(live.map((b) => b.volley)).size >= 2) return;
  } else if (live.length >= maxBullets(run.powers)) return;
  L.volley++;
  const y = p.y - (p.duck ? 6 : 13);
  const vys = weapon === 'spread' ? [-0.5, 0, 0.5] : [0];
  for (const vy of vys) L.bullets.push({ x: p.x + p.dir * 7, y, vx: p.dir * 4, vy, owner: 'player', volley: L.volley });
  p.cooldown = fireCooldown(run.powers);
  p.shootT = 10;
  sfx(game, 'shot');
  copNotices(game, L);
}

/** Up/Down on a door, escalator, kiosk, booth, car or elevator opening. */
function contextAction(game: Game, L: Level, up: boolean): boolean {
  const p = L.player;
  const floor = p.floor;

  for (const s of STORES) {
    if (s.floor !== floor || Math.abs(p.x - doorX(s)) > DOOR_HALF || !storeOpen(L, s)) continue;
    game.fade = { t: 0, to: { type: 'enterStore', store: s.id } };
    sfx(game, 'door');
    return true;
  }
  for (let i = 0; i < ESCALATORS.length; i++) {
    const e = ESCALATORS[i]!;
    const from = up ? e.lower : e.upper;
    if (from.floor !== floor || Math.abs(p.x - from.x) > 9) continue;
    p.state = 'escalator';
    p.esc = { i, up, t: 0 };
    p.x = from.x;
    p.duck = false;
    sfx(game, 'slide');
    return true;
  }
  const kiosk = KIOSKS.findIndex((k) => k.floor === floor && Math.abs(p.x - k.x) <= 10);
  if (kiosk >= 0 && L.kioskCool[kiosk] === 0) {
    L.kioskCool[kiosk] = KIOSK_COOLDOWN;
    L.kiosk = { t: 210, store: nearestPackageStore(L, floor, p.x) };
    sfx(game, 'blip');
    return true;
  }
  if (up && floor === BOOTH.floor && Math.abs(p.x - BOOTH.x) <= 10) {
    p.state = 'booth';
    p.boothT = 0;
    p.x = BOOTH.x;
    p.duck = false;
    sfx(game, 'door');
    return true;
  }
  if (up && floor === WAGON.floor && Math.abs(p.x - WAGON.x) <= 34) {
    if (L.packages >= TARGET_COUNT) {
      if (!L.exited) {
        L.exited = true;
        game.fade = { t: 0, to: { type: 'toClear' } };
        sfx(game, 'door');
      }
    } else {
      showBanner(game.fx, [TEXT.packagesLeft(TARGET_COUNT - L.packages)], 100);
      sfx(game, 'buzzer');
    }
    return true;
  }
  // Elevator: step into a waiting car, or call one.
  for (const id of SHAFT_IDS) {
    if (!serves(id, floor) || Math.abs(p.x - shaftCenter(id)) > SHAFT_W / 2 + 10) continue;
    if (p.car === id) return false; // already aboard: the car step drives it
    const car = L.cars[id];
    if (!car.moving && car.y === FLOOR_Y[floor]) {
      p.x = shaftCenter(id);
      p.car = id;
      return true;
    }
    return callCar(game, L, id, floor);
  }
  return false;
}

/** Standing still by an empty shaft calls the car. */
function autoCall(game: Game, L: Level, p: MallPlayer, moving: boolean): void {
  let waitingAt = null;
  if (!moving && p.state === 'ground' && !p.car && !p.roof) {
    for (const id of SHAFT_IDS) {
      if (serves(id, p.floor) && Math.abs(p.x - shaftCenter(id)) <= SHAFT_W / 2 + 10) waitingAt = id;
    }
  }
  if (!waitingAt) {
    p.stillT = 0;
    return;
  }
  if (++p.stillT >= AUTO_CALL_FRAMES) {
    callCar(game, L, waitingAt, p.floor);
    p.stillT = 0;
  }
}

function leaveBooth(game: Game, L: Level, p: MallPlayer): void {
  const run = game.run!;
  p.state = 'ground';
  sfx(game, 'door');
  if (!run.photoStrip) {
    run.photoStrip = true;
    run.inventory.push(PHOTO_STRIP_NAME);
    L.photo = PHOTO_FRAMES;
    sfx(game, 'flash');
    addPopup(game.fx, TEXT.photoStrip, p.x, p.y - 30);
  }
}

export function stepMallPlayer(game: Game, L: Level, pad: Pad): void {
  const p = L.player;
  const run = game.run!;
  if (p.cooldown > 0) p.cooldown--;
  if (p.shootT > 0) p.shootT--;
  if (p.invuln > 0) p.invuln--;
  if (p.state === 'dying') {
    p.deathT++;
    return;
  }
  if (p.frozen > 0) {
    p.frozen--;
    p.stillT = 0;
    if (p.state === 'air') stepAir(game, L, p);
    return;
  }

  if (p.state === 'booth') {
    p.boothT++;
    const out = pad.pressed.left || pad.pressed.right || pad.pressed.down || pad.pressed.b;
    if (p.boothT >= BOOTH_FRAMES || (out && p.boothT > 5)) leaveBooth(game, L, p);
    return;
  }

  if (p.state === 'escalator') {
    const esc = p.esc!;
    const e = ESCALATORS[esc.i]!;
    const from = esc.up ? e.lower : e.upper;
    const to = esc.up ? e.upper : e.lower;
    esc.t = Math.min(1, esc.t + 1 / Math.abs(to.x - from.x));
    p.x = from.x + (to.x - from.x) * esc.t;
    p.y = FLOOR_Y[from.floor]! + (FLOOR_Y[to.floor]! - FLOOR_Y[from.floor]!) * esc.t;
    p.dir = to.x > from.x ? 1 : -1;
    p.floor = nearestFloor(p.y);
    if (esc.t >= 1) {
      p.state = 'ground';
      p.floor = to.floor;
      p.esc = null;
    }
    return;
  }

  const speed = walkSpeed(run.powers);
  const axis = (pad.held.right ? 1 : 0) - (pad.held.left ? 1 : 0);

  if (p.state === 'air') {
    shoot(game, L, pad);
    stepAir(game, L, p);
    return;
  }

  // On a car roof.
  if (p.roof) {
    const s = SHAFTS[p.roof];
    p.duck = pad.held.down;
    const dx = p.duck ? 0 : axis * speed;
    if (dx) {
      p.dir = dx > 0 ? 1 : -1;
      p.walkT++;
      const nx = p.x + dx;
      if (nx > s.x + 3 && nx < s.x + SHAFT_W - 3) p.x = nx;
      else {
        const f = nearestFloor(p.y);
        if (Math.abs(p.y - FLOOR_Y[f]!) <= 8) {
          // Step off onto the floor level with the roof.
          p.roof = null;
          p.floor = f;
          p.y = FLOOR_Y[f]!;
          p.x = nx;
          settle(L, p);
        }
      }
    } else p.walkT = 0;
    shoot(game, L, pad);
    if (pad.pressed.b && !p.duck && p.roof) {
      p.state = 'air';
      p.vy = -jumpSpeed(run.powers);
      p.vx = dx;
      p.kick = dx !== 0;
      p.fallFrom = p.y;
      p.roof = null;
      sfx(game, 'jump');
    }
    return;
  }

  // Sliding on a wet patch: no stopping, no turning.
  if (p.slide !== 0) {
    moveOnFloor(L, p, p.slide);
    p.dir = p.slide;
    p.duck = false;
    shoot(game, L, pad);
    if (!inWetPatch(L, p.floor, p.x)) {
      p.slide = 0;
      p.kick = false;
    }
    settle(L, p);
    return;
  }

  const carMoving = p.car !== null && L.cars[p.car].moving;
  if (carMoving) {
    p.duck = false;
    p.walkT = 0;
    if (axis) p.dir = axis > 0 ? 1 : -1;
    shoot(game, L, pad);
    return;
  }

  if (pad.pressed.up || pad.pressed.down) {
    if (contextAction(game, L, pad.pressed.up)) {
      p.stillT = 0;
      if (game.fade || p.state !== 'ground') return;
    }
  }

  const car = p.car ? L.cars[p.car] : null;
  // Holding a direction that will drive the car keeps you aboard.
  const driving = car !== null && !SHAFTS[car.id].auto
    && ((pad.held.up && car.y > FLOOR_Y[SHAFTS[car.id].top]!) || (pad.held.down && car.y < FLOOR_Y[SHAFTS[car.id].bottom]!));

  p.duck = pad.held.down && !p.car;
  const dx = p.duck || driving ? 0 : axis * speed;
  if (axis) p.dir = axis > 0 ? 1 : -1;
  if (dx) {
    moveOnFloor(L, p, dx);
    p.walkT++;
    if (inWetPatch(L, p.floor, p.x)) p.slide = dx > 0 ? 1 : -1;
  } else p.walkT = 0;
  settle(L, p);
  if (p.state !== 'ground') return;

  shoot(game, L, pad);
  if (pad.pressed.b && !p.duck && p.slide === 0) {
    p.state = 'air';
    p.vy = -jumpSpeed(run.powers);
    p.vx = dx;
    p.kick = dx !== 0;
    p.fallFrom = p.y;
    p.car = null;
    sfx(game, 'jump');
    return;
  }
  autoCall(game, L, p, dx !== 0);
}

/** Remember the last spot where it is safe to come back to life. */
export function rememberSafeSpot(L: Level): void {
  const p = L.player;
  if (p.state !== 'ground' || p.car || p.roof || p.slide !== 0 || inWetPatch(L, p.floor, p.x)) return;
  for (const id of SHAFT_IDS) {
    if (serves(id, p.floor) && Math.abs(p.x - shaftCenter(id)) < SHAFT_W) return;
  }
  p.safe = { floor: p.floor, x: p.x };
}
