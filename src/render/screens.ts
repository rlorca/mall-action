import { spr } from '../art/registry';
import { centerText, drawText, drawTiny, glyphBits, tinyWidth } from '../core/font';
import { C } from '../core/palette';
import { scale2x } from '../core/sprite';
import type { Surface } from '../core/surface';
import { COMPLETE_POSTS, FLOOR_NAMES, HEADLINES, LIMITS, NEWSPAPER, NEWS_SUB, T, TITLE } from '../game/copy';
import { GAMEOVER, type Game } from '../game/game';
import { ESCALATORS, FLOORS, HUD_H, LEVEL_W, PACKAGE_COUNT, SCREEN_H, SCREEN_W, SHAFTS, STORES, WAGON } from '../game/layout';
import { POINTS } from '../game/run';
import { wrapText } from '../game/text';
import { nightSky } from './common';
import { drawMall } from './mallView';
import { drawSpygram } from './spygram';
import { drawStorefront } from './storefronts';
import { drawStore } from './storeView';

/** Presentation clock: keeps things blinking while the game is paused. Set by render(). */
let clock = 0;
export const setClock = (t: number): void => {
  clock = t;
};

const logoCache = new Map<string, Uint8Array>();
const logoGlyph = (ch: string): Uint8Array => {
  let m = logoCache.get(ch);
  if (!m) logoCache.set(ch, (m = scale2x(scale2x(glyphBits(ch), 8, 8), 16, 16)));
  return m;
};
/** Big two-tone lettering with a chunky outline and drop shadow. */
function logoWord(g: Surface, word: string, x: number, y: number, top: number, bottom: number): void {
  const each = (fn: (px: number, py: number, row: number) => void): void =>
    [...word].forEach((ch, i) => logoGlyph(ch).forEach((v, k) => v && fn(x + i * 32 + (k % 32), y + (k >> 5), k >> 5)));
  each((px, py) => g.rect(px + 1, py + 2, 4, 4, C.black));
  each((px, py) => g.rect(px - 1, py - 1, 3, 3, C.maroon));
  each((px, py, row) => g.px(px, py, row < 13 ? top : row === 13 ? C.white : bottom));
  each((px, py, row) => row === 0 && g.px(px, py, C.white));
}
export function drawTitle(g: Surface, game: Game): void {
  const t = game.t;
  nightSky(g, 0, 166, SCREEN_W, t);
  logoWord(g, 'MALL', 66, 10, C.yellow, C.lorange);
  logoWord(g, 'ACTION', 34, 42, C.salmon, C.red);
  centerText(g, TITLE.subtitle, SCREEN_W / 2, 77, C.lsky, C.black);
  if (game.blackFriday) {
    const flash = (t >> 2) & 1;
    g.box(40, 92, 176, 30, flash ? C.black : C.maroon, C.yellow);
    centerText(g, TITLE.secret1, SCREEN_W / 2, 98, flash ? C.yellow : C.white);
    centerText(g, TITLE.secret2, SCREEN_W / 2, 110, flash ? C.white : C.yellow);
  }
  if ((t >> 5) & 1 || t < 32) centerText(g, TITLE.press, SCREEN_W / 2, 127, C.white, C.black);
  centerText(g, TITLE.high + ' ' + String(game.run.high).padStart(6, '0'), SCREEN_W / 2, 141, C.yellow, C.black);
  centerText(g, TITLE.copyright, SCREEN_W / 2, 153, C.light, C.black);
  // A row of real storefronts drifting by.
  const fy = 209;
  const pitch = 96;
  const span = STORES.length * pitch;
  g.rect(0, 163, SCREEN_W, 46, C.dviolet);
  g.rect(0, 163, SCREEN_W, 2, C.light);
  const off = (t / 2) % span;
  STORES.forEach((s, i) => {
    const x = Math.round((((i * pitch - off) % span) + span) % span);
    for (const xx of [x, x - span]) if (xx > -pitch && xx < SCREEN_W + 10) {
      drawStorefront(g, s, xx, fy, t, { cleared: false, doorOpen: 0, sale: game.blackFriday, radar: false });
      if (xx + 80 < SCREEN_W) g.sprite(spr('plant'), xx + 80, fy - 14);
    }
  });
  g.rect(0, fy, SCREEN_W, 1, C.white);
  g.rect(0, fy + 1, SCREEN_W, SCREEN_H - fy, C.black);
  // The chase, forever.
  const run = ((t * 1.1) % 420) - 60;
  g.sprite(spr('agentWalk', t / 7), run, fy - 24);
  g.sprite(spr('spyWalk', t / 7), run - 44, fy - 24);
  centerText(g, TITLE.hint, SCREEN_W / 2, 215, C.light);
  centerText(g, TITLE.hint2, SCREEN_W / 2, 227, C.grey);
}
export function drawMap(g: Surface, game: Game): void {
  const { run, mall: m } = game;
  // The overlay freezes game time, so blinking uses the renderer's own clock.
  const blink = (clock >> 4) & 1;
  g.clear(C.dblue);
  g.frame(3, 3, SCREEN_W - 6, SCREEN_H - 6, C.sky);
  g.frame(5, 5, SCREEN_W - 10, SCREEN_H - 10, C.azure);
  centerText(g, T.directory, SCREEN_W / 2, 12, C.yellow, C.black);
  const [x0, y0, k, fh] = [30, 30, 210 / LEVEL_W, 23];
  const fy = (f: number): number => y0 + (f + 1) * fh - 5;
  for (let f = 0; f < FLOORS; f++) {
    g.rect(x0, fy(f), 210, 1, C.white);
    drawText(g, FLOOR_NAMES[f]!, 11, fy(f) - 8, C.white);
  }
  for (const s of STORES) {
    const st = run.stores.get(s.id);
    const x = Math.round(x0 + s.x * k);
    const y = fy(s.floor) - 12;
    const here = game.store?.def.id === s.id;
    if (s.role === 'closed') {
      g.rect(x, y, 21, 11, C.ink);
      g.frame(x, y, 21, 11, C.dgrey);
    } else g.box(x, y, 21, 11, st?.cleared ? C.dgrey : s.role === 'target' ? C.red : C.azure, C.black);
    if (here && blink) g.box(x, y, 21, 11, C.lgreen, C.white);
    if (run.power.radar && s.role === 'target' && !st?.cleared) drawText(g, '!', x + 7, y + 2, blink ? C.yellow : C.white);
  }
  for (const e of ESCALATORS) for (let i = 0; i < 2; i++) g.line(x0 + e.bottomX * k, fy(e.lower) - i, x0 + e.topX * k, fy(e.upper) - i, C.orchid);
  SHAFTS.forEach((s, i) => {
    const x = Math.round(x0 + s.x * k);
    const top = fy(s.top) - 14;
    g.box(x, top, 9, fy(s.bottom) - top, C.black, C.light);
    const cy = y0 + ((m.cars[i]!.y - 96) / 48 + 1) * fh - 5;
    g.rect(x + 1, cy - 11, 7, 10, s.auto ? C.aqua : C.lorange);
    drawTiny(g, s.name, x + 3, cy - 8, C.black);
  });
  const wx = Math.round(x0 + WAGON.x * k) - 8;
  g.rect(wx + 3, fy(5) - 7, 10, 3, C.cream);
  g.rect(wx, fy(5) - 4, 16, 3, C.orange);
  g.rect(wx + 2, fy(5) - 1, 3, 1, C.black);
  g.rect(wx + 11, fy(5) - 1, 3, 1, C.black);
  if (!game.store && blink) {
    const px = Math.round(x0 + m.p.x * k);
    const py = Math.round(y0 + ((m.p.y - 96) / 48 + 1) * fh - 5);
    g.box(px - 2, py - 9, 5, 9, C.lgreen, C.white);
  }
  // Legend.
  const items: [number, number, string][] = [
    [C.red, C.black, T.legendPackage], [C.dgrey, C.black, T.legendClear], [C.azure, C.black, T.legendShop], [C.ink, C.dgrey, T.legendClosed], [C.lgreen, C.white, T.legendYou],
    [C.orange, C.cream, T.legendCar],
  ];
  let lx = 14;
  let ly = 176;
  for (const [fill, edge, label] of items) {
    const w = 12 + tinyWidth(label) + 9;
    if (lx + w > 246) {
      lx = 14;
      ly += 11;
    }
    g.box(lx, ly, 9, 7, fill, edge);
    drawTiny(g, label, lx + 12, ly + 1, C.white);
    lx += w;
  }
  drawText(g, 'PKG ' + run.packages + '/' + PACKAGE_COUNT, 14, 200, run.packages >= PACKAGE_COUNT ? C.lgreen : C.salmon);
  drawText(g, T.loop(run.loop), 190, 200, C.lsky);
  g.rect(12, 212, 232, 1, C.azure);
  drawTiny(g, T.inventory + ':', 14, 219, C.yellow);
  drawTiny(g, (run.inventory.length ? run.inventory : [T.emptyBag]).join(', '), 32, 219, C.white);
}
export function drawPause(g: Surface): void {
  g.shade(0, 0, SCREEN_W, SCREEN_H, 2);
  if ((clock >> 4) & 1) return;
  g.box(100, 108, 56, 19, C.black, C.white);
  centerText(g, T.pause, SCREEN_W / 2, 114, C.white);
}

function garage(g: Surface, scroll: number, floor: number): void {
  g.clear(C.dgrey);
  g.rect(0, 30, SCREEN_W, 4, C.dark);
  for (let i = -1; i < 5; i++) {
    const x = i * 72 - (scroll % 72);
    g.rect(x + 20, 38, 34, 2, C.white);
    g.rect(x + 18, 36, 38, 2, C.dark);
    g.rect(x, 34, 16, floor - 34, C.light);
    g.rect(x + 12, 34, 4, floor - 34, C.grey);
    for (let j = 0; j < 5; j++) g.rect(x, floor - 34 + j * 7, 16, 4, j & 1 ? C.black : C.yellow);
    centerText(g, 'P', x + 7, 60, C.maroon);
  }
  g.rect(0, floor - 12, SCREEN_W, 3, C.yellow);
  g.rect(0, floor, SCREEN_W, SCREEN_H - floor, C.dark);
  g.rect(0, floor, SCREEN_W, 1, C.white);
  for (let i = -1; i < 6; i++) g.rect(i * 56 - ((scroll * 1.5) % 56), floor + 30, 30, 3, C.light);
}
export function drawClear(g: Surface, game: Game): void {
  const c = game.clear!;
  const { run } = game;
  if (c.phase === 'news') return drawNews(g, c.t, c.headline);
  const floor = 176;
  garage(g, c.phase === 'drive' ? game.t * 2 : 0, floor);
  if (c.phase === 'post') {
    g.origin(0, 8);
    drawSpygram(g, COMPLETE_POSTS[c.post]!, c.t, 'garage');
    return g.origin(0, 0);
  }
  centerText(g, T.clear, SCREEN_W / 2, 14, (game.t >> 3) & 1 ? C.yellow : C.white, C.black);
  if (c.phase === 'drive') {
    const t = c.t;
    const wx = t < 50 ? 60 : 60 + (t - 50) ** 2 / 90;
    g.sprite(spr('wagon', t / 3), wx, floor - 23 - ((t >> 2) & 1));
    for (let i = 0; i < 4; i++) g.sprite(spr('puff', i), wx - 14 - i * 13 - (t % 9), floor - 16 - i * 2);
    const sx = Math.min(wx - 66, -40 + t * 1.25);
    g.sprite(spr('spyWalk', t / 5), sx, floor - 24);
    g.sprite(spr('receipt'), sx + 14, floor - 26 - ((t >> 2) & 1) * 3);
    if (t > 60) {
      const w = tinyWidth(T.receipt) + 8;
      const bx = Math.max(4, sx - 10);
      g.box(bx, floor - 46, w, 11, C.white, C.black);
      drawTiny(g, T.receipt, bx + 4, floor - 43, C.black);
    }
    return;
  }
  g.box(32, 44, 192, 110, C.black, C.white);
  const row = (i: number, label: string, value: string, col: number): void => {
    if (c.t < i * 30) return;
    drawText(g, label, 44, 40 + i * 20, C.white);
    drawText(g, value, 212 - value.length * 8, 40 + i * 20, col);
  };
  row(1, T.tallyPackages, PACKAGE_COUNT + ' X ' + POINTS.package, C.lgreen);
  row(2, T.tallyTime, String(Math.min(c.bonus, Math.floor(Math.max(0, c.t - 60) * 60))), C.sky);
  row(3, T.tallyClear, String(POINTS.clear), C.yellow);
  if (c.t > 120) {
    drawText(g, T.score, 44, 124, C.white);
    drawText(g, String(run.score).padStart(6, '0'), 164, 124, C.white);
    centerText(g, T.loop(run.loop), SCREEN_W / 2, 140, C.orchid);
  }
  g.sprite(spr('agentStand'), 40, floor - 24);
}
function drawNews(g: Surface, t: number, headline: number): void {
  g.clear(C.dark);
  // The paper spins in, as papers do.
  const k = Math.min(1, t / 26);
  if (k < 1) {
    const w = 216 * k * Math.abs(Math.cos((1 - k) * 9));
    const h = 208 * k;
    g.rect(128 - w / 2, 120 - h / 2, w, h, C.white);
    g.rect(128 - w / 2 + w * 0.1, 120 - h * 0.35, w * 0.8, h * 0.12, C.dark);
    return;
  }
  const [x, y, w, h] = [16, 14, 224, 212];
  g.rect(x + 3, y + 3, w, h, C.black);
  g.rect(x, y, w, h, C.white);
  g.frame(x + 2, y + 2, w - 4, h - 4, C.light);
  centerText(g, NEWSPAPER, SCREEN_W / 2, y + 9, C.black);
  g.rect(x + 8, y + 20, w - 16, 2, C.black);
  drawTiny(g, NEWS_SUB, x + 10, y + 25, C.dark);
  drawTiny(g, '25 CENTS', x + w - 42, y + 25, C.dark);
  g.rect(x + 8, y + 33, w - 16, 1, C.black);
  const lines = wrapText(HEADLINES[headline]!, LIMITS.headline);
  lines.forEach((l, i) => {
    const lx = Math.round(SCREEN_W / 2 - (l.length * 8 - 1) / 2);
    drawText(g, l, lx, y + 40 + i * 11, C.black);
    drawText(g, l, lx + 1, y + 40 + i * 11, C.black);
  });
  const top = y + 40 + lines.length * 11 + 6;
  const ph = 92;
  g.rect(x + 10, top, 112, ph, C.light);
  g.within(x + 10, top, 112, ph, () => {
    g.rect(x + 10, top + ph - 18, 112, 18, C.grey);
    for (let i = 0; i < 4; i++) g.rect(x + 12 + i * 30, top + 14, 22, ph - 32, i & 1 ? C.silver : C.white);
    const s = spr(headline === 3 ? 'walkerA' : headline === 4 ? 'rocketPoster' : 'agentSelfie');
    const tone = [C.black, C.dgrey, C.silver];
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const v = s.data[j * s.w + i]!;
      if (v) g.rect(x + 42 + i * 3, top + 14 + j * 3, 3, 3, tone[v - 1]!);
    }
  });
  g.frame(x + 10, top, 112, ph, C.black);
  // Body copy: grey lines, like every newspaper seen from a distance.
  for (let i = 0; i < 21; i++) g.rect(x + 130, top + i * 4.4, i % 7 === 6 ? 44 : 82, 2, C.light);
  for (let i = 0; top + ph + 6 + i * 5 < y + h - 8; i++) for (const cx of [10, 82, 154]) g.rect(x + cx, top + ph + 6 + i * 5, 60, 2, C.light);
}
export function drawContinue(g: Surface, game: Game): void {
  g.clear(C.black);
  const n = Math.max(0, Math.floor(game.countdown / 60));
  centerText(g, T.cont, SCREEN_W / 2, 58, C.white);
  const c = n <= 3 ? C.red : C.yellow;
  const m = logoGlyph(String(n));
  for (let k = 0; k < m.length; k++) if (m[k]) g.rect(98 + (k % 32) * 2, 82 + (k >> 5) * 2, 2, 2, c);
  centerText(g, T.contLeft(game.run.continues), SCREEN_W / 2, 164, C.lsky);
  if ((game.t >> 4) & 1) centerText(g, T.contHint, SCREEN_W / 2, 184, C.white);
  g.sprite(spr('agentDie', 1), 120, 200);
}
export function drawGameOver(g: Surface, game: Game): void {
  const t = game.t;
  if (t >= GAMEOVER.card) {
    g.clear(C.black);
    centerText(g, T.gameOver, SCREEN_W / 2, 84, C.red);
    centerText(g, T.score + ' ' + String(game.run.score).padStart(6, '0'), SCREEN_W / 2, 112, C.white);
    centerText(g, T.high + ' ' + String(game.run.high).padStart(6, '0'), SCREEN_W / 2, 128, C.yellow);
    return;
  }
  if (game.store) drawStore(g, game);
  else drawMall(g, game);
  g.clip(0, HUD_H, SCREEN_W, SCREEN_H);
  const drop = Math.min(224, Math.max(0, t - GAMEOVER.shutter) * 1.9);
  if (drop > 0) {
    g.rect(0, HUD_H, SCREEN_W, drop, C.light);
    for (let y = drop; y > 0; y -= 8) {
      g.rect(0, HUD_H + y - 2, SCREEN_W, 2, C.grey);
      g.rect(0, HUD_H + y - 8, SCREEN_W, 1, C.white);
    }
    g.rect(0, HUD_H + drop - 5, SCREEN_W, 5, C.dgrey);
    g.rect(112, HUD_H + drop - 4, 32, 2, C.black);
  }
  g.clip();
  const n = Math.max(0, Math.floor((t - GAMEOVER.type) / 3));
  g.box(26, 92, 204, 38, C.black, C.white);
  drawText(g, T.shoppers.slice(0, n), 52, 100, C.yellow);
  drawText(g, T.nowClosed.slice(0, Math.max(0, n - T.shoppers.length)), 40, 114, C.white);
}
