import type { Rng } from '../core/rng';
import { POWER_NAMES, T } from './copy';
import type { StoreId } from './layout';
import { grantPower, newPowers, type PowerId, type PowerState } from './powerups';

export type Sfx =
  | 'shot' | 'enemyShot' | 'jump' | 'ding' | 'crush' | 'lampFall' | 'glass' | 'tick' | 'fanfare' | 'powerup' | 'hurt' | 'death'
  | 'door' | 'blip' | 'whistle' | 'ping' | 'coin' | 'zip' | 'thud' | 'chime' | 'smoke' | 'shriek' | 'buzzer' | 'pause' | 'nothing'
  | 'camera' | 'countdown' | 'spyDown' | 'itemGet' | 'extraLife' | 'shutter' | 'engine' | 'toy' | 'secret' | 'start' | 'slide' | 'alarm';

/** Everything the rules tell the outside world. Presentation reacts; it never talks back. */
export type GameEvent = { t: 'sfx'; id: Sfx } | { t: 'levelClear' } | { t: 'died' } | { t: 'package'; store: StoreId };

export const POINTS = {
  spy: 100, special: 300, package: 500, power: 50, clear: 1000, perSecond: 10, timeLimit: 300, coin: 50, walker: -200, cop: -500, joke: 1,
} as const;
export const EXTRA_LIFE_AT = 20000;
export const START_LIVES = 3;
export const START_CONTINUES = 3;

export type FixtureContent = 'package' | 'trap' | 'nothing' | PowerId;
export interface StoreState {
  id: StoreId;
  /** One entry per searchable fixture, in room order. */
  contents: FixtureContent[];
  opened: boolean[];
  /** Fitting rooms whose occupant has already been rolled for. */
  checked: boolean[];
  /** Toy shelves that already let their toys out. */
  released: boolean[];
  /** Target stores: the package has been taken. */
  cleared: boolean;
}
export interface Banner { lines: string[]; t: number; dur: number; kind: 'info' | 'floor' | 'pa' | 'item' | 'alarm' }

/** State shared by every scene of one game. */
export interface Run {
  score: number;
  high: number;
  lives: number;
  continues: number;
  loop: number;
  extraLifeGiven: boolean;
  packages: number;
  power: PowerState;
  inventory: string[];
  blackFriday: boolean;
  /** Frames spent on this level, in the mall or in stores. */
  levelT: number;
  alarm: boolean;
  stores: Map<StoreId, StoreState>;
  /** Stores entered at least once this game (their guards have said their lines). */
  visited: Set<StoreId>;
  photoTaken: boolean;
  egg: 'new' | 'offered' | 'taken';
  eggItem: number;
  banner: Banner | null;
  lastPa: number;
  paT: number;
  shake: number;
}
export const PA_EVERY = 3600;

export function newRun(blackFriday: boolean, high: number): Run {
  return {
    score: 0, high, lives: START_LIVES, continues: START_CONTINUES, loop: 1, extraLifeGiven: false, packages: 0, power: newPowers(),
    inventory: [], blackFriday, levelT: 0, alarm: false, stores: new Map(), visited: new Set(), photoTaken: false, egg: 'new', eggItem: 0,
    banner: null, lastPa: -1, paT: PA_EVERY, shake: 0,
  };
}

/** What a scene needs from the outside: randomness, the run, and somewhere to report events. */
export interface Ctx { rng: Rng; run: Run; events: GameEvent[] }
export const sfx = (c: Ctx, id: Sfx): void => void c.events.push({ t: 'sfx', id });

const PRIORITY = { info: 1, floor: 0, pa: 0, item: 2, alarm: 3 } as const;
/** Shows a banner unless a more important one is still fresh. */
export function banner(c: Ctx, lines: string | string[], kind: Banner['kind'] = 'info', dur = 120): boolean {
  const b = c.run.banner;
  if (b && PRIORITY[b.kind] > PRIORITY[kind] && b.t < Math.min(b.dur, 90)) return false;
  c.run.banner = { lines: typeof lines === 'string' ? [lines] : lines, t: 0, dur, kind };
  return true;
}
export function addScore(c: Ctx, points: number): void {
  const r = c.run;
  r.score = Math.max(0, Math.min(999999, r.score + points));
  r.high = Math.max(r.high, r.score);
  if (!r.extraLifeGiven && r.score >= EXTRA_LIFE_AT) {
    r.extraLifeGiven = true;
    addLife(c);
  }
}
export function addLife(c: Ctx): void {
  c.run.lives = Math.min(9, c.run.lives + 1);
  banner(c, T.extraLife, 'item');
  sfx(c, 'extraLife');
}
/** Grants a power-up with its points and banner. */
export function collectPower(c: Ctx, id: PowerId): void {
  if (id === 'life') c.run.lives = Math.min(9, c.run.lives + 1);
  else grantPower(c.run.power, id);
  addScore(c, POINTS.power);
  banner(c, POWER_NAMES[id], 'item');
  sfx(c, id === 'life' ? 'extraLife' : 'powerup');
}
export const timeBonus = (levelFrames: number): number =>
  Math.max(0, POINTS.timeLimit - Math.floor(levelFrames / 60)) * POINTS.perSecond;
