/** The top-level state machine. Pure: feed it one pad per 60 Hz step, read back state and events. */
import { createRng, pick } from '../core/rng';
import type { Pad } from '../core/input';
import { BUTTONS } from '../core/input';
import { pushKonami } from '../core/konami';
import { createSplash, stepSplash } from '../splash/splash';
import { createFx, showBanner, tickFx } from './fx';
import { award, sfx } from './common';
import { HEADLINES, MISSION_POSTS } from './copy';
import { createLevel } from './level';
import { afterDeath, noPowers } from './powerups';
import { POINTS, timeBonus } from './scoring';
import { FLOOR_Y } from './mall/layout';
import { cableY } from './mall/layout';
import { stepMall, updateCamera } from './mall/mall';
import { DEATH_FRAMES, RESPAWN_INVULN } from './mall/hurt';
import { HANG, ZIP_START_X } from './mall/arrival';
import { createStoreSession, leaveStore, respawnInStore, stepStore } from './store/store';
import type { GameEvent } from './events';
import type { Game, Run, Transition } from './types';

export const FADE_FRAMES = 14;
export const STORE_DEATH_FRAMES = 80;
export const CONTINUES = 3;
export const START_LIVES = 3;
export const CONTINUE_SECONDS = 10;
export const CLEAR_PHASES = { tally: 420, paper: 300, post: 360 } as const;
export const CLOSING_FRAMES = 330;
export const FINAL_FRAMES = 420;

export interface GameOptions {
  skipSplash?: boolean;
}

export function createGame(seed: number, options: GameOptions = {}): Game {
  return {
    seed,
    rng: createRng(seed),
    frame: 0,
    scene: options.skipSplash ? 'title' : 'splash',
    overlay: null,
    overlayT: 0,
    fade: null,
    splash: createSplash(),
    title: { t: 0, konami: [], blackFriday: false, secretT: 0 },
    run: null,
    level: null,
    store: null,
    clear: null,
    cont: null,
    over: null,
    hiScore: 0,
    fx: createFx(),
    events: [],
  };
}

export function createRun(blackFriday: boolean): Run {
  return {
    score: 0, lives: START_LIVES, continues: CONTINUES, loop: 1, blackFriday, extraAwarded: false,
    powers: noPowers(), inventory: [], photoStrip: false, visited: {}, eggSeen: false,
  };
}

function startLevel(game: Game): void {
  const level = createLevel(game.rng, game.run!);
  level.player.x = ZIP_START_X;
  level.player.y = cableY(ZIP_START_X) + HANG;
  game.level = level;
  game.store = null;
  game.clear = null;
  game.fx = createFx();
  game.scene = 'mall';
  game.overlay = null;
  updateCamera(level, true);
}

export function startRun(game: Game, blackFriday: boolean): void {
  game.run = createRun(blackFriday);
  game.over = null;
  game.cont = null;
  startLevel(game);
}

function toTitle(game: Game): void {
  game.scene = 'title';
  game.title = { t: 0, konami: [], blackFriday: false, secretT: 0 };
  game.run = null;
  game.level = null;
  game.store = null;
  game.over = null;
  game.cont = null;
  game.clear = null;
  game.overlay = null;
  game.fx = createFx();
}

function toClear(game: Game): void {
  const L = game.level!;
  const run = game.run!;
  const bonus = timeBonus(L.t);
  award(game, bonus);
  award(game, POINTS.clear);
  game.hiScore = Math.max(game.hiScore, run.score);
  game.clear = {
    phase: 'tally', t: 0, packages: L.packages, timeBonus: bonus, clearBonus: POINTS.clear,
    headline: pick(game.rng, HEADLINES), post: pick(game.rng, MISSION_POSTS), seconds: Math.floor(L.t / 60),
  };
  game.scene = 'clear';
  game.store = null;
  game.fx = createFx();
}

function applyTransition(game: Game, to: Transition): void {
  switch (to.type) {
    case 'startRun':
      startRun(game, game.title.blackFriday);
      break;
    case 'enterStore':
      game.fx = createFx();
      game.level!.kiosk = null;
      game.level!.photo = 0;
      game.store = createStoreSession(game, to.store);
      game.scene = 'store';
      break;
    case 'exitStore':
      leaveStore(game);
      game.fx.banner = null;
      game.scene = 'mall';
      updateCamera(game.level!, true);
      break;
    case 'toTitle':
      toTitle(game);
      break;
    case 'nextLoop':
      game.run!.loop++;
      startLevel(game);
      break;
    case 'toClear':
      toClear(game);
      break;
  }
}

function startGameOver(game: Game): void {
  game.scene = 'gameover';
  game.overlay = null;
  game.cont = null;
  game.over = { phase: 'closing', t: 0 };
  game.hiScore = Math.max(game.hiScore, game.run!.score);
  game.fx = createFx();
  sfx(game, 'chime');
}

/** A life is gone. Returns true if the agent should respawn right away. */
function loseLife(game: Game, from: 'mall' | 'store'): boolean {
  const run = game.run!;
  run.lives--;
  run.powers = afterDeath(run.powers);
  if (run.lives > 0) return true;
  game.overlay = null;
  game.hiScore = Math.max(game.hiScore, run.score);
  if (run.continues > 0) {
    game.scene = 'continue';
    game.cont = { t: 0, from };
  } else startGameOver(game);
  return false;
}

export function respawnInMall(game: Game): void {
  const L = game.level!;
  const p = L.player;
  const { floor, x } = p.safe;
  Object.assign(p, {
    x, y: FLOOR_Y[floor]!, floor, state: 'ground', vx: 0, vy: 0, duck: false, kick: false, car: null,
    roof: null, esc: null, frozen: 0, slide: 0, deathT: 0, deathCause: null, invuln: RESPAWN_INVULN,
    stillT: 0, fallFrom: FLOOR_Y[floor]!, riding: false,
  });
  L.spies = [];
  L.bullets = [];
  L.cop.chase = 0;
  L.cop.cool = 240;
  L.spawnT = Math.max(L.spawnT, 150);
  game.fx.bubbles = [];
  updateCamera(L, true);
}

/** Speech bubbles stay attached to whoever is talking. */
function anchorBubbles(game: Game): void {
  const L = game.level;
  const S = game.store;
  for (const b of game.fx.bubbles) {
    const f = b.follow;
    if (!f || !L) continue;
    if (game.scene === 'store' && S) {
      if (f.type !== 'guard') continue;
      const g = S.guards.find((o) => o.id === f.id);
      if (g) [b.x, b.y] = [g.x, g.y - 14];
      continue;
    }
    if (f.type === 'spy') {
      const s = L.spies.find((o) => o.id === f.id);
      if (s) [b.x, b.y] = [s.x, FLOOR_Y[s.floor]! - 30];
    } else if (f.type === 'walker') {
      b.x = L.walkers[f.i]!.x;
    } else if (f.type === 'cop') {
      [b.x, b.y] = [L.cop.x, FLOOR_Y[L.cop.floor]! - 34];
    } else if (f.type === 'player') {
      [b.x, b.y] = [L.player.x, L.player.y - 30];
    }
  }
}

function stepOverlay(game: Game, pad: Pad): boolean {
  if (game.overlay) {
    game.overlayT++;
    const close = game.overlay === 'map' ? pad.pressed.select || pad.pressed.start : pad.pressed.start;
    if (close) {
      game.overlay = null;
      sfx(game, 'pause');
    }
    return true;
  }
  const L = game.level!;
  const alive = game.scene === 'store' ? game.store!.death === 0 : L.player.state !== 'dying';
  if (L.arrival || !alive) return false;
  if (pad.pressed.select || pad.pressed.start) {
    game.overlay = pad.pressed.select ? 'map' : 'pause';
    game.overlayT = 0;
    sfx(game, 'pause');
    return true;
  }
  return false;
}

function stepTitle(game: Game, pad: Pad): void {
  const t = game.title;
  t.t++;
  if (t.secretT > 0) t.secretT++;
  if (pushKonami(t.konami, pad.pressed)) {
    t.blackFriday = true;
    t.secretT = 1;
    sfx(game, 'secret');
  }
  if (pad.pressed.start) {
    sfx(game, 'powerup');
    game.fade = { t: 0, to: { type: 'startRun' } };
  }
}

function stepContinue(game: Game, pad: Pad): void {
  const c = game.cont!;
  const run = game.run!;
  c.t++;
  if (c.t % 60 === 1 && c.t <= CONTINUE_SECONDS * 60) sfx(game, 'beep');
  if (c.t > 30 && pad.pressed.start) {
    run.continues--;
    run.lives = START_LIVES;
    run.powers = noPowers();
    game.scene = c.from;
    game.cont = null;
    if (c.from === 'store' && game.store) respawnInStore(game, game.store);
    else {
      game.scene = 'mall';
      respawnInMall(game);
    }
    sfx(game, 'powerup');
    showBanner(game.fx, ['WELCOME BACK, AGENT'], 90);
  } else if (c.t > CONTINUE_SECONDS * 60) {
    startGameOver(game);
  }
}

function stepClear(game: Game, pad: Pad): void {
  const c = game.clear!;
  c.t++;
  if (c.phase === 'tally' && c.t < 240 && c.t % 8 === 0 && c.t > 90) sfx(game, 'tick');
  const skip = pad.pressed.start && c.t > 20;
  if (!skip && c.t < CLEAR_PHASES[c.phase]) return;
  if (c.phase === 'tally') {
    c.phase = 'paper';
    c.t = 0;
    sfx(game, 'thud');
  } else if (c.phase === 'paper') {
    c.phase = 'post';
    c.t = 0;
    sfx(game, 'flash');
  } else {
    game.fade = { t: 0, to: { type: 'nextLoop' } };
  }
}

function stepGameOver(game: Game, pad: Pad): void {
  const o = game.over!;
  o.t++;
  if (o.phase === 'closing') {
    if (o.t > 40 && o.t < 190 && o.t % 4 === 0) sfx(game, 'blip');
    if (o.t >= CLOSING_FRAMES) {
      o.phase = 'final';
      o.t = 0;
    }
  } else if ((o.t > 60 && pad.pressed.start) || o.t === FINAL_FRAMES) {
    game.fade = { t: 0, to: { type: 'toTitle' } };
  }
}

/** Advance the whole game by one step. */
export function stepGame(game: Game, pad: Pad): GameEvent[] {
  game.events = [];
  game.frame++;
  if (game.fade) {
    const f = game.fade;
    f.t++;
    if (f.t === FADE_FRAMES) applyTransition(game, f.to);
    if (f.t >= FADE_FRAMES * 2) game.fade = null;
    return game.events;
  }
  switch (game.scene) {
    case 'splash': {
      const skip = BUTTONS.some((b) => pad.pressed[b]);
      for (const signal of stepSplash(game.splash, skip)) {
        if (signal === 'jingle') game.events.push({ type: 'splashJingle' });
      }
      if (game.splash.done) toTitle(game);
      break;
    }
    case 'title':
      stepTitle(game, pad);
      break;
    case 'mall': {
      if (stepOverlay(game, pad)) break;
      stepMall(game, pad);
      tickFx(game.fx);
      anchorBubbles(game);
      const p = game.level!.player;
      if (p.state === 'dying' && p.deathT >= DEATH_FRAMES && loseLife(game, 'mall')) respawnInMall(game);
      break;
    }
    case 'store': {
      if (stepOverlay(game, pad)) break;
      stepStore(game, pad);
      tickFx(game.fx);
      anchorBubbles(game);
      const S = game.store!;
      if (S.death >= STORE_DEATH_FRAMES && loseLife(game, 'store')) respawnInStore(game, S);
      break;
    }
    case 'continue':
      stepContinue(game, pad);
      break;
    case 'clear':
      stepClear(game, pad);
      tickFx(game.fx);
      break;
    case 'gameover':
      stepGameOver(game, pad);
      break;
  }
  return game.events;
}
