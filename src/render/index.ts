import { centerText } from '../core/font';
import { C } from '../core/palette';
import type { Surface } from '../core/surface';
import { FADE_T, type Game } from '../game/game';
import { HUD_H, SCREEN_H, SCREEN_W } from '../game/layout';
import { drawBanner } from './common';
import { drawHud } from './hud';
import { drawMall } from './mallView';
import { drawClear, drawContinue, drawGameOver, drawMap, drawPause, drawTitle, setClock } from './screens';
import { drawStore } from './storeView';

/** Draws the whole frame from the game's state. Reads everything, changes nothing. */
export function render(g: Surface, game: Game, clock: number): void {
  setClock(clock);
  g.origin(0, 0);
  g.clip();
  switch (game.scene) {
    case 'title': drawTitle(g, game); break;
    case 'mall':
    case 'store': drawPlay(g, game); break;
    case 'clear': drawClear(g, game); break;
    case 'continue': drawContinue(g, game); break;
    case 'gameover':
      drawGameOver(g, game);
      if (game.t < 400) drawHud(g, game);
      break;
  }
  const level = Math.round((game.fade / FADE_T) * 4);
  if (level) g.shade(0, 0, SCREEN_W, SCREEN_H, level);
}
function drawPlay(g: Surface, game: Game): void {
  if (game.overlay === 'map') return drawMap(g, game);
  if (game.scene === 'store') drawStore(g, game);
  else drawMall(g, game);
  drawHud(g, game);
  if (game.run.banner) drawBanner(g, game.run.banner, game.scene === 'store' ? HUD_H + 60 : HUD_H + 3);
  if (game.overlay === 'pause') drawPause(g);
}
/** Confirmation for the C and M keys, on top of anything. */
export function drawToast(g: Surface, text: string): void {
  const w = text.length * 8 + 13;
  g.origin(0, 0);
  g.clip();
  g.box(SCREEN_W - w - 4, SCREEN_H - 23, w, 17, C.black, C.lgreen);
  centerText(g, text, SCREEN_W - w / 2 - 4, SCREEN_H - 18, C.lgreen);
}
