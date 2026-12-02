/**
 * Top-level game flow: splash -> title -> play (mall <-> stores, map, pause) -> level clear -> next loop,
 * continue, game over. `stepGame` is the single entry point the shell calls 60 times a second.
 */
import { Btn, isPressed, type PadFrame } from '../core/input';
import { splashInfo } from '../splash/flickersoft';
import { COMPLETE_POSTS, HEADLINES } from './copy';
import { floorY, storeById, doorX, type StoreId } from './layout';
import { continueHere, handlePlayerDeathTimer, playerRiding, stepMall, stepMallBackground } from './mall';
import { continueInRoom, createRoom, stepRoom } from './room';
import { POINTS, addScore, emptyPower, jingle, sfx, tickPower, timeBonus } from './rules';
import { newGameState, newLevel, startGame } from './setup';
import type { GameState } from './types';

export { newGameState };

/** Konami code: Up Up Down Down Left Right Left Right B A (extra leading Ups are fine). */
export const KONAMI: readonly number[] = [Btn.Up, Btn.Up, Btn.Down, Btn.Down, Btn.Left, Btn.Right, Btn.Left, Btn.Right, Btn.B, Btn.A];

export function konamiMatched(keys: readonly number[]): boolean {
  if (keys.length < KONAMI.length) return false;
  const tail = keys.slice(-KONAMI.length);
  return tail.every((k, i) => k === KONAMI[i]);
}

const PAD_ORDER = [Btn.Up, Btn.Down, Btn.Left, Btn.Right, Btn.B, Btn.A, Btn.Select, Btn.Start];

export const FADE_FRAMES = 30;
export const CLEAR_PHASE = { drive: 300, news: 300, post: 330 } as const;
export const CONTINUE_SECONDS = 9;
export const GAMEOVER_CLOSING = 300;
export const GAMEOVER_FINAL = 300;

function tickFx(g: GameState): void {
  const fx = g.fx;
  for (const b of fx.bubbles) b.t--;
  fx.bubbles = fx.bubbles.filter((b) => b.t > 0);
  for (const p of fx.popups) {
    p.t--;
    if (p.t % 2 === 0) p.y -= 0.5;
  }
  fx.popups = fx.popups.filter((p) => p.t > 0);
  if (fx.banner && --fx.banner.t <= 0) fx.banner = null;
  if (fx.shake > 0) fx.shake--;
  if (fx.flash > 0) fx.flash--;
  if (fx.photoStrip > 0) fx.photoStrip--;
  // bubbles follow their speaker
  const l = g.level;
  if (!l) return;
  for (const b of fx.bubbles) {
    if (b.follow === undefined) continue;
    if (b.scene === 'mall') {
      const s = l.spies.find((sp) => sp.id === b.follow);
      if (s) {
        b.x = s.x;
        b.y = s.y - 26;
      } else if (b.follow === -2) {
        b.x = l.cop.x;
        b.y = floorY(l.cop.floor) - 26;
      }
    } else if (l.room) {
      const gd = l.room.guards.find((x) => x.id === b.follow);
      if (gd) {
        b.x = gd.x;
        b.y = gd.y - 14;
      }
    }
  }
}

function enterStore(g: GameState, id: StoreId): void {
  const l = g.level!;
  l.room = createRoom(g, id);
  g.scene = 'store';
  g.fx.bubbles = g.fx.bubbles.filter((b) => b.scene !== 'mall');
  l.bullets = [];
}

function exitStore(g: GameState): void {
  const l = g.level!;
  const id = l.room!.storeId;
  const s = storeById(id);
  l.room = null;
  g.scene = 'mall';
  const p = l.player;
  p.x = doorX(s);
  p.y = floorY(s.floor);
  p.vx = 0;
  p.vy = 0;
  p.airborne = false;
  p.support = 'floor';
  p.car = -1;
  p.mode = 'normal';
  p.face = 1;
  p.invuln = Math.max(p.invuln, 40);
  l.safe = { x: p.x, y: p.y };
  // spies right at the door would be unfair
  l.spies = l.spies.filter((sp) => !(Math.abs(sp.y - p.y) < 8 && Math.abs(sp.x - p.x) < 48));
  g.fx.bubbles = g.fx.bubbles.filter((b) => b.scene !== 'store');
}

function beginLevelClear(g: GameState): void {
  const l = g.level!;
  g.mode = 'levelclear';
  g.overlay = null;
  g.clear = {
    phase: 'drive',
    t: 0,
    timeBonus: timeBonus(l.time),
    headline: g.rng.pick(HEADLINES),
    post: g.rng.pick(COMPLETE_POSTS),
    applied: false,
  };
  jingle(g, 'levelclear');
}

function nextLoop(g: GameState): void {
  g.loop++;
  g.mode = 'play';
  g.scene = 'mall';
  g.clear = null;
  g.level = newLevel(g.rng, g.loop, g.blackFriday);
  g.fx.bubbles = [];
  g.fx.popups = [];
  g.fx.banner = null;
}

function outOfLives(g: GameState): void {
  if (g.continues > 0) {
    g.mode = 'continue';
    g.cont = { t: 0, n: CONTINUE_SECONDS };
    sfx(g, 'beep');
  } else {
    g.mode = 'gameover';
    g.over = { t: 0, phase: 'closing' };
    sfx(g, 'chime');
  }
}

function stepFade(g: GameState): boolean {
  const f = g.fade;
  if (!f) return false;
  f.t++;
  if (!f.done && f.t >= f.dur) {
    f.done = true;
    if (f.action === 'enterStore' && f.store) enterStore(g, f.store);
    else if (f.action === 'exitStore') exitStore(g);
    else if (f.action === 'levelClear') {
      g.fade = null;
      beginLevelClear(g);
      return true;
    }
  }
  if (f.t >= f.dur * 2) g.fade = null;
  return f.t < f.dur; // gameplay frozen during fade-out
}

function stepPlay(g: GameState, pad: PadFrame): void {
  const l = g.level!;
  // overlays: map (Select) and pause (Start) freeze every timer
  if (g.overlay) {
    if (g.overlay === 'map' && (isPressed(pad, Btn.Select) || isPressed(pad, Btn.Start) || isPressed(pad, Btn.B))) {
      g.overlay = null;
      sfx(g, 'pause');
    } else if (g.overlay === 'pause' && isPressed(pad, Btn.Start)) {
      g.overlay = null;
      sfx(g, 'pause');
    }
    return;
  }
  const arriving = l.arrival.phase !== 'done';
  if (!g.fade && !arriving) {
    if (isPressed(pad, Btn.Start)) {
      g.overlay = 'pause';
      sfx(g, 'pause');
      return;
    }
    if (isPressed(pad, Btn.Select)) {
      g.overlay = 'map';
      sfx(g, 'pause');
      return;
    }
  }
  tickFx(g);
  if (stepFade(g)) return;
  if (g.mode !== 'play') return;

  if (!arriving) tickPower(g.power);
  if (g.scene === 'mall') {
    stepMall(g, pad);
    const r = handlePlayerDeathTimer(g);
    if (r === 'out') outOfLives(g);
  } else {
    stepMallBackground(g);
    const r = stepRoom(g, pad);
    if (r === 'exit' && !g.fade) {
      sfx(g, 'door');
      g.fade = { t: 0, dur: FADE_FRAMES, action: 'exitStore', done: false };
    } else if (r === 'out') outOfLives(g);
  }
}

function stepLevelClear(g: GameState, pad: PadFrame): void {
  const c = g.clear!;
  c.t++;
  if (c.phase === 'drive' && !c.applied && c.t >= 120) {
    c.applied = true;
    addScore(g, c.timeBonus + POINTS.clear);
  }
  const skip = isPressed(pad, Btn.Start);
  const done = skip || c.t >= CLEAR_PHASE[c.phase];
  if (!done) return;
  if (c.phase === 'drive') {
    if (!c.applied) {
      c.applied = true;
      addScore(g, c.timeBonus + POINTS.clear);
    }
    c.phase = 'news';
    c.t = 0;
    sfx(g, 'blip');
  } else if (c.phase === 'news') {
    c.phase = 'post';
    c.t = 0;
    sfx(g, 'camera');
  } else nextLoop(g);
}

function stepContinue(g: GameState, pad: PadFrame): void {
  const c = g.cont!;
  c.t++;
  if (isPressed(pad, Btn.Start)) {
    g.continues--;
    g.lives = 3;
    g.power = emptyPower();
    g.mode = 'play';
    g.cont = null;
    const l = g.level!;
    if (g.scene === 'mall') continueHere(g);
    else if (l.room) continueInRoom(g, l.room);
    sfx(g, 'powerup');
    return;
  }
  if (c.t % 60 === 0) {
    c.n--;
    if (c.n < 0) {
      g.mode = 'gameover';
      g.over = { t: 0, phase: 'closing' };
      g.cont = null;
      sfx(g, 'chime');
      return;
    }
    sfx(g, 'beep');
  }
}

function stepGameOver(g: GameState, pad: PadFrame): void {
  const o = g.over!;
  o.t++;
  if (o.phase === 'closing') {
    if (o.t === 30) jingle(g, 'gameover');
    if (o.t % 3 === 0 && o.t > 40 && o.t < 160) sfx(g, 'blip');
    if (o.t >= GAMEOVER_CLOSING || (o.t > 60 && isPressed(pad, Btn.Start))) {
      o.phase = 'final';
      o.t = 0;
    }
  } else if (o.t >= GAMEOVER_FINAL || (o.t > 30 && isPressed(pad, Btn.Start))) {
    toTitle(g);
  }
}

export function toTitle(g: GameState): void {
  g.mode = 'title';
  g.title = { t: 0, keys: [], blackFriday: false, bfFlash: 0 };
  g.level = null;
  g.overlay = null;
  g.scene = 'mall';
  g.over = null;
  g.cont = null;
  g.clear = null;
  g.fade = null;
  g.fx = { bubbles: [], popups: [], banner: null, shake: 0, flash: 0, photoStrip: 0 };
}

function stepTitle(g: GameState, pad: PadFrame): void {
  const t = g.title;
  t.t++;
  if (t.bfFlash > 0) t.bfFlash++;
  for (const b of PAD_ORDER) {
    if (!isPressed(pad, b) || b === Btn.Start || b === Btn.Select) continue;
    t.keys.push(b);
    if (t.keys.length > 32) t.keys.shift();
    if (!t.blackFriday && konamiMatched(t.keys)) {
      t.blackFriday = true;
      t.bfFlash = 1;
      sfx(g, 'oneup');
    }
  }
  if (isPressed(pad, Btn.Start)) {
    startGame(g, t.blackFriday);
    sfx(g, 'pause');
  }
}

/** Advance the whole game by one 60 Hz frame. */
export function stepGame(g: GameState, pad: PadFrame): void {
  g.events = [];
  g.frame++;
  switch (g.mode) {
    case 'splash': {
      g.splashT++;
      const info = splashInfo(g.splashT);
      if (info.jingle) jingle(g, 'flickersoft');
      if (info.done || (g.splashT > 5 && pad.pressed !== 0)) toTitle(g);
      break;
    }
    case 'title':
      stepTitle(g, pad);
      break;
    case 'play':
      stepPlay(g, pad);
      break;
    case 'levelclear':
      tickFx(g);
      stepLevelClear(g, pad);
      break;
    case 'continue':
      stepContinue(g, pad);
      break;
    case 'gameover':
      stepGameOver(g, pad);
      break;
  }
}

// ---------------- music selection (pure) ----------------
export type MusicId =
  | 'title' | 'mall' | 'alarm' | 'elevator' | 'booth'
  | 'store_f12' | 'store_radioshock' | 'store_kgb' | 'store_hotspy' | 'store_footlock'
  | 'store_sambaddy' | 'store_crookstone' | 'store_sharper' | 'store_spenders' | 'store_gamestonk';

export function musicFor(g: GameState): MusicId | null {
  switch (g.mode) {
    case 'title':
      return 'title';
    case 'play': {
      const l = g.level!;
      if (g.scene === 'store' && l.room) {
        if (l.room.booth) return 'booth';
        return `store_${l.room.storeId}` as MusicId;
      }
      if (l.arrival.phase !== 'done') return 'mall';
      if (playerRiding(g).inside) return 'elevator';
      return l.alarm ? 'alarm' : 'mall';
    }
    default:
      return null;
  }
}

export function humOn(g: GameState): boolean {
  return g.mode === 'play' && !g.overlay && playerRiding(g).moving;
}
