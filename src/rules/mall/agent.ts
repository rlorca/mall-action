// The agent in the mall: walking, jumping, ducking, shooting, riding cars and
// escalators, falling down shafts and interacting with whatever is in reach.
import {
  AGENT_H, BODY_HALF, CALL_REACH, CAR_H, CAR_HALF, DUCK_H, ESCALATOR_SPEED, FATAL_FALL, FLOOR_H, GRAVITY,
  MAX_FALL_SPEED, ROOF, ROOF_STEP_UP, STAND_CALL_FRAMES, floorY, PLAYER_BULLET_LIFE,
  PLAYER_BULLET_SPEED, SHOT_Y_DUCK, SHOT_Y_STAND, VOLLEY_WINDOW,
} from '../../core/constants';
import { anyPressed, type Pad } from '../../core/input';
import { ESCALATORS, LEVEL_MAX_X, LEVEL_MIN_X, SHAFTS, type ShaftDef } from '../../data/mall';
import { emit, fx } from '../messages';
import { invincible, killAgent } from '../damage';
import { jumpHeight, maxBullets, shotCooldown, walkSpeed } from '../powerups';
import type { Agent, Facing, Game } from '../types';
import { callCar, type CarMotion, type Drive } from './elevators';
import { onPlayerShot } from './npcs';
import { interact } from './interact';
import { carOf, floorAt, floorBelow, openingState, serves, shaftAt, shaftDef } from './world';
import { stepArrival, createArrivalAgent } from './arrival';

export const createAgent = createArrivalAgent;

export const agentHeight = (a: Agent): number => (a.ducking ? DUCK_H : AGENT_H);

/** The drive request of an agent standing inside a car. */
export function driveIntent(g: Game, pad: Pad): Drive | null {
  const a = g.mall.agent;
  if (!a.inCar || a.mode === 'dying') return null;
  let dir: -1 | 0 | 1 = 0;
  let pressed = false;
  if (a.mode === 'normal' && a.grounded) {
    if (pad.held.up && !pad.held.down) dir = 1;
    if (pad.held.down && !pad.held.up) dir = -1;
    pressed = pad.pressed.up || pad.pressed.down;
  }
  return { shaft: a.inCar, dir, pressed };
}

function shoot(g: Game): void {
  const m = g.mall;
  const a = m.agent;
  const powers = g.player.powers;
  const live = m.bullets.filter((b) => b.owner === 'player').length;
  const spread = powers.weapon?.type === 'spread';
  if (a.shootCooldown > 0 || live + (spread ? 3 : 1) > maxBullets(powers)) return;
  if (a.volleyAge > VOLLEY_WINDOW) a.volley = ++m.volleyCount;
  a.volleyAge = 0;
  a.shootCooldown = shotCooldown(powers);
  a.shootPose = 12;
  const y = a.y + (a.ducking ? SHOT_Y_DUCK : SHOT_Y_STAND);
  const floor = floorBelow(a.y);
  for (const vy of spread ? [-0.022, 0, 0.022] : [0]) {
    m.bullets.push({
      id: m.nextId++, owner: 'player', x: a.x + a.facing * 0.15, y,
      vx: a.facing * PLAYER_BULLET_SPEED, vy, floor, life: PLAYER_BULLET_LIFE, volley: a.volley,
    });
  }
  emit(g, 'shot');
  fx(g, 'muzzle', a.x + a.facing * 0.55, y, 0.1);
  onPlayerShot(g);
}

/** The shaft the agent is close enough to summon from (beside it or on its grate). */
export function callZone(x: number, floor: number): ShaftDef | null {
  return SHAFTS.find((s) => serves(s, floor) && Math.abs(x - s.x) <= CAR_HALF + CALL_REACH) ?? null;
}

function land(g: Game, surface: number): void {
  const a = g.mall.agent;
  const fall = (a.fallFrom ?? surface) - surface;
  a.vy = 0;
  a.grounded = true;
  a.fallFrom = null;
  if (fall > FATAL_FALL && !invincible(g)) {
    killAgent(g, 'fall');
    return;
  }
  if (fall > 0.3 || a.timer > 8) emit(g, 'land');
  if (fall > 1) fx(g, 'dust', a.x, surface + 0.1, 0);
}

function startFall(a: Agent, from: number): void {
  // Stepping off an edge drops the agent into the shaft, not across it.
  a.vx *= 0.4;
  a.grounded = false;
  a.fallFrom = from;
  a.vy = 0;
  a.slide = null;
}

const insideCar = (s: ShaftDef, x: number): number =>
  Math.max(s.x - CAR_HALF + BODY_HALF, Math.min(s.x + CAR_HALF - BODY_HALF, x));

/** Floor a roof rider can step off onto, if the roof is close enough to one. */
function roofExit(roofTop: number, def: ShaftDef): number | null {
  for (let f = 0; f <= ROOF; f++) {
    const diff = floorY(f) - roofTop;
    if (diff >= -0.36 && diff <= ROOF_STEP_UP && f <= def.top) return f;
  }
  return null;
}

/** Horizontal movement with every wall, doorway and shaft rule applied. */
function moveX(g: Game, dx: number): void {
  const m = g.mall;
  const a = m.agent;
  if (dx === 0) return;
  let x = Math.max(LEVEL_MIN_X, Math.min(LEVEL_MAX_X, a.x + dx));

  if (a.inCar) {
    const def = shaftDef(a.inCar);
    const car = carOf(m, a.inCar);
    if (car.moving) {
      a.x = insideCar(def, x);
      return;
    }
    a.x = x;
    if (Math.abs(x - def.x) >= CAR_HALF) {
      // Out through the open doors.
      a.y = car.y + a.carRel;
      a.inCar = null;
      if (!a.grounded) a.fallFrom = car.y;
    }
    return;
  }

  if (a.onRoof) {
    const def = shaftDef(a.onRoof);
    const car = carOf(m, a.onRoof);
    if (Math.abs(x - def.x) < CAR_HALF) {
      a.x = x;
      return;
    }
    const roofTop = car.y + CAR_H;
    const exit = roofExit(roofTop, def);
    if (exit === null) {
      a.x = insideCar(def, x);
      return;
    }
    a.x = x;
    a.onRoof = null;
    const target = floorY(exit);
    const height = roofTop + a.carRel;
    if (height <= target + 0.01) {
      a.y = target;
      a.grounded = true;
      a.vy = 0;
      a.fallFrom = null;
    } else {
      a.y = height;
      if (a.grounded) startFall(a, height);
    }
    return;
  }

  const floor = floorBelow(a.y);
  const from = shaftAt(a.x, floor);
  const to = shaftAt(x, floor);

  // Mid-fall, the only way out of a shaft is into a corridor the body fits.
  if (!a.grounded && from && to !== from) {
    const rel = a.y - floorY(floor);
    if (rel < -0.15 || rel > 1.55) {
      a.x = insideCar(from, x);
      return;
    }
    if (rel < 0) a.y = floorY(floor);
  }

  if (to && to !== from) {
    const car = carOf(m, to.id);
    const state = openingState(car, floor);
    const side = a.x < to.x ? -1 : 1;
    if (state === 'blocked') {
      a.x = to.x + side * (CAR_HALF + 0.02);
      return;
    }
    a.x = x;
    if (state === 'level' && a.y - car.y < CAR_H - 0.6) {
      a.inCar = to.id;
      a.carRel = Math.max(0, Math.min(CAR_H - AGENT_H, a.y - car.y));
      a.fallFrom = null;
    } else if (state === 'roof' && a.grounded) {
      a.onRoof = to.id;
      a.carRel = Math.max(0, a.y - (car.y + CAR_H));
      a.y = car.y + CAR_H + a.carRel;
      if (a.carRel > 0.01) a.grounded = false;
    } else if (state === 'pit' && a.grounded) {
      startFall(a, floorY(floor));
    }
    return;
  }
  a.x = x;
}

function verticalPhysics(g: Game, motion: CarMotion): void {
  const m = g.mall;
  const a = m.agent;

  if (a.inCar || a.onRoof) {
    const id = (a.inCar ?? a.onRoof)!;
    const car = carOf(m, id);
    const surface = car.y + (a.onRoof ? CAR_H : 0);
    if (!a.grounded) {
      a.carRel += a.vy - GRAVITY / 2;
      a.vy = Math.max(-MAX_FALL_SPEED, a.vy - GRAVITY);
      if (a.inCar && a.carRel > CAR_H - AGENT_H) {
        a.carRel = CAR_H - AGENT_H;
        a.vy = Math.min(0, a.vy);
      }
      if (a.carRel <= 0) {
        a.carRel = 0;
        a.kick = false;
        // A jump measured from the car floor never counts as a long fall.
        a.fallFrom = null;
        land(g, surface);
      }
    }
    a.y = surface + a.carRel;
    return;
  }

  if (a.grounded) {
    const floor = floorAt(a.y);
    a.y = floorY(floor);
    const s = shaftAt(a.x, floor);
    if (s) {
      const car = carOf(m, s.id);
      const state = openingState(car, floor);
      if (state === 'pit') startFall(a, a.y);
      else if (state === 'level') {
        a.inCar = s.id;
        a.carRel = 0;
      } else if (state === 'roof') {
        a.onRoof = s.id;
        a.carRel = 0;
        a.y = car.y + CAR_H;
      }
    }
    return;
  }

  const prevY = a.y;
  let y = a.y + a.vy - GRAVITY / 2;
  a.vy = Math.max(-MAX_FALL_SPEED, a.vy - GRAVITY);
  const floor = floorBelow(prevY);
  // Head bumps the ceiling of the corridor.
  const ceiling = floorY(floor) + FLOOR_H - 0.05;
  const shaftColumn = SHAFTS.find((s) => Math.abs(a.x - s.x) < CAR_HALF && serves(s, floor)) ?? null;
  if (!shaftColumn && a.vy > 0 && y + AGENT_H > ceiling) {
    y = Math.max(floorY(floor), ceiling - AGENT_H);
    a.vy = 0;
  }
  a.y = y;
  if (a.vy > 0) return;

  const column = SHAFTS.find((s) => Math.abs(a.x - s.x) < CAR_HALF
    && y < floorY(s.top) + FLOOR_H && y > floorY(s.bottom) - 0.5) ?? null;
  if (column) {
    const car = carOf(m, column.id);
    const roof = car.y + CAR_H;
    const roofBefore = motion.before[column.id] + CAR_H;
    if (prevY >= roofBefore - 0.02 && y <= roof) {
      a.onRoof = column.id;
      a.carRel = 0;
      a.y = roof;
      a.kick = false;
      land(g, roof);
      return;
    }
    // Which floor surface did the feet pass this frame?
    const k = Math.floor((prevY + 0.001) / FLOOR_H);
    const level = floorY(k);
    if (y <= level && serves(column, k)) {
      const state = openingState(car, k);
      if (state === 'grate') {
        a.y = level;
        a.kick = false;
        land(g, level);
      } else if (state === 'level') {
        a.inCar = column.id;
        a.carRel = 0;
        a.y = level;
        a.kick = false;
        land(g, level);
      }
      return;
    }
    if (y <= level && !serves(column, k)) {
      a.y = level;
      land(g, level);
    }
    return;
  }

  const k = Math.max(0, Math.floor((prevY + 0.001) / FLOOR_H));
  const level = floorY(k);
  if (y <= level) {
    a.y = level;
    land(g, level);
  }
}

function stepEscalator(g: Game, pad: Pad): void {
  const a = g.mall.agent;
  const ride = a.escalator!;
  const e = ESCALATORS.find((x) => x.id === ride.id)!;
  ride.t = Math.max(0, Math.min(1, ride.t + (ride.dir * ESCALATOR_SPEED) / Math.abs(e.xt - e.xb)));
  a.x = e.xb + (e.xt - e.xb) * ride.t;
  a.y = floorY(e.bottom) + (floorY(e.top) - floorY(e.bottom)) * ride.t;
  a.walking = false;
  a.ducking = false;
  if (pad.held.left !== pad.held.right) a.facing = pad.held.left ? -1 : 1;
  if (pad.pressed.a) shoot(g);
  if ((ride.dir > 0 && ride.t >= 1) || (ride.dir < 0 && ride.t <= 0)) {
    a.y = floorY(ride.dir > 0 ? e.top : e.bottom);
    a.escalator = null;
    a.mode = 'normal';
    a.timer = 0;
    a.grounded = true;
  }
}

function controls(g: Game, pad: Pad): void {
  const m = g.mall;
  const a = m.agent;
  const speed = walkSpeed(g.player.powers);
  const dir = (pad.held.right ? 1 : 0) - (pad.held.left ? 1 : 0) as -1 | 0 | 1;

  if (a.slide) {
    a.ducking = false;
    a.facing = a.slide.dir;
    a.vx = a.slide.dir * walkSpeed({ ...g.player.powers, speed: null });
    if (pad.pressed.a) shoot(g);
    return;
  }

  if (a.grounded) {
    // Up and Down act on whatever is here before they mean "duck".
    if (!a.inCar && !a.onRoof && (pad.pressed.up || pad.pressed.down)) {
      if (interact(g, pad.pressed.up ? 'up' : 'down')) return;
    }
    a.ducking = pad.held.down && !a.inCar;
    if (dir !== 0) a.facing = dir as Facing;
    a.vx = a.ducking ? 0 : dir * speed;
    if (pad.pressed.b) {
      const h = jumpHeight(g.player.powers);
      a.grounded = false;
      a.ducking = false;
      a.vy = Math.sqrt(2 * GRAVITY * h);
      a.vx = dir * speed;
      a.kick = dir !== 0;
      if (a.inCar || a.onRoof) a.carRel = 0;
      else a.fallFrom = a.y;
      emit(g, 'jump');
    }
  }
  if (pad.pressed.a) shoot(g);
}

export function stepAgent(g: Game, pad: Pad, motion: CarMotion): void {
  const m = g.mall;
  const a = m.agent;
  a.timer++;
  if (a.invuln > 0) a.invuln--;
  if (a.shootCooldown > 0) a.shootCooldown--;
  if (a.shootPose > 0) a.shootPose--;
  a.volleyAge++;
  a.lift = Math.abs(a.lift) < 0.08 ? 0 : a.lift * 0.82;

  switch (a.mode) {
    case 'zip':
    case 'drop':
    case 'land':
    case 'selfie':
      stepArrival(g, pad);
      return;
    case 'dying':
    case 'exit':
      // A body in a moving car goes with it.
      if (a.inCar) a.y = carOf(m, a.inCar).y;
      if (a.onRoof) a.y = carOf(m, a.onRoof).y + CAR_H;
      return;
    case 'escalator':
      stepEscalator(g, pad);
      return;
    case 'booth':
      a.walking = false;
      if (a.timer > 20 && (pad.pressed.up || pad.pressed.down || pad.pressed.a || pad.pressed.b)) a.timer = 99999;
      return;
    default:
      break;
  }

  if (a.mode === 'frozen') {
    a.vx = 0;
    a.walking = false;
    a.ducking = false;
  } else {
    controls(g, pad);
    // An interaction may have changed what the agent is doing.
    if ((a.mode as string) !== 'normal') return;
  }

  const beforeX = a.x;
  moveX(g, a.vx);
  if (a.slide && a.grounded && Math.abs(a.x - beforeX) < 1e-6) a.slide = null;
  a.walking = a.grounded && Math.abs(a.x - beforeX) > 1e-6 && !a.slide;
  verticalPhysics(g, motion);

  // Standing still beside an opening summons the car after half a second.
  if (a.mode === 'normal' && a.grounded && !a.inCar && !a.onRoof && !anyHeld(pad) && !anyPressed(pad)) {
    const floor = floorAt(a.y);
    const s = callZone(a.x, floor);
    if (s) {
      const car = carOf(m, s.id);
      if (openingState(car, floor) !== 'level' && car.call !== floor) {
        if (++a.waitFrames >= STAND_CALL_FRAMES) {
          callCar(g, s.id, floor);
          a.waitFrames = 0;
        }
        return;
      }
    }
  }
  a.waitFrames = 0;
}

const anyHeld = (pad: Pad): boolean =>
  pad.held.left || pad.held.right || pad.held.up || pad.held.down || pad.held.a || pad.held.b;

/** Remember the last spot that is safe to come back to. */
export function updateSafeSpot(g: Game): void {
  const m = g.mall;
  const a = m.agent;
  if (a.mode !== 'normal' || !a.grounded || a.inCar || a.onRoof || a.slide) return;
  const floor = floorAt(a.y);
  const nearShaft = SHAFTS.some((s) => serves(s, floor) && Math.abs(a.x - s.x) < CAR_HALF + 0.7);
  if (!nearShaft) m.safe = { x: a.x, floor };
}
