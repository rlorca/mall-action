import { spr } from '../art/registry';
import { drawText, drawTiny, tinyWidth } from '../core/font';
import { C } from '../core/palette';
import type { Surface } from '../core/surface';
import { FLOOR_NAMES, POWER_SHORT, T } from '../game/copy';
import type { Game } from '../game/game';
import { HUD_H, PACKAGE_COUNT, SCREEN_W } from '../game/layout';
import { activeTimed } from '../game/powerups';

const PANEL_X = 218;
const PANEL_W = 37;

export function drawHud(g: Surface, game: Game): void {
  const { run } = game;
  g.rect(0, 0, SCREEN_W, HUD_H, C.black);
  drawText(g, String(run.score).padStart(6, '0'), 3, 1, C.white);
  drawText(g, 'PKG ' + run.packages + '/' + PACKAGE_COUNT, 58, 1, run.packages >= PACKAGE_COUNT ? C.lgreen : C.red);
  g.sprite(spr('headIcon'), 122, 1);
  drawText(g, String(run.lives), 131, 1, C.white);
  drawTiny(g, T.loop(run.loop), 3, 10, C.grey);
  if (run.power.armor) g.sprite(spr('armorIcon'), 146, 1);
  if (run.power.radar) g.sprite(spr('radarIcon'), 156, 1);
  const p = activeTimed(run.power);
  if (p) {
    const label = POWER_SHORT[p.id];
    drawTiny(g, label, 122, 10, C.yellow);
    const x = 122 + tinyWidth(label) + 3;
    const w = 212 - x;
    g.rect(x, 10, w, 5, C.dark);
    g.rect(x, 11, Math.max(1, Math.round(w * p.left)), 3, p.left < 0.25 && (game.t >> 3) & 1 ? C.red : C.lime);
  }
  if (run.alarm && (run.levelT >> 4) & 1) drawText(g, T.hudAlarm, 166, 1, C.red);
  drawPanel(g, game);
}
/** Elevator-style LED: the floor, or the store's name running past. */
function drawPanel(g: Surface, game: Game): void {
  g.box(PANEL_X, 1, PANEL_W, 13, C.ink, C.dgrey);
  g.within(PANEL_X + 2, 2, PANEL_W - 4, 11, () => {
    if (game.store) {
      const s = game.store.def.name;
      const w = s.length * 8 + PANEL_W;
      drawText(g, s, PANEL_X + PANEL_W - Math.floor((game.store.t / 1.5) % w), 4, C.lorange);
      return;
    }
    const m = game.mall;
    const name = FLOOR_NAMES[m.pFloor];
    if (m.riding === 'moving') {
      const dir = m.cars[m.p.shaft]!.dir;
      const k = (game.t >> 2) % 3;
      for (let i = 0; i < 3; i++) {
        const y = dir < 0 ? 10 - ((i * 3 + k) % 9) : 4 + ((i * 3 + k) % 9);
        g.rect(PANEL_X + 5, y, 5, 1, C.red);
        g.px(PANEL_X + 7, y + dir, C.red);
      }
    }
    drawText(g, name, PANEL_X + (m.riding === 'moving' ? 16 : 19 - name.length * 4), 4, C.red);
  });
}
