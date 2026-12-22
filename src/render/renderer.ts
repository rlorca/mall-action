/** Composes one 256x240 frame from the game state. */
import { C } from '../art/palette';
import { drawSplash } from '../splash/draw';
import { FADE_FRAMES } from '../game/game';
import { TEXT } from '../game/copy';
import { drawMall, type View } from './mallView';
import { drawStore } from './storeView';
import { drawHud } from './hud';
import { drawBanner } from './fxView';
import { drawKiosk, drawMap, drawPause, drawPhotoStrip, drawSpygram } from './overlays';
import { drawClear, drawClosing, drawContinue, drawGameOver, drawTitle } from './screens';
import type { Gfx } from './gfx';
import type { Game } from '../game/types';

export interface Toast {
  text: string;
  t: number;
}

function shakeOffset(game: Game): [number, number] {
  if (game.fx.shake <= 0) return [0, 0];
  return [((game.frame * 7) % 5) - 2, ((game.frame * 11) % 5) - 2];
}

function mallScene(g: Gfx, game: Game): void {
  const L = game.level!;
  const [dx, dy] = shakeOffset(game);
  const view: View = { x: L.cam.x + dx, y: L.cam.y + dy };
  drawMall(g, game, view);
  drawHud(g, game);
  drawBanner(g, game.fx, 20, game.frame);
  drawKiosk(g, game);
  drawPhotoStrip(g, game);
  if (L.arrival?.phase === 'selfie') drawSpygram(g, L.arrival.post, L.arrival.t, 'roof');
}

function fade(g: Gfx, game: Game): void {
  const f = game.fade;
  if (!f) return;
  const k = f.t < FADE_FRAMES ? f.t / FADE_FRAMES : (FADE_FRAMES * 2 - f.t) / FADE_FRAMES;
  if (k >= 0.8) g.rect(0, 0, 256, 240, C.black);
  else if (k >= 0.55) g.dither(0, 0, 256, 240, C.black, 3);
  else if (k >= 0.3) g.dither(0, 0, 256, 240, C.black, 2);
  else if (k > 0.05) g.dither(0, 0, 256, 240, C.black, 1);
}

export function render(g: Gfx, game: Game, toast: Toast | null): void {
  switch (game.scene) {
    case 'splash':
      drawSplash(g.ctx, game.splash, 256, 240);
      break;
    case 'title':
      drawTitle(g, game);
      break;
    case 'mall':
      mallScene(g, game);
      break;
    case 'store': {
      const [dx, dy] = shakeOffset(game);
      drawStore(g, game, dx, dy);
      drawHud(g, game);
      drawBanner(g, game.fx, 20, game.frame);
      break;
    }
    case 'clear':
      drawClear(g, game);
      break;
    case 'continue':
      drawContinue(g, game);
      break;
    case 'gameover':
      if (game.over!.phase === 'closing') {
        mallScene(g, game);
        drawClosing(g, game);
      } else drawGameOver(g, game);
      break;
  }
  if (game.overlay === 'map') drawMap(g, game);
  else if (game.overlay === 'pause') drawPause(g, game);
  // A phone flash, kept partial so the screen never goes blank.
  if (game.fx.flash > 0) g.dither(0, 16, 256, 224, C.white, game.fx.flash > 4 ? 2 : 1);
  fade(g, game);
  if (toast) {
    const w = toast.text.length * 6 + 9;
    g.panel(252 - w, 222, w, 15, C.black, C.lime);
    g.text(toast.text, 252 - w + 5, 226, C.white);
  }
}

export const TOAST_FRAMES = 90;
export function toastText(kind: 'crt' | 'sound', on: boolean): string {
  if (kind === 'crt') return on ? TEXT.crtOn : TEXT.crtOff;
  return on ? TEXT.soundOn : TEXT.soundOff;
}
