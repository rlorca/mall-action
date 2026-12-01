// Elevator Action style: down a zip line onto the roof, a crouched landing, and
// a SPYGRAM selfie before the player gets control.
import { GRAVITY, INVULN_FRAMES, ROOF, SPY_FIRST_SPAWN, floorY, secs } from '../../core/constants';
import { anyPressed, type Pad } from '../../core/input';
import { pick } from '../../core/rng';
import { ARRIVAL_POSTS } from '../../data/copy';
import { ZIPLINE } from '../../data/mall';
import { emit, fx } from '../messages';
import type { Agent, Game } from '../types';

export const ZIP_FRAMES = secs(2.4);
export const LAND_FRAMES = secs(0.5);
export const SELFIE_FRAMES = secs(2.5);

/** Height of the cable above a point along it. */
export const cableY = (x: number): number =>
  ZIPLINE.fromY + ((ZIPLINE.postY - ZIPLINE.fromY) * (x - ZIPLINE.fromX)) / (ZIPLINE.postX - ZIPLINE.fromX);

/** Hands are this far above the feet while hanging. */
export const HANG_DROP = 1.78;

export function createArrivalAgent(): Agent {
  return {
    mode: 'zip', timer: 0, x: ZIPLINE.fromX, y: cableY(ZIPLINE.fromX) - HANG_DROP, vx: 0, vy: 0, facing: 1,
    grounded: false, ducking: false, walking: false, kick: false, inCar: null, carRel: 0, onRoof: null,
    fallFrom: null, escalator: null, slide: null, invuln: 0, shootCooldown: 0, shootPose: 0, volley: 0,
    volleyAge: 999, waitFrames: 0, lift: 0,
  };
}

const enter = (a: Agent, mode: Agent['mode']): void => {
  a.mode = mode;
  a.timer = 0;
};

/** Give the player control on the roof. */
export function finishArrival(g: Game): void {
  const a = g.mall.agent;
  g.selfie = null;
  a.x = Math.max(a.x, ZIPLINE.releaseX);
  a.y = floorY(ROOF);
  a.grounded = true;
  a.ducking = false;
  a.vx = 0;
  a.vy = 0;
  a.fallFrom = null;
  a.invuln = INVULN_FRAMES / 2;
  enter(a, 'normal');
  g.mall.safe = { x: a.x, floor: ROOF };
  g.mall.spawnIn = SPY_FIRST_SPAWN;
}

export function stepArrival(g: Game, pad: Pad): void {
  const a = g.mall.agent;
  if (a.mode === 'zip') {
    if (a.timer === 1) emit(g, 'zip');
    const p = Math.min(1, a.timer / ZIP_FRAMES);
    // Ease in: the agent picks up speed on the way down.
    const eased = p * (0.55 + 0.45 * p);
    a.x = ZIPLINE.fromX + (ZIPLINE.releaseX - ZIPLINE.fromX) * eased;
    a.y = cableY(a.x) - HANG_DROP;
    if (p >= 1) {
      enter(a, 'drop');
      a.vx = 0.025;
      a.vy = 0;
    }
  } else if (a.mode === 'drop') {
    a.x += a.vx;
    a.y += a.vy - GRAVITY / 2;
    a.vy -= GRAVITY;
    if (a.y <= floorY(ROOF)) {
      a.y = floorY(ROOF);
      a.vx = 0;
      a.vy = 0;
      a.grounded = true;
      emit(g, 'thud');
      fx(g, 'dust', a.x, a.y + 0.1, 0);
      enter(a, 'land');
    }
  } else if (a.mode === 'land') {
    a.ducking = true;
    if (a.timer >= LAND_FRAMES) {
      a.ducking = false;
      g.selfie = pick(g.rng, ARRIVAL_POSTS);
      fx(g, 'flash', a.x, a.y + 1.4, 0.2);
      emit(g, 'beep');
      enter(a, 'selfie');
    }
  } else if (a.mode === 'selfie') {
    // Only a fresh press counts, so a button held on the way down does not skip it.
    if (a.timer >= SELFIE_FRAMES || (a.timer > 1 && anyPressed(pad))) finishArrival(g);
  }
}
