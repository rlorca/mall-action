/**
 * The 256x240 2D overlay drawn on top of the isometric 3D view: HUD, banners, bubbles, popups, store strip,
 * map, pause, title, SPYGRAM cards, THE DAILY MALL, continue and game over. Pixel text from the generated
 * fonts; every colour from the NES palette. Reads game state only.
 */
import { C, paletteCss } from '../core/palette';
import { TINY } from '../art/font';
import { CAVE_TEXT, JOKE_ITEMS, TEXT, type SpyPost } from '../game/copy';
import {
  ESCALATORS, FLOOR_NAMES, LEVEL_W, NUM_FLOORS, NUM_PACKAGES, PARKING, SHAFTS, STORES, WAGON, floorAt, floorY, storeById,
  type StoreId,
} from '../game/layout';
import { CONTINUE_SECONDS } from '../game/game';
import { touchingFixtures } from '../game/room';
import { POWER_NAMES } from '../game/rules';
import type { GameState } from '../game/types';
import { drawSplash } from '../splash/flickersoft';
import { animFrame, drawSprite, drawText, fillPal, measure } from './gfx';
import { HUD_H, VIEW_H, VIEW_W } from './iso';

export type Projector = (scene: 'mall' | 'store', x: number, y: number) => { x: number; y: number };

export interface ShellToast {
  text: string;
  t: number;
}

function dither(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: number = C.black, density = 2): void {
  ctx.fillStyle = paletteCss(color);
  for (let j = 0; j < h; j++) {
    for (let i = (j % 2) * (density === 2 ? 1 : 0); i < w; i += density === 2 ? 2 : 1) {
      if (density === 3 && (i + j) % 2 === 1 && j % 2 === 0) continue;
      ctx.fillRect(x + i, y + j, 1, 1);
    }
  }
}

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, bg: number = C.black, border: number = C.white): void {
  fillPal(ctx, border, x, y, w, h);
  fillPal(ctx, bg, x + 1, y + 1, w - 2, h - 2);
}

// ------------------------------------------------------------------ HUD
function ledPanel(ctx: CanvasRenderingContext2D, g: GameState, t: number): void {
  const x = 206, y = 2, w = 48, h = 12;
  panel(ctx, x, y, w, h, C.black, C.darkGrey);
  const l = g.level;
  if (g.scene === 'store' && l?.room) {
    const name = storeById(l.room.storeId).name + '   ';
    const cw = TINY.cellW;
    const full = name.length * cw;
    const off = Math.floor(t / 3) % full;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 2, y + 2, w - 4, h - 4);
    ctx.clip();
    for (let k = -1; k < 3; k++) drawText(ctx, name, x + 2 - off + k * full, y + 4, { font: TINY, color: C.lightOrange, shadow: null });
    ctx.restore();
    return;
  }
  const cur = l ? floorAt(l.player.y) : -1;
  FLOOR_NAMES.forEach((n, i) => {
    const label = n.replace('F', '');
    drawText(ctx, label, x + 3 + i * 7, y + 4, { font: TINY, color: i === cur ? C.yellow : C.darkBrown, shadow: null });
  });
}

export function drawHUD(ctx: CanvasRenderingContext2D, g: GameState, t: number): void {
  fillPal(ctx, C.black, 0, 0, VIEW_W, HUD_H);
  fillPal(ctx, C.darkGrey, 0, HUD_H - 1, VIEW_W, 1);
  const l = g.level;
  drawText(ctx, 'SCORE', 2, 1, { font: TINY, color: C.grey, shadow: null });
  drawText(ctx, String(g.score).padStart(6, '0'), 2, 8, { color: C.white, shadow: null });
  drawText(ctx, 'PKG', 44, 1, { font: TINY, color: C.grey, shadow: null });
  const pk = l?.packages ?? 0;
  drawText(ctx, `${pk}/${NUM_PACKAGES}`, 44, 8, { color: pk >= NUM_PACKAGES ? C.lightGreen : C.red, shadow: null });
  drawSprite(ctx, 'hud_head', 0, 68, 7);
  drawText(ctx, 'x' + Math.max(0, g.lives), 77, 8, { color: C.white, shadow: null });
  // power-up slot
  const p = g.power;
  const timed = p.invincible > 0
    ? { name: POWER_NAMES.cinnabomb, t: p.invincible, max: p.invincibleMax }
    : p.weapon ? { name: POWER_NAMES[p.weapon.kind], t: p.weapon.t, max: p.weapon.max }
    : p.speed ? { name: POWER_NAMES[p.speed.kind], t: p.speed.t, max: p.speed.max } : null;
  if (timed) {
    drawText(ctx, timed.name.slice(0, 16), 98, 1, { font: TINY, color: C.paleYellow, shadow: null });
    fillPal(ctx, C.darkGrey, 98, 9, 52, 5);
    const w = Math.ceil((50 * timed.t) / timed.max);
    fillPal(ctx, timed.t < 180 && t % 10 < 5 ? C.red : C.lightGreen, 99, 10, w, 3);
  }
  if (p.armor) drawSprite(ctx, 'hud_armor', 0, 154, 7);
  if (p.radar) drawSprite(ctx, 'hud_radar', 0, 163, 7);
  if (l?.alarm && Math.floor(t / 15) % 2 === 0) drawText(ctx, 'ALARM', 173, 8, { color: C.red, shadow: null });
  if (g.blackFriday) drawText(ctx, 'BF', 178, 1, { font: TINY, color: C.yellow, shadow: null });
  ledPanel(ctx, g, t);
}

// ------------------------------------------------------------------ in-world text
function wrapClamp(x: number, w: number): number {
  return Math.max(2, Math.min(VIEW_W - w - 2, x));
}

export function drawBubbles(ctx: CanvasRenderingContext2D, g: GameState, project: Projector): void {
  for (const b of g.fx.bubbles) {
    if (b.scene !== g.scene) continue;
    const p = project(b.scene, b.x, b.y);
    const w = measure(b.text) + 6;
    const h = 12;
    const bx = wrapClamp(p.x - w / 2, w);
    const by = Math.max(HUD_H + 2, Math.min(VIEW_H - h - 6, p.y - h - 4));
    panel(ctx, bx, by, w, h, C.white, C.black);
    // tail
    const tx = Math.max(bx + 3, Math.min(bx + w - 5, p.x));
    fillPal(ctx, C.white, tx, by + h - 1, 3, 2);
    fillPal(ctx, C.black, tx, by + h + 1, 2, 1);
    fillPal(ctx, C.black, tx - 1, by + h - 1, 1, 2);
    fillPal(ctx, C.black, tx + 3, by + h - 1, 1, 1);
    drawText(ctx, b.text, bx + 3, by + 3, { color: C.black, shadow: null });
  }
  for (const pp of g.fx.popups) {
    if (pp.scene !== g.scene) continue;
    const p = project(pp.scene, pp.x, pp.y);
    const w = measure(pp.text, TINY);
    drawText(ctx, pp.text, wrapClamp(p.x - w / 2, w), Math.max(HUD_H + 2, p.y), { font: TINY, color: pp.color ?? C.white });
  }
}

export function drawBanner(ctx: CanvasRenderingContext2D, g: GameState, t: number): void {
  const b = g.fx.banner;
  if (!b) return;
  const lines = b.lines;
  const iconW = b.icon ? 20 : 0;
  const w = Math.min(VIEW_W - 8, Math.max(...lines.map((l) => measure(l))) + 12 + iconW);
  const h = lines.length * 10 + 8;
  const x = Math.round((VIEW_W - w) / 2);
  let y = 40;
  let bg: number = C.black, border: number = C.white, fg: number = C.white;
  if (b.kind === 'pa') {
    bg = C.navy;
    border = C.lightBlue;
    fg = C.paleYellow;
    y = 26;
  } else if (b.kind === 'alarm') {
    bg = Math.floor(t / 8) % 2 ? C.darkRed : C.black;
    border = C.red;
    fg = C.white;
  } else if (b.kind === 'floor') {
    bg = C.black;
    border = C.gold;
    fg = C.lightOrange;
    y = 24;
  } else if (b.kind === 'item') {
    border = C.yellow;
    fg = C.yellow;
  }
  panel(ctx, x, y, w, h, bg, border);
  if (b.icon) drawSprite(ctx, b.icon, 0, x + 4, y + Math.round((h - 16) / 2));
  if (b.kind === 'pa') drawText(ctx, '♥', x - 0, y - 0, { color: C.lightBlue, shadow: null });
  lines.forEach((ln, i) => drawText(ctx, ln, x + 6 + iconW + (w - 12 - iconW - measure(ln)) / 2, y + 5 + i * 10, { color: fg }));
}

// ------------------------------------------------------------------ store strip, cave
export function drawStoreStrip(ctx: CanvasRenderingContext2D, g: GameState, t: number, project: Projector): void {
  const room = g.level?.room;
  if (!room) return;
  const y = VIEW_H - 16;
  fillPal(ctx, C.black, 0, y, VIEW_W, 16);
  fillPal(ctx, C.darkGrey, 0, y, VIEW_W, 1);
  drawText(ctx, storeById(room.storeId).name, 4, y + 5, { color: C.lightOrange, shadow: null });
  const p = room.player;
  if (p.search) {
    drawText(ctx, TEXT.searching, 150, y + 5, { color: C.white, shadow: null });
    const k = p.search.t / p.search.dur;
    fillPal(ctx, C.darkGrey, 150, y + 13, 90, 2);
    fillPal(ctx, C.yellow, 150, y + 13, Math.round(90 * k), 2);
    // bar over the agent's head too
    const pp = project('store', p.x, p.y);
    fillPal(ctx, C.black, pp.x - 9, pp.y - 30, 18, 4);
    fillPal(ctx, C.yellow, pp.x - 8, pp.y - 29, Math.round(16 * k), 2);
  } else if (!p.hold && p.dead === 0 && touchingFixtures(g, room).length) {
    if (Math.floor(t / 20) % 2 === 0 || true) drawText(ctx, TEXT.pressSearch, VIEW_W - 4, y + 5, { color: C.yellow, shadow: null, align: 'right' });
  }
  // GameStonk cave text box
  const cave = room.cave;
  if (cave && (cave.phase === 'type' || cave.phase === 'item')) {
    const bx = 16, by = HUD_H + 8, bw = VIEW_W - 32, bh = 28;
    panel(ctx, bx, by, bw, bh, C.black, C.white);
    let shown = cave.phase === 'type' ? Math.floor(cave.t / 3) : 999;
    CAVE_TEXT.forEach((ln, i) => {
      const s = ln.slice(0, Math.max(0, shown));
      shown -= ln.length;
      drawText(ctx, s, VIEW_W / 2 - measure(ln) / 2, by + 6 + i * 10, { color: C.white, shadow: null });
    });
  }
}

// ------------------------------------------------------------------ kiosk & photo strip
function miniMap(ctx: CanvasRenderingContext2D, g: GameState, x: number, y: number, w: number, h: number, t: number, highlight: StoreId | null, full: boolean): void {
  const l = g.level!;
  const fh = h / NUM_FLOORS;
  const sx = (gx: number) => x + (gx / LEVEL_W) * w;
  for (let f = 0; f < NUM_FLOORS; f++) {
    const fy = y + f * fh;
    fillPal(ctx, C.darkGrey, x, Math.round(fy + fh - 1), w, 1);
    if (full) drawText(ctx, FLOOR_NAMES[f], x - 14, fy + fh / 2 - 3, { font: TINY, color: C.lightGrey, shadow: null });
  }
  for (const s of STORES) {
    const fy = y + s.floor * fh;
    const x0 = Math.round(sx(s.x)), x1 = Math.round(sx(s.x + s.w));
    const cleared = !!l.cleared[s.id];
    let col: number = C.red;
    if (s.role === 'closed') col = -1;
    else if (s.role === 'powerup') col = C.blue;
    else if (cleared) col = C.grey;
    const bh = Math.max(3, Math.round(fh * 0.55));
    const by = Math.round(fy + fh - 1 - bh);
    const blinkHere = highlight === s.id && Math.floor(t / 8) % 2 === 0;
    if (col < 0) {
      fillPal(ctx, C.darkGrey, x0, by, x1 - x0, bh);
      fillPal(ctx, C.black, x0 + 1, by + 1, x1 - x0 - 2, bh - 2);
    } else fillPal(ctx, blinkHere ? C.white : col, x0, by, x1 - x0, bh);
    if (full && g.power.radar && s.role === 'target' && !cleared) drawText(ctx, '!', (x0 + x1) / 2 - 2, by - 8, { color: Math.floor(t / 6) % 2 ? C.yellow : C.white });
  }
  // escalators
  for (const e of ESCALATORS) {
    const x0 = sx(e.xBottom), y0 = y + e.floorBottom * fh + fh - 2;
    const x1 = sx(e.xTop), y1 = y + e.floorTop * fh + fh - 2;
    for (let k = 0; k <= 8; k++) fillPal(ctx, C.lightOrange, Math.round(x0 + ((x1 - x0) * k) / 8), Math.round(y0 + ((y1 - y0) * k) / 8), 1, 1);
  }
  // shafts and cars
  SHAFTS.forEach((s, i) => {
    const cx = Math.round(sx(s.x + s.w / 2));
    const top = y + s.top * fh, bot = y + s.bottom * fh + fh;
    fillPal(ctx, C.slate, cx - 1, Math.round(top), 3, Math.round(bot - top));
    const car = l.cars[i];
    const cy = y + ((car.y - floorY(0)) / (floorY(PARKING) - floorY(0))) * (fh * (NUM_FLOORS - 1)) + fh - 2;
    fillPal(ctx, C.yellow, cx - 2, Math.round(cy - 4), 5, 4);
    if (full) drawText(ctx, s.id, cx - 1, Math.round(top) - 6, { font: TINY, color: C.cyan, shadow: null });
  });
  // getaway car
  const wx = sx(WAGON.x), wy0 = y + PARKING * fh + fh - 5;
  fillPal(ctx, C.gold, Math.round(wx), Math.round(wy0), Math.max(5, Math.round(sx(WAGON.x + WAGON.w) - wx)), 3);
  // player / current store
  const room = l.room;
  if (room) {
    // handled via highlight blink (current store)
  } else if (Math.floor(t / 6) % 2 === 0) {
    const px = Math.round(sx(l.player.x)), py = Math.round(y + ((l.player.y - floorY(0)) / (floorY(PARKING) - floorY(0))) * (fh * (NUM_FLOORS - 1)) + fh - 2);
    fillPal(ctx, C.white, px - 1, py - 6, 3, 5);
    fillPal(ctx, C.red, px, py - 5, 1, 3);
  }
}

export function drawKioskPanel(ctx: CanvasRenderingContext2D, g: GameState, t: number): void {
  const kp = g.level?.kioskPanel;
  if (!kp || g.scene !== 'mall') return;
  const x = 126, y = HUD_H + 4, w = 126, h = 70;
  panel(ctx, x, y, w, h, C.navy, C.lightBlue);
  drawText(ctx, 'DIRECTORY', x + 4, y + 3, { font: TINY, color: C.white, shadow: null });
  miniMap(ctx, g, x + 4, y + 10, w - 8, h - 22, t, kp.store, false);
  const name = kp.store ? storeById(kp.store).name : 'ALL CLEAR!';
  drawText(ctx, name, x + w / 2, y + h - 9, { font: TINY, color: C.yellow, shadow: null, align: 'center' });
}

export function drawPhotoStrip(ctx: CanvasRenderingContext2D, g: GameState, t: number): void {
  if (g.fx.photoStrip <= 0) return;
  const x = 214, y = HUD_H + 22;
  fillPal(ctx, C.offWhite, x, y, 26, 96);
  const poses = ['agent_selfie', 'agent_shoot', 'agent_crouch', 'agent_stand'];
  poses.forEach((n, i) => {
    fillPal(ctx, [C.lightBlue, C.pink, C.mint, C.paleYellow][i], x + 3, y + 3 + i * 23, 20, 21);
    drawSprite(ctx, n, 0, x + 5, y + 2 + i * 23 - 0, i === 2);
  });
  void t;
}

// ------------------------------------------------------------------ SPYGRAM card
export function drawSpygram(ctx: CanvasRenderingContext2D, post: SpyPost, t: number, bg: 'roof' | 'car'): void {
  const w = 150, h = 170;
  const x = Math.round((VIEW_W - w) / 2), y = 36;
  panel(ctx, x, y, w, h, C.white, C.black);
  fillPal(ctx, C.magenta, x + 1, y + 1, w - 2, 14);
  drawText(ctx, TEXT.spygram, x + 6, y + 4, { color: C.white, shadow: C.purple });
  drawText(ctx, '#AGENT', x + w - 6, y + 5, { font: TINY, color: C.palePink, shadow: null, align: 'right' });
  // photo
  const px = x + 8, py = y + 19, pw = w - 16, ph = 80;
  for (let j = 0; j < ph; j++) fillPal(ctx, j < 30 ? C.navy : j < 55 ? (bg === 'roof' ? C.purple : C.darkGrey) : bg === 'roof' ? C.darkGrey : C.grey, px, py + j, pw, 1);
  if (bg === 'roof') {
    for (let k = 0; k < 9; k++) fillPal(ctx, C.white, px + ((k * 37) % pw), py + ((k * 13) % 28), 1, 1);
    fillPal(ctx, C.black, px + 6, py + 20, 22, 40);
    for (let k = 0; k < 6; k++) fillPal(ctx, C.yellow, px + 9 + (k % 2) * 9, py + 24 + Math.floor(k / 2) * 10, 4, 4);
  } else {
    fillPal(ctx, C.cream, px + 70, py + 50, 50, 16);
    fillPal(ctx, C.darkBrown, px + 70, py + 58, 50, 6);
  }
  drawSprite(ctx, bg === 'roof' ? 'agent_selfie' : 'agent_stand', 0, px + pw / 2 - 16, py + ph - 50, false, undefined, 2);
  if (bg === 'car') drawSprite(ctx, 'package', 0, px + pw / 2 + 12, py + ph - 52);
  // likes
  const likes = Math.min(99999, Math.floor(Math.pow(Math.max(0, t), 1.6) * 3));
  drawText(ctx, '♥ ' + likes.toLocaleString('en-US'), x + 8, y + 104, { color: C.red, shadow: null });
  drawText(ctx, post.caption[0], x + 8, y + 116, { color: C.black, shadow: null });
  drawText(ctx, post.caption[1], x + 8, y + 126, { color: C.black, shadow: null });
  fillPal(ctx, C.lightGrey, x + 8, y + 138, w - 16, 1);
  if (t > 30) drawText(ctx, post.comment, x + 8, y + 144, { color: C.blue, shadow: null });
  drawText(ctx, 'JUST NOW', x + 8, y + 156, { font: TINY, color: C.grey, shadow: null });
}

// ------------------------------------------------------------------ map overlay
export function drawMap(ctx: CanvasRenderingContext2D, g: GameState, t: number): void {
  fillPal(ctx, C.navy, 0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  drawText(ctx, TEXT.mapTitle, VIEW_W / 2, HUD_H + 4, { color: C.white, align: 'center', shadow: C.darkBlue });
  const l = g.level!;
  miniMap(ctx, g, 24, HUD_H + 22, 224, 132, t, l.room ? l.room.storeId : null, true);
  // legend
  const ly = HUD_H + 162;
  const legend: [number, string][] = [[C.red, 'PACKAGE'], [C.grey, 'CLEARED'], [C.blue, 'POWER-UP'], [-1, 'CLOSED']];
  legend.forEach(([c, s], i) => {
    const x = 8 + i * 62;
    if (c < 0) {
      fillPal(ctx, C.darkGrey, x, ly, 7, 5);
      fillPal(ctx, C.black, x + 1, ly + 1, 5, 3);
    } else fillPal(ctx, c, x, ly, 7, 5);
    drawText(ctx, s, x + 10, ly, { font: TINY, color: C.white, shadow: null });
  });
  fillPal(ctx, C.yellow, 8, ly + 10, 5, 4);
  drawText(ctx, 'ELEVATOR', 18, ly + 10, { font: TINY, color: C.white, shadow: null });
  fillPal(ctx, C.lightOrange, 70, ly + 12, 5, 1);
  drawText(ctx, 'ESCALATOR', 80, ly + 10, { font: TINY, color: C.white, shadow: null });
  fillPal(ctx, C.gold, 132, ly + 11, 7, 3);
  drawText(ctx, 'GETAWAY CAR', 142, ly + 10, { font: TINY, color: C.white, shadow: null });
  // inventory
  const iy = ly + 22;
  drawText(ctx, 'INVENTORY:', 8, iy + 4, { font: TINY, color: C.lightGrey, shadow: null });
  let ix = 52;
  for (const j of g.jokes) {
    const it = JOKE_ITEMS.find((k) => k.id === j)!;
    drawSprite(ctx, it.sprite, 0, ix, iy);
    ix += 18;
  }
  if (g.photo) {
    fillPal(ctx, C.offWhite, ix, iy - 1, 8, 18);
    for (let k = 0; k < 4; k++) fillPal(ctx, C.lightBlue, ix + 1, iy + k * 4, 6, 3);
    ix += 12;
  }
  if (!g.jokes.length && !g.photo) drawText(ctx, 'NOTHING YET', 52, iy + 4, { font: TINY, color: C.grey, shadow: null });
  drawText(ctx, 'SELECT: BACK', VIEW_W - 6, VIEW_H - 8, { font: TINY, color: C.lightGrey, shadow: null, align: 'right' });
}

export function drawPause(ctx: CanvasRenderingContext2D, t: number): void {
  dither(ctx, 0, HUD_H, VIEW_W, VIEW_H - HUD_H, C.black, 2);
  if (Math.floor(t / 20) % 2 === 0) {
    panel(ctx, VIEW_W / 2 - 30, 108, 60, 20, C.black, C.white);
    drawText(ctx, TEXT.pause, VIEW_W / 2, 114, { color: C.white, align: 'center' });
  }
}

// ------------------------------------------------------------------ title
export function drawTitle(ctx: CanvasRenderingContext2D, g: GameState, t: number): void {
  // night sky over the top part; the 3D storefronts scroll underneath
  const skyH = 150;
  const bands = [C.black, C.navy, C.darkBlue, C.purple, C.darkBlue];
  for (let j = 0; j < skyH; j++) fillPal(ctx, bands[Math.min(bands.length - 1, Math.floor((j / skyH) * bands.length))], 0, j, VIEW_W, 1);
  for (let k = 0; k < 40; k++) {
    const sx = (k * 97 + 13) % VIEW_W, sy = (k * 53 + 7) % (skyH - 20);
    if ((k + Math.floor(t / 20)) % 7 !== 0) fillPal(ctx, k % 3 ? C.lightGrey : C.white, sx, sy, 1, 1);
  }
  // logo: big two-tone
  const logo = (s: string, y: number, c1: number, c2: number) => {
    const w = measure(s, undefined, 4);
    const x = (VIEW_W - w) / 2;
    drawText(ctx, s, x + 2, y + 2, { scale: 4, color: C.black, shadow: null });
    drawText(ctx, s, x, y, { scale: 4, color: c2, shadow: null });
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y, VIEW_W, 14);
    ctx.clip();
    drawText(ctx, s, x, y, { scale: 4, color: c1, shadow: null });
    ctx.restore();
  };
  logo('MALL', 18, C.yellow, C.orange);
  logo('ACTION', 52, C.white, C.lightBlue);
  drawText(ctx, TEXT.subtitle, VIEW_W / 2, 88, { color: C.pink, align: 'center' });
  drawText(ctx, TEXT.copyright, VIEW_W / 2, 100, { font: TINY, color: C.lightGrey, align: 'center' });
  drawText(ctx, 'HI ' + String(g.hiScore).padStart(6, '0'), VIEW_W / 2, 110, { color: C.white, align: 'center' });
  if (Math.floor(t / 25) % 2 === 0) drawText(ctx, TEXT.pressStart, VIEW_W / 2, 126, { color: C.yellow, align: 'center' });
  if (g.title.blackFriday) {
    const on = Math.floor(t / 6) % 2 === 0;
    panel(ctx, 40, 136, VIEW_W - 80, 24, on ? C.red : C.black, C.yellow);
    drawText(ctx, TEXT.blackFriday, VIEW_W / 2, 140, { color: on ? C.white : C.yellow, align: 'center' });
    drawText(ctx, TEXT.blackFridaySub, VIEW_W / 2, 150, { font: TINY, color: C.yellow, align: 'center' });
  }
  // control hint at the bottom
  fillPal(ctx, C.black, 0, VIEW_H - 18, VIEW_W, 18);
  drawText(ctx, TEXT.controls1, VIEW_W / 2, VIEW_H - 16, { font: TINY, color: C.lightGrey, shadow: null, align: 'center' });
  drawText(ctx, TEXT.controls2 + '  C CRT  M SOUND', VIEW_W / 2, VIEW_H - 8, { font: TINY, color: C.lightGrey, shadow: null, align: 'center' });
}

export function drawSplashScreen(ctx: CanvasRenderingContext2D, g: GameState): void {
  drawSplash(ctx, g.splashT, VIEW_W, VIEW_H);
}

// ------------------------------------------------------------------ level clear
export function drawLevelClear(ctx: CanvasRenderingContext2D, g: GameState, t: number): void {
  const c = g.clear!;
  if (c.phase === 'drive') {
    panel(ctx, 40, HUD_H + 10, VIEW_W - 80, 84, C.black, C.yellow);
    drawText(ctx, TEXT.levelClear, VIEW_W / 2, HUD_H + 16, { color: C.yellow, align: 'center' });
    const rows: [string, string][] = [
      ['PACKAGES', `${NUM_PACKAGES} x 500`],
      ['TIME BONUS', String(c.timeBonus)],
      ['CLEAR BONUS', '1000'],
      ['LOOP', String(g.loop)],
    ];
    rows.forEach(([a, b], i) => {
      if (c.t < 30 + i * 20) return;
      drawText(ctx, a, 50, HUD_H + 32 + i * 12, { color: C.white });
      drawText(ctx, b, VIEW_W - 50, HUD_H + 32 + i * 12, { color: C.lightGreen, align: 'right' });
    });
    if (c.t > 120) drawText(ctx, 'SCORE ' + String(g.score).padStart(6, '0'), VIEW_W / 2, HUD_H + 82, { color: C.yellow, align: 'center' });
    return;
  }
  if (c.phase === 'news') {
    fillPal(ctx, C.cream, 16, HUD_H + 6, VIEW_W - 32, VIEW_H - HUD_H - 12);
    fillPal(ctx, C.black, 20, HUD_H + 10, VIEW_W - 40, 1);
    drawText(ctx, TEXT.dailyMall, VIEW_W / 2, HUD_H + 14, { scale: 2, color: C.black, shadow: null, align: 'center' });
    fillPal(ctx, C.black, 20, HUD_H + 32, VIEW_W - 40, 1);
    drawText(ctx, `LOOP ${g.loop} EDITION   25 CENTS`, VIEW_W / 2, HUD_H + 35, { font: TINY, color: C.darkGrey, shadow: null, align: 'center' });
    fillPal(ctx, C.black, 20, HUD_H + 42, VIEW_W - 40, 1);
    c.headline.forEach((ln, i) => drawText(ctx, ln, VIEW_W / 2, HUD_H + 50 + i * 10, { color: C.black, shadow: null, align: 'center' }));
    const py = HUD_H + 56 + c.headline.length * 10;
    fillPal(ctx, C.lightGrey, 28, py, 90, 70);
    fillPal(ctx, C.darkGrey, 28, py + 50, 90, 20);
    drawSprite(ctx, 'agent_stand', 0, 60, py + 30, false, [C.black, C.darkGrey, C.lightGrey]);
    drawSprite(ctx, 'package', 0, 78, py + 40, false);
    for (let k = 0; k < 9; k++) fillPal(ctx, C.grey, 126, py + 2 + k * 8, k % 3 === 2 ? 60 : 100, 3);
    drawText(ctx, '"NO COMMENT" - AGENT', 126, py + 74, { font: TINY, color: C.darkGrey, shadow: null });
    return;
  }
  drawSpygram(ctx, c.post, c.t, 'car');
  void t;
}

// ------------------------------------------------------------------ continue / game over
export function drawContinue(ctx: CanvasRenderingContext2D, g: GameState, t: number): void {
  dither(ctx, 0, HUD_H, VIEW_W, VIEW_H - HUD_H, C.black, 2);
  fillPal(ctx, C.black, 48, 60, VIEW_W - 96, 120);
  const n = Math.max(0, g.cont?.n ?? CONTINUE_SECONDS);
  drawText(ctx, TEXT.continueQ, VIEW_W / 2, 72, { color: C.white, align: 'center', scale: 2 });
  drawText(ctx, String(n), VIEW_W / 2, 98, { color: n <= 3 ? C.red : C.white, align: 'center', scale: 6 });
  drawText(ctx, 'CONTINUES LEFT: ' + g.continues, VIEW_W / 2, 152, { color: C.lightGrey, align: 'center' });
  if (Math.floor(t / 20) % 2 === 0) drawText(ctx, 'PRESS START', VIEW_W / 2, 164, { font: TINY, color: C.yellow, align: 'center' });
}

export function drawGameOver(ctx: CanvasRenderingContext2D, g: GameState, t: number): void {
  const o = g.over!;
  if (o.phase === 'closing') {
    // metal shutters rolling down over everything
    const h = Math.min(VIEW_H - HUD_H, Math.max(0, (o.t - 20) * 1.1));
    for (let y = 0; y < h; y++) fillPal(ctx, y % 4 === 3 ? C.darkGrey : y % 4 === 0 ? C.lightGrey : C.grey, 0, HUD_H + y, VIEW_W, 1);
    if (h > 4) fillPal(ctx, C.black, 0, HUD_H + h - 2, VIEW_W, 2);
    const msg = [TEXT.closed1, TEXT.closed2];
    let shown = Math.max(0, Math.floor((o.t - 40) / 3));
    panel(ctx, 24, 86, VIEW_W - 48, 32, C.navy, C.lightBlue);
    msg.forEach((ln, i) => {
      drawText(ctx, ln.slice(0, Math.max(0, shown)), 32, 93 + i * 12, { color: C.paleYellow });
      shown -= ln.length;
    });
    return;
  }
  fillPal(ctx, C.black, 0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  drawText(ctx, TEXT.gameOver, VIEW_W / 2, 80, { color: C.red, align: 'center', scale: 3 });
  drawText(ctx, 'SCORE ' + String(g.score).padStart(6, '0'), VIEW_W / 2, 120, { color: C.white, align: 'center' });
  drawText(ctx, 'HI    ' + String(g.hiScore).padStart(6, '0'), VIEW_W / 2, 134, { color: C.yellow, align: 'center' });
  void t;
}

// ------------------------------------------------------------------ toasts
export function drawToast(ctx: CanvasRenderingContext2D, toast: ShellToast | null): void {
  if (!toast || toast.t <= 0) return;
  const w = measure(toast.text) + 8;
  panel(ctx, VIEW_W - w - 4, HUD_H + 4, w, 13, C.black, C.white);
  drawText(ctx, toast.text, VIEW_W - w, HUD_H + 7, { color: C.white, shadow: null });
}

export function drawArrivalCard(ctx: CanvasRenderingContext2D, g: GameState): void {
  const l = g.level;
  if (!l || l.arrival.phase !== 'selfie' || l.arrival.t < 26) return;
  drawSpygram(ctx, l.arrival.post, l.arrival.t - 26, 'roof');
}

export function frameOf(name: string, t: number): number {
  return animFrame(name, t);
}
