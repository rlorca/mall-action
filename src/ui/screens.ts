// Full-screen states: title, directory, pause, continue, game over and the
// level-clear sequence.
import { HUD_H, UI_H, UI_W, secs } from '../core/constants';
import {
  CLEAR_COPY, CONTINUE_COPY, GAMEOVER_COPY, HEADLINES, MAP_COPY, PAPER_COPY, PAUSE_COPY, TITLE_COPY,
} from '../data/copy';
import { CONTINUE_FRAMES, OVER_SHUTTER_FRAMES, continueCount } from '../rules/level';
import type { Game } from '../rules/types';
import type { ViewRect } from '../render/view';
import { portrait } from './art';
import { wrap } from './font';
import { drawSchematic, STORE_FILL } from './map';
import { drawSpygram } from './overlays';
import type { Painter } from './painter';

/** The strip of the title screen where the 3D storefronts pan past. */
export const TITLE_RECT: ViewRect = { x: 0, y: 188, w: UI_W, h: 114 };

const NIGHT: Array<[number, string]> = [[0, '#07041a'], [0.55, '#241657'], [1, '#7a3f8f']];

export function drawTitle(p: Painter, g: Game): void {
  const t = g.title.t;
  p.gradient(0, 0, UI_W, TITLE_RECT.y, NIGHT);
  const below = TITLE_RECT.y + TITLE_RECT.h;
  p.gradient(0, below, UI_W, UI_H - below, [[0, '#241657'], [1, '#07041a']]);
  for (let i = 0; i < 70; i++) {
    const x = (i * 137 + 23) % UI_W;
    const y = (i * 89 + 7) % 170;
    if ((t + i * 23) % 120 > 12) p.rect(x, y, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1, i % 5 ? '#d2d0dc' : '#ffd23f');
  }
  // Moon.
  for (let r = -14; r <= 14; r += 2) {
    const half = Math.floor(Math.sqrt(196 - r * r) / 2) * 2;
    p.rect(420 - half, 40 + r, half * 2, 2, '#f6f1e4');
  }
  p.rect(424, 32, 6, 4, '#e9d8b4');
  p.rect(411, 43, 4, 4, '#e9d8b4');

  const logo = (text: string, y: number, color: string, lower: string): void => {
    p.text(text, UI_W / 2 + 5, y + 5, { size: 8, align: 'center', color: '#e23fa8', shadow: false });
    p.text(text, UI_W / 2 + 2, y + 2, { size: 8, align: 'center', color: '#120c24', shadow: false });
    p.text(text, UI_W / 2, y, { size: 8, align: 'center', color, lower, shadow: false });
  };
  logo(TITLE_COPY.logoTop, 14, '#ffe46b', '#ff7a2c');
  logo(TITLE_COPY.logoBottom, 76, '#8ff6ff', '#2f6bff');
  p.text(TITLE_COPY.subtitle, UI_W / 2, 142, { size: 2, align: 'center', color: '#f6f1e4' });
  p.text(TITLE_COPY.credit, UI_W / 2, 162, { align: 'center', color: '#b4a2e6' });
  p.text(`${TITLE_COPY.highScore} ${String(g.highScore).padStart(6, '0')}`, UI_W / 2, 174, { align: 'center', color: '#ffd23f' });
  p.rect(0, TITLE_RECT.y - 2, UI_W, 2, '#4fe0e8');
  p.rect(0, below, UI_W, 2, '#e23fa8');

  if (t % 60 < 40) p.text(TITLE_COPY.pressStart, UI_W / 2, 314, { size: 2, align: 'center' });
  p.text(TITLE_COPY.hint, UI_W / 2, 342, { align: 'center', color: '#a4a2b4' });

  if (g.title.blackFriday) {
    const hot = t % 20 < 10;
    p.panel(70, 205, 340, 78, hot ? '#e0243a' : '#120c24', '#ffd23f', 3, 0.96);
    p.text(TITLE_COPY.blackFriday, UI_W / 2, 219, { size: 4, align: 'center', color: hot ? '#fff' : '#ffd23f' });
    p.text(TITLE_COPY.discount, UI_W / 2, 258, { size: 2, align: 'center', color: hot ? '#ffd23f' : '#fff' });
  }
}

export function drawMap(p: Painter, g: Game): void {
  p.rect(0, 0, UI_W, UI_H, '#0d0820');
  for (let x = 0; x < UI_W; x += 24) p.rect(x, 38, 1, 240, '#1b1446');
  for (let y = 38; y < 280; y += 24) p.rect(0, y, UI_W, 1, '#1b1446');
  p.panel(4, 4, UI_W - 8, UI_H - 8, 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 0);
  p.text(MAP_COPY.title, UI_W / 2, 11, { size: 3, align: 'center', color: '#ffd23f', lower: '#ff7a2c' });
  drawSchematic(p, g, { x: 34, y: 50, w: 434, h: 222 }, { names: true });

  const swatch = (x: number, y: number, fill: string, border: string, label: string): void => {
    p.panel(x, y, 14, 9, fill, border, 1);
    p.text(label, x + 20, y + 1);
  };
  swatch(34, 282, STORE_FILL.package, '#f6f1e4', MAP_COPY.package);
  swatch(142, 282, STORE_FILL.cleared, '#f6f1e4', MAP_COPY.cleared);
  swatch(250, 282, STORE_FILL.shop, '#f6f1e4', MAP_COPY.shop);
  swatch(364, 282, STORE_FILL.closed, '#6d6b80', MAP_COPY.closed);
  swatch(34, 296, '#ff4d6d', '#fff', MAP_COPY.you);
  swatch(142, 296, '#e9d8b4', '#7a4a2b', MAP_COPY.car);
  if (g.player.powers.radar) p.text('! RADAR', 270, 297, { color: '#ffd23f' });

  const items = g.player.inventory.length ? g.player.inventory.join(', ') : MAP_COPY.noItems;
  const lines = wrap(`${MAP_COPY.items} ${items}`, 70);
  // Long hoards show their latest finds.
  lines.slice(0, 3).forEach((line, i) => p.text(line, 34, 313 + i * 11, { color: '#a8dcc4' }));
  p.text(MAP_COPY.close, UI_W - 14, 348, { align: 'right', color: '#a4a2b4' });
}

export function drawPause(p: Painter, g: Game): void {
  p.rect(0, HUD_H, UI_W, UI_H - HUD_H, '#05030f', 0.66);
  if (g.frame % 50 < 34) p.text(PAUSE_COPY.pause, UI_W / 2, 150, { size: 6, align: 'center', color: '#ffe46b', lower: '#ff7a2c' });
  p.text(PAUSE_COPY.resume, UI_W / 2, 214, { align: 'center', color: '#d2d0dc' });
}

export function drawContinue(p: Painter, g: Game): void {
  p.rect(0, HUD_H, UI_W, UI_H - HUD_H, '#05030f', 0.9);
  const count = continueCount(g.continueT);
  p.text(CONTINUE_COPY.title, UI_W / 2, 62, { size: 5, align: 'center', color: '#ffd23f' });
  const pulse = g.continueT % 60 < 8 ? 14 : 13;
  p.text(String(g.continueT >= CONTINUE_FRAMES ? 0 : count), UI_W / 2 + 1, 130, { size: pulse, align: 'center', color: count <= 3 ? '#ff2e46' : '#f6f1e4' });
  p.text(CONTINUE_COPY.left(g.player.continues), UI_W / 2, 260, { size: 2, align: 'center', color: '#8fc8ff' });
  if (g.frame % 40 < 28) p.text(CONTINUE_COPY.press, UI_W / 2, 300, { size: 2, align: 'center' });
}

export function drawGameOver(p: Painter, g: Game): void {
  const t = g.overT;
  if (t < OVER_SHUTTER_FRAMES) {
    // Metal shutters roll down over the storefronts and the agent.
    const drop = Math.max(0, Math.min(1, (t - 70) / 230));
    const height = Math.round((UI_H - HUD_H) * drop);
    for (let y = height; y > -14; y -= 14) {
      const top = HUD_H + Math.max(0, y - 14);
      const h = HUD_H + y - top;
      if (h <= 0) continue;
      p.rect(0, top, UI_W, h, '#7d7b92');
      p.rect(0, top, UI_W, Math.min(3, h), '#b8b6c8');
      p.rect(0, top + h - 2, UI_W, 2, '#3c3a4a');
    }
    if (height > 6) p.rect(0, HUD_H + height - 6, UI_W, 6, '#2a2836');
    let typed = Math.floor((t - 20) / 4);
    if (typed > 0) {
      p.panel(50, 144, 380, 66, '#120c24', '#ffd23f', 3);
      GAMEOVER_COPY.typewriter.forEach((line, i) => {
        const shown = line.slice(0, Math.max(0, typed));
        p.text(shown, UI_W / 2 - (line.length * 12 - 2) / 2, 156 + i * 26, { size: 2 });
        typed -= line.length;
      });
    }
    return;
  }
  p.rect(0, HUD_H, UI_W, UI_H - HUD_H, '#05030f');
  p.text(GAMEOVER_COPY.title, UI_W / 2, 110, { size: 6, align: 'center', color: '#ff4d6d', lower: '#8f1230' });
  p.text(`${GAMEOVER_COPY.score} ${String(g.player.score).padStart(6, '0')}`, UI_W / 2, 190, { size: 2, align: 'center' });
  p.text(`${GAMEOVER_COPY.highScore} ${String(g.highScore).padStart(6, '0')}`, UI_W / 2, 220, { size: 2, align: 'center', color: '#ffd23f' });
}

function newspaper(p: Painter, g: Game): void {
  const clear = g.clear!;
  const slide = Math.max(0, 18 - clear.t) * 20;
  const x = 44;
  const y = 22 - slide;
  const w = 392;
  p.panel(x, y, w, 312, '#efe6cf', '#4a2c1d', 2);
  p.text(PAPER_COPY.masthead, UI_W / 2, y + 12, { size: 4, align: 'center', color: '#120c24', shadow: false });
  p.rect(x + 12, y + 46, w - 24, 2, '#120c24');
  p.text(PAPER_COPY.dateline, UI_W / 2, y + 52, { align: 'center', color: '#4a2c1d', shadow: false });
  p.rect(x + 12, y + 63, w - 24, 1, '#120c24');
  const headline = HEADLINES[clear.headline];
  headline.forEach((line, i) => p.text(line, UI_W / 2, y + 74 + i * 20, { size: 2, align: 'center', color: '#120c24', shadow: false }));
  const below = y + 80 + headline.length * 20;
  const photoH = y + 296 - below - 14;
  portrait(p, x + 14, below, 170, photoH, 'cool', 1);
  p.text(PAPER_COPY.photo, x + 99, below + photoH + 5, { align: 'center', color: '#4a2c1d', shadow: false });
  for (let column = 0; column < 2; column++) {
    for (let i = 0; i < Math.floor((photoH + 12) / 8); i++) {
      p.rect(x + 196 + column * 94, below + i * 8, 84 - ((i * 7 + column * 13) % 4) * (i % 5 === 4 ? 14 : 2), 3, '#8a8070');
    }
  }
}

export function drawClear(p: Painter, g: Game): void {
  const clear = g.clear!;
  const hint = (): void => {
    if (g.frame % 50 < 34) p.text(CLEAR_COPY.skip, UI_W - 10, UI_H - 14, { align: 'right', color: '#d2d0dc' });
  };
  if (clear.phase === 'drive') {
    p.text(CLEAR_COPY.title, UI_W / 2, 24, { size: 3, align: 'center', color: '#ffe46b', lower: '#ff7a2c' });
    hint();
    return;
  }
  p.rect(0, 0, UI_W, UI_H, '#05030f', 0.72);
  if (clear.phase === 'tally') {
    p.panel(52, 36, 376, 288, '#1b1446', '#4fe0e8', 3);
    p.text(CLEAR_COPY.title, UI_W / 2, 52, { size: 3, align: 'center', color: '#ffd23f' });
    const rows: Array<[string, string]> = [
      [CLEAR_COPY.packages, `${clear.tally.packages}/6`],
      [CLEAR_COPY.timeBonus, String(clear.tally.timeBonus)],
      [CLEAR_COPY.clearBonus, String(clear.tally.clearBonus)],
      [CLEAR_COPY.total, String(clear.tally.total).padStart(6, '0')],
    ];
    rows.forEach(([label, value], i) => {
      if (clear.t < 25 + i * 35) return;
      const y = 104 + i * 36 + (i === 3 ? 8 : 0);
      if (i === 3) p.rect(76, y - 12, 328, 2, '#4fe0e8');
      p.text(label, 80, y, { size: 2, color: i === 3 ? '#9be15d' : '#f6f1e4' });
      p.text(value, 400, y, { size: 2, align: 'right', color: i === 3 ? '#9be15d' : '#ffd23f' });
    });
    if (clear.t > secs(2.8)) p.text(CLEAR_COPY.loop(g.loop), UI_W / 2, 274, { size: 3, align: 'center', color: '#ff62c0' });
  } else if (clear.phase === 'paper') {
    newspaper(p, g);
  } else {
    const slide = Math.max(0, 12 - clear.t) * 28;
    drawSpygram(p, clear.post, clear.t, { x: 108, y: 30 + slide, w: 264, h: 296 }, false);
  }
  hint();
}
