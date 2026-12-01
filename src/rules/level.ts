// The shape of a game around the level: new loops, the exit, continues and the
// end of it all.
import {
  DYING_FRAMES, INVULN_FRAMES, POINTS, START_CONTINUES, START_LIVES, floorY, secs,
} from '../core/constants';
import type { Pad } from '../core/input';
import { int, pick } from '../core/rng';
import { BANNERS, CLEAR_POSTS, HEADLINES } from '../data/copy';
import { storefront } from '../data/mall';
import { createMall } from './mall/mall';
import { banner, clearMessages, emit } from './messages';
import { noPowers, powersAfterDeath } from './powerups';
import { addScore, packagesFound } from './score';
import { setupStores } from './setup';
import { respawnInStore } from './store/store';
import type { ClearState, Game } from './types';

export const newPlayer = (): Game['player'] => ({
  score: 0, lives: START_LIVES, continues: START_CONTINUES, extraLifeGiven: false, powers: noPowers(), inventory: [],
});

/** Lay out a fresh level for the current loop. */
export function createLevel(g: Game): void {
  g.stores = setupStores(g.rng, g.blackFriday);
  g.mall = createMall(g.rng);
  g.store = null;
  g.scene = 'mall';
  g.overlay = null;
  g.levelFrames = 0;
  g.alarm = false;
  g.paIn = secs(60);
  g.fade = { t: 12 };
  g.selfie = null;
  g.clear = null;
  g.player.powers = noPowers();
  clearMessages(g);
  if (g.blackFriday) banner(g, BANNERS.blackFriday, 'alarm', 180);
}

export const timeBonus = (levelFrames: number): number =>
  Math.max(0, POINTS.timeLimitSeconds - Math.floor(levelFrames / 60)) * POINTS.timePerSecond;

/** Try to drive away. Works only with every package, and only once. */
export function tryExit(g: Game): boolean {
  if (g.screen !== 'play') return false;
  const found = packagesFound(g);
  if (found < 6) {
    banner(g, BANNERS.packagesLeft(6 - found), 'bad', 100);
    emit(g, 'buzzer');
    return false;
  }
  const bonus = timeBonus(g.levelFrames);
  addScore(g, POINTS.clear + bonus);
  const clear: ClearState = {
    phase: 'drive',
    t: 0,
    tally: { packages: found, timeBonus: bonus, clearBonus: POINTS.clear, total: g.player.score },
    headline: int(g.rng, 0, HEADLINES.length - 1),
    post: pick(g.rng, CLEAR_POSTS),
  };
  g.clear = clear;
  g.screen = 'levelclear';
  g.mall.agent.mode = 'exit';
  clearMessages(g);
  g.events.push({ type: 'levelClear' });
  g.events.push({ type: 'jingle', name: 'clear' });
  return true;
}

export const CLEAR_PHASES: Record<ClearState['phase'], number> = {
  drive: secs(4.5), tally: secs(5), paper: secs(4.5), post: secs(6),
};
const NEXT_PHASE: Record<ClearState['phase'], ClearState['phase'] | null> = {
  drive: 'tally', tally: 'paper', paper: 'post', post: null,
};

export function stepClear(g: Game, pad: Pad): void {
  const c = g.clear!;
  c.t++;
  if (c.phase === 'post' && c.t === 20) emit(g, 'beep');
  if (c.t < CLEAR_PHASES[c.phase] && !(pad.pressed.start && c.t > 20)) return;
  const next = NEXT_PHASE[c.phase];
  if (next) {
    c.phase = next;
    c.t = 0;
    emit(g, 'blip');
  } else {
    g.loop++;
    createLevel(g);
    g.screen = 'play';
  }
}

/** Put the agent back on their feet where they fell. */
function respawn(g: Game): void {
  if (g.scene === 'store' && g.store) {
    respawnInStore(g);
    return;
  }
  const m = g.mall;
  const a = m.agent;
  Object.assign(a, {
    mode: 'normal', timer: 0, x: m.safe.x, y: floorY(m.safe.floor), vx: 0, vy: 0, grounded: true, ducking: false,
    walking: false, kick: false, inCar: null, onRoof: null, carRel: 0, fallFrom: null, escalator: null,
    slide: null, invuln: INVULN_FRAMES, shootCooldown: 0, shootPose: 0, waitFrames: 0, lift: 0,
  });
  m.spies = [];
  m.bullets = [];
  m.coins = [];
  m.kioskPanel = null;
  m.cop.chase = 0;
  m.cop.calm = secs(5);
  m.patch = null;
  for (const lamp of m.lamps) if (lamp.state === 'rolling' || lamp.state === 'falling') lamp.state = 'gone';
  m.spawnIn = Math.max(m.spawnIn, secs(3));
}

const dying = (g: Game): { mode: string; timer: number } =>
  g.scene === 'store' && g.store ? g.store.agent : g.mall.agent;

/** Once the death animation ends: another life, a continue, or the end. */
export function stepDeath(g: Game): void {
  const a = dying(g);
  if (a.mode !== 'dying' || a.timer < DYING_FRAMES) return;
  g.player.lives = Math.max(0, g.player.lives - 1);
  g.player.powers = powersAfterDeath(g.player.powers);
  clearMessages(g);
  if (g.player.lives > 0) {
    respawn(g);
  } else if (g.player.continues > 0) {
    g.screen = 'continue';
    g.continueT = 0;
  } else {
    startGameOver(g);
  }
}

export const CONTINUE_FRAMES = secs(10);

export const continueCount = (t: number): number => Math.max(0, 9 - Math.floor(t / 60));

export function stepContinue(g: Game, pad: Pad): void {
  if (g.continueT % 60 === 0 && g.continueT < CONTINUE_FRAMES) emit(g, 'beep');
  g.continueT++;
  if (pad.pressed.start && g.continueT > 20) {
    g.player.continues--;
    g.player.lives = START_LIVES;
    g.player.powers = noPowers();
    g.screen = 'play';
    respawn(g);
    emit(g, 'powerup');
    return;
  }
  if (g.continueT >= CONTINUE_FRAMES) startGameOver(g);
}

export function startGameOver(g: Game): void {
  g.highScore = Math.max(g.highScore, g.player.score);
  // The shutters come down over the storefronts, even if it ended indoors.
  if (g.scene === 'store' && g.store) {
    const shop = storefront(g.store.id);
    Object.assign(g.mall.agent, { x: shop.x, y: floorY(shop.floor), inCar: null, onRoof: null, escalator: null, grounded: true });
    g.scene = 'mall';
    g.store = null;
  }
  Object.assign(g.mall.agent, { mode: 'normal', invuln: 0, ducking: false, walking: false, shootPose: 0, slide: null });
  g.mall.spies = [];
  g.mall.bullets = [];
  g.screen = 'gameover';
  g.overT = 0;
  g.overlay = null;
  clearMessages(g);
  emit(g, 'chime');
  emit(g, 'shutter');
}

export const OVER_SHUTTER_FRAMES = secs(6);
export const OVER_FRAMES = secs(13);

export function stepGameOver(g: Game, pad: Pad): boolean {
  g.overT++;
  if (g.overT < OVER_SHUTTER_FRAMES) {
    if (g.overT > 60 && g.overT % 6 === 0 && g.overT < 270) emit(g, 'shutterClick');
    if (g.overT === OVER_SHUTTER_FRAMES - 1) g.events.push({ type: 'jingle', name: 'gameover' });
    // Start skips the announcement.
    if (pad.pressed.start && g.overT > 90) {
      g.overT = OVER_SHUTTER_FRAMES;
      g.events.push({ type: 'jingle', name: 'gameover' });
    }
    return false;
  }
  return g.overT >= OVER_FRAMES || (pad.pressed.start && g.overT > OVER_SHUTTER_FRAMES + 40);
}
