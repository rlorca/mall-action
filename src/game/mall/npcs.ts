/** The janitor, the mall walkers and the mall cop. */
import { addBubble, addPopup } from '../fx';
import { award, sfx } from '../common';
import { TEXT } from '../copy';
import { POINTS } from '../scoring';
import {
  FLOOR_Y, JANITOR_RANGE, WALKER_FLOOR, WET_HALF, WET_LIMITS,
} from './layout';
import { classify, shaftAt, supportAt } from './elevator';
import { playerVisible } from './spies';
import type { Game, Level } from '../types';

export const MOP_FRAMES = 90;
export const MOP_EVERY = 420;
export const WET_FRAMES = 600;
export const COP_RANGE = 128;
export const COP_CHASE_FRAMES = 600;
export const COP_FREEZE = 180;
export const COP_SPEED = 1.15;

/** Call after the player fires: shooting in front of the cop upsets him. */
export function copNotices(game: Game, L: Level): void {
  const cop = L.cop;
  const p = L.player;
  if (cop.chase > 0 || cop.cool > 0 || p.floor !== cop.floor || p.state === 'booth') return;
  const dx = p.x - cop.x;
  if (Math.abs(dx) > COP_RANGE || Math.sign(dx) !== cop.dir) return;
  cop.chase = COP_CHASE_FRAMES;
  sfx(game, 'whistle');
  addBubble(game.fx, TEXT.copShout, cop.x, FLOOR_Y[cop.floor]! - 34, { type: 'cop' }, 120);
}

function stepJanitor(L: Level): void {
  const j = L.janitor;
  if (j.mop > 0) {
    if (--j.mop === 0) {
      // Keep the puddle well clear of the elevator shafts.
      const x = Math.max(WET_LIMITS[0] + WET_HALF, Math.min(WET_LIMITS[1] - WET_HALF, j.x + j.dir * 6));
      L.wet.push({ x, t: WET_FRAMES });
      j.next = MOP_EVERY;
    }
  } else {
    j.x += j.dir * 0.4;
    if (j.x >= JANITOR_RANGE[1]) j.dir = -1;
    if (j.x <= JANITOR_RANGE[0]) j.dir = 1;
    if (--j.next <= 0) j.mop = MOP_FRAMES;
  }
  for (const w of L.wet) w.t--;
  L.wet = L.wet.filter((w) => w.t > 0);
}

function stepWalkers(L: Level): void {
  const p = L.player;
  for (const w of L.walkers) {
    if (w.hey > 0) w.hey--;
    w.x += w.dir * 0.8;
    if (w.x >= w.b) w.dir = -1;
    if (w.x <= w.a) w.dir = 1;
    // Bumping into one just shoves you along.
    if (p.state === 'ground' && !p.car && !p.roof && p.floor === WALKER_FLOOR && Math.abs(p.x - w.x) < 9) {
      const nx = w.x + w.dir * 9;
      if (supportAt(L, p.floor, nx).kind === 'floor') p.x += Math.max(-1.6, Math.min(1.6, nx - p.x));
    }
  }
}

function copCanStand(L: Level, floor: number, x: number, from: number): boolean {
  const shaft = shaftAt(floor, x);
  // He may always drive out of an opening he is already in.
  return !shaft || shaftAt(floor, from) === shaft || classify(L.cars[shaft], floor) === 'grate';
}

function stepCop(game: Game, L: Level): void {
  const cop = L.cop;
  const p = L.player;
  if (cop.cool > 0) cop.cool--;
  if (cop.chase > 0) {
    cop.chase--;
    if (!playerVisible(L) || p.floor !== cop.floor) return;
    const dx = p.x - cop.x;
    cop.dir = dx < 0 ? -1 : 1;
    const nx = cop.x + cop.dir * COP_SPEED;
    if (Math.abs(dx) > 8 && copCanStand(L, cop.floor, nx, cop.x)) cop.x = nx;
    if (Math.abs(p.x - cop.x) <= 10 && p.state === 'ground' && !p.car && !p.roof && p.invuln === 0) {
      p.frozen = COP_FREEZE;
      p.slide = 0;
      p.duck = false;
      cop.chase = 0;
      cop.cool = 600;
      award(game, POINTS.cop);
      addPopup(game.fx, TEXT.detained, p.x, p.y - 30);
      sfx(game, 'whistle');
    }
    return;
  }
  // Ambling back to his beat.
  if (cop.x > cop.b) cop.dir = -1;
  else if (cop.x < cop.a) cop.dir = 1;
  const nx = cop.x + cop.dir * 0.6;
  if (copCanStand(L, cop.floor, nx, cop.x)) cop.x = nx;
  else cop.dir = cop.dir === 1 ? -1 : 1;
  if (cop.x >= cop.b) cop.dir = -1;
  if (cop.x <= cop.a) cop.dir = 1;
}

export function stepNpcs(game: Game, L: Level): void {
  stepJanitor(L);
  stepWalkers(L);
  stepCop(game, L);
}
