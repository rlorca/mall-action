// The top level of the rules: one call advances the whole game by one frame.
// Nothing here knows about the browser, the screen or the renderer.
import type { Pad } from '../core/input';
import { BUTTONS } from '../core/input';
import { pushKonami } from '../core/konami';
import { createRng, indexExcept } from '../core/rng';
import { PA_EVERY } from '../core/constants';
import { BANNERS, PA_LINES } from '../data/copy';
import { alarmFrames } from './difficulty';
import { createLevel, newPlayer, stepClear, stepContinue, stepDeath, stepGameOver } from './level';
import { createMall, stepMall } from './mall/mall';
import { banner, clearMessages, emit, stepMessages } from './messages';
import { stepPowerups } from './powerups';
import { setupStores } from './setup';
import { stepStore } from './store/store';
import type { Game } from './types';

/** Frames the world holds still while a scene fades in. */
export const FADE_HOLD = 10;
export const FADE_FRAMES = 22;

export function createGame(seed: number): Game {
  const rng = createRng(seed);
  return {
    seed,
    rng,
    frame: 0,
    screen: 'title',
    overlay: null,
    scene: 'mall',
    title: { t: 0, history: [], blackFriday: false },
    player: newPlayer(),
    loop: 1,
    blackFriday: false,
    mall: createMall(createRng(seed ^ 0x5eed)),
    store: null,
    stores: setupStores(createRng(seed ^ 0x5eed), false),
    levelFrames: 0,
    alarm: false,
    paIn: PA_EVERY,
    lastPa: -1,
    fade: null,
    banner: null,
    bannerQueue: [],
    bubbles: [],
    popups: [],
    selfie: null,
    visited: {},
    eggDone: false,
    photoDone: false,
    continueT: 0,
    overT: 0,
    clear: null,
    highScore: 0,
    events: [],
  };
}

export function startGame(g: Game, blackFriday = false): void {
  g.player = newPlayer();
  g.loop = 1;
  g.blackFriday = blackFriday;
  g.visited = {};
  g.eggDone = false;
  g.photoDone = false;
  g.lastPa = -1;
  g.screen = 'play';
  createLevel(g);
}

export function returnToTitle(g: Game): void {
  // A tidy mall behind the title logo.
  g.stores = setupStores(g.rng, false);
  g.mall = createMall(g.rng);
  g.alarm = false;
  clearMessages(g);
  g.selfie = null;
  g.clear = null;
  g.screen = 'title';
  g.title = { t: 0, history: [], blackFriday: false };
  g.blackFriday = false;
  g.overlay = null;
  g.store = null;
  g.scene = 'mall';
  g.fade = null;
}

function stepTitle(g: Game, pad: Pad): void {
  g.title.t++;
  for (const b of BUTTONS) {
    if (b === 'start' || !pad.pressed[b]) continue;
    if (pushKonami(g.title.history, b) && !g.title.blackFriday) {
      g.title.blackFriday = true;
      emit(g, 'konami');
    }
  }
  if (pad.pressed.start) {
    emit(g, 'powerup');
    startGame(g, g.title.blackFriday);
  }
}

const arriving = (g: Game): boolean => {
  const mode = g.mall.agent.mode;
  return g.scene === 'mall' && (mode === 'zip' || mode === 'drop' || mode === 'land' || mode === 'selfie');
};

const dying = (g: Game): boolean =>
  g.scene === 'store' && g.store ? g.store.agent.mode === 'dying' : g.mall.agent.mode === 'dying';

/** The alarm and the mall's announcements run on the level clock. */
function stepLevelClock(g: Game): void {
  g.levelFrames++;
  if (!g.alarm && g.levelFrames >= alarmFrames(g.loop)) {
    g.alarm = true;
    banner(g, BANNERS.alarm, 'alarm', 200);
    emit(g, 'buzzer');
  }
  if (--g.paIn <= 0) {
    g.lastPa = indexExcept(g.rng, PA_LINES.length, g.lastPa);
    banner(g, PA_LINES[g.lastPa], 'pa', 260);
    emit(g, 'chime');
    g.paIn = PA_EVERY;
  }
}

function stepPlay(g: Game, pad: Pad): void {
  if (g.overlay) {
    // Every timer stands still while the map or pause screen is up.
    if (pad.pressed.start || (g.overlay === 'map' && pad.pressed.select)) {
      g.overlay = null;
      emit(g, 'pause');
    }
    return;
  }
  if (g.fade) {
    g.fade.t++;
    if (g.fade.t >= FADE_FRAMES) g.fade = null;
    else if (g.fade.t < FADE_HOLD) return;
  }
  if (pad.pressed.start && !(arriving(g) && g.mall.agent.mode === 'selfie')) {
    g.overlay = 'pause';
    emit(g, 'pause');
    return;
  }
  if (pad.pressed.select && !arriving(g) && !dying(g)) {
    g.overlay = 'map';
    emit(g, 'pause');
    return;
  }
  stepMessages(g);
  if (g.scene === 'store' && g.store) stepStore(g, pad);
  else stepMall(g, pad);
  if (g.screen !== 'play') return;
  if (!arriving(g)) {
    if (!dying(g)) stepLevelClock(g);
    stepPowerups(g);
  }
  stepDeath(g);
}

export function stepGame(g: Game, pad: Pad): void {
  g.frame++;
  switch (g.screen) {
    case 'title':
      stepTitle(g, pad);
      break;
    case 'play':
      stepPlay(g, pad);
      break;
    case 'levelclear':
      stepClear(g, pad);
      break;
    case 'continue':
      stepContinue(g, pad);
      break;
    case 'gameover':
      if (stepGameOver(g, pad)) returnToTitle(g);
      break;
  }
}
