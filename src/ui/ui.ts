// Composes the 2D layer for the current state of the game.
import { UI_H, UI_W } from '../core/constants';
import { GALLERY_COPY } from '../data/copy';
import { project, type View3D } from '../render/view';
import type { Label } from '../render/gallery';
import type { Game } from '../rules/types';
import { drawHud } from './hud';
import {
  drawBanner, drawBubbles, drawFade, drawKioskPanel, drawPhotoStrip, drawPopups, drawSelfie, drawStoreOverlay,
} from './overlays';
import type { Painter } from './painter';
import { drawClear, drawContinue, drawGameOver, drawMap, drawPause, drawTitle } from './screens';

export function drawGameUi(p: Painter, g: Game, view: View3D): void {
  p.clear();
  switch (g.screen) {
    case 'title':
      drawTitle(p, g);
      return;
    case 'levelclear':
      drawClear(p, g);
      return;
    case 'gameover':
      drawGameOver(p, g);
      drawHud(p, g);
      return;
    default:
      break;
  }
  if (g.overlay === 'map') {
    drawMap(p, g);
    return;
  }
  drawPopups(p, g, view);
  if (g.scene === 'store' && g.store) drawStoreOverlay(p, g, view);
  drawBubbles(p, g, view);
  drawKioskPanel(p, g, view);
  if (g.scene === 'mall') drawPhotoStrip(p, g, view);
  drawFade(p, g);
  drawHud(p, g);
  drawSelfie(p, g);
  drawBanner(p, g);
  if (g.alarm && g.scene === 'mall' && g.frame % 60 < 8) p.rect(0, 28, UI_W, 3, '#ff2e46');
  if (g.screen === 'continue') drawContinue(p, g);
  else if (g.overlay === 'pause') drawPause(p, g);
}

export function drawGalleryUi(
  p: Painter, title: string, page: number, pages: number, labels: Label[], view: View3D,
): void {
  p.clear();
  p.rect(0, 0, UI_W, 24, '#0d0820', 0.92);
  p.text(`${GALLERY_COPY.title}: ${title}`, 8, 9, { color: '#ffd23f' });
  p.text(`${page + 1}/${pages}`, UI_W - 8, 9, { align: 'right' });
  for (const label of labels) {
    const at = project(view, label.x, label.y, label.z);
    p.text(label.text, Math.round(at.x), Math.round(at.y) + 2, { align: 'center', color: '#a8dcc4' });
  }
  p.rect(0, UI_H - 16, UI_W, 16, '#0d0820', 0.92);
  p.text(GALLERY_COPY.hint, UI_W / 2, UI_H - 11, { align: 'center', color: '#d2d0dc' });
}
