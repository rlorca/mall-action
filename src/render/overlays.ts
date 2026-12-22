/** Map, pause, kiosk panel, photo strip and the SPYGRAM card. */
import { C } from '../art/palette';
import { SPRITES, JOKE_ICONS } from '../art/registry';
import { AGENT } from '../art/characters';
import { TEXT, type Post } from '../game/copy';
import {
  ESCALATORS, FLOOR_NAMES, FLOOR_Y, SHAFT_IDS, SHAFTS, STORES, TARGET_COUNT, WAGON, doorX, storeDef,
  type StoreDef,
} from '../game/mall/layout';
import { PHOTO_FRAMES } from '../game/mall/player';
import type { Gfx } from './gfx';
import type { Game, Level, StoreId } from '../game/types';

interface MapFrame {
  x: number;
  y: number;
  /** Pixels per floor. */
  gap: number;
  /** World pixels per map pixel. */
  scale: number;
}

const mx = (m: MapFrame, wx: number) => Math.round(m.x + wx / m.scale);
const my = (m: MapFrame, worldY: number) => Math.round(m.y + ((worldY - FLOOR_Y[0]!) / 48) * m.gap);

function storeColor(L: Level, s: StoreDef): number | null {
  if (s.role === 'closed') return null;
  if (s.role === 'shop') return C.blue;
  return L.cleared[s.id] ? C.grey : C.red;
}

/** The schematic shared by the directory overlay and the kiosk panel. */
function schematic(g: Gfx, game: Game, m: MapFrame, blinkStore: StoreId | null): void {
  const L = game.level!;
  const sw = Math.round(80 / m.scale);
  for (let f = 0; f < FLOOR_Y.length; f++) {
    g.rect(mx(m, 0), my(m, FLOOR_Y[f]!), Math.round(768 / m.scale), 1, C.lightGrey);
  }
  for (const id of SHAFT_IDS) {
    const s = SHAFTS[id];
    const x = mx(m, s.x);
    const w = Math.max(3, Math.round(24 / m.scale));
    g.rect(x, my(m, FLOOR_Y[s.top]!) - 8, w, my(m, FLOOR_Y[s.bottom]!) - my(m, FLOOR_Y[s.top]!) + 8, C.darkGrey);
    const car = L.cars[id];
    g.rect(x, my(m, car.y) - 6, w, 6, s.auto ? C.hotPink : C.gold);
  }
  for (const e of ESCALATORS) {
    const x0 = mx(m, e.lower.x);
    const y0 = my(m, FLOOR_Y[e.lower.floor]!);
    const x1 = mx(m, e.upper.x);
    const y1 = my(m, FLOOR_Y[e.upper.floor]!);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) g.rect(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, 2, 1, C.seafoam);
  }
  const radar = game.run!.powers.radar;
  for (const s of STORES) {
    const x = mx(m, s.x);
    const y = my(m, FLOOR_Y[s.floor]!) - Math.max(5, Math.round(m.gap / 3));
    const h = Math.max(5, Math.round(m.gap / 3));
    const color = storeColor(L, s);
    if (color === null) g.box(x, y, sw, h, C.darkGrey);
    else g.rect(x, y, sw, h, color);
    if (blinkStore === s.id && Math.floor(game.frame / 10) % 2) g.box(x - 1, y - 1, sw + 2, h + 2, C.white);
    if (radar && s.role === 'target' && !L.cleared[s.id]) {
      g.text('!', x + Math.floor(sw / 2) - 2, y - 8, C.yellow, { shadow: C.black });
    }
  }
  // The getaway car.
  const wx = mx(m, WAGON.x - 30);
  const wy = my(m, FLOOR_Y[WAGON.floor]!);
  g.rect(wx, wy - 5, 16, 4, C.orange);
  g.rect(wx + 3, wy - 7, 9, 2, C.paleBlue);
  g.rect(wx + 2, wy - 1, 3, 2, C.white);
  g.rect(wx + 11, wy - 1, 3, 2, C.white);
}

export function drawMap(g: Gfx, game: Game): void {
  const L = game.level!;
  g.rect(0, 16, 256, 224, C.black);
  g.box(2, 18, 252, 220, C.periwinkle);
  g.text(TEXT.directory, 128, 23, C.gold, { align: 'center' });
  const m: MapFrame = { x: 36, y: 50, gap: 24, scale: 3.6 };
  for (let f = 0; f < FLOOR_Y.length; f++) g.text(FLOOR_NAMES[f]!, 10, my(m, FLOOR_Y[f]!) - 8, C.lightGrey);
  const inStore = game.scene === 'store' && game.store ? game.store.id : null;
  schematic(g, game, m, inStore);
  if (!inStore && Math.floor(game.frame / 10) % 2) {
    const p = L.player;
    g.rect(mx(m, p.x) - 2, my(m, p.y) - 8, 5, 8, C.white);
    g.rect(mx(m, p.x) - 1, my(m, p.y) - 11, 3, 3, C.red);
  }
  const legend: [number | null, string][] = [
    [C.red, TEXT.legendPackage], [C.grey, TEXT.legendCleared], [C.blue, TEXT.legendShop], [null, TEXT.legendClosed],
  ];
  legend.forEach(([color, label], i) => {
    const x = 10 + i * 62;
    if (color === null) g.box(x, 188, 8, 8, C.darkGrey);
    else g.rect(x, 188, 8, 8, color);
    g.text(label, x + 11, 189, C.white);
  });
  g.text(TEXT.inventory, 10, 206, C.cyan);
  const items = game.run!.inventory;
  if (!items.length) g.text(TEXT.inventoryNone, 50, 206, C.grey);
  items.slice(-9).forEach((item, i) => g.sprite(SPRITES[JOKE_ICONS[item] ?? 'coupon']!, 0, 50 + i * 20, 201));
  g.text(`PKG ${L.packages}/${TARGET_COUNT}`, 10, 224, C.white);
  g.text('SELECT: CLOSE', 246, 224, C.grey, { align: 'right' });
}

export function drawPause(g: Gfx, game: Game): void {
  g.dither(0, 16, 256, 224, C.black, 2);
  g.panel(92, 108, 72, 23, C.black, C.white);
  if (Math.floor(game.overlayT / 24) % 2 === 0) g.text(TEXT.pause, 128, 116, C.white, { align: 'center' });
}

export function drawKiosk(g: Gfx, game: Game): void {
  const k = game.level!.kiosk;
  if (!k) return;
  // Top corner, clear of the agent; drop below a banner if one is up.
  const x = 130;
  const y = game.fx.banner ? 22 + game.fx.banner.lines.length * 10 + 7 : 18;
  g.panel(x, y, 124, 88, C.black, C.cyan);
  const m: MapFrame = { x: x + 6, y: y + 14, gap: 11, scale: 6.8 };
  schematic(g, game, m, k.store);
  if (k.store) {
    const s = storeDef(k.store);
    g.text(TEXT.nearest, x + 62, y + 4, C.yellow, { align: 'center' });
    g.tiny(s.name, x + 62, y + 77, C.white, 'center');
    // An arrow over the highlighted store.
    if (Math.floor(game.frame / 8) % 2) g.text('↓', mx(m, doorX(s)) - 2, my(m, FLOOR_Y[s.floor]!) - 12, C.white);
  } else g.text(TEXT.allFound, x + 62, y + 4, C.lime, { align: 'center' });
}

export function drawPhotoStrip(g: Gfx, game: Game): void {
  const t = game.level!.photo;
  if (t <= 0) return;
  const x = 218;
  // Slides up out of the slot, then drops away.
  const age = PHOTO_FRAMES - t;
  const y = t < 20 ? 40 + (20 - t) * 10 : Math.max(40, 240 - age * 8);
  g.rect(x, y, 30, 124, C.white);
  const poses = [AGENT.selfie, AGENT.stand, AGENT.duck, AGENT.jump];
  poses.forEach((frame, i) => {
    const fy = y + 3 + i * 30;
    g.rect(x + 3, fy, 24, 27, [C.plum, C.darkTeal, C.wine, C.darkBlue][i]!);
    g.sprite(SPRITES.agent!, frame, x + 7, fy + 2, { flip: i === 3 });
  });
}

function heart(g: Gfx, x: number, y: number): void {
  g.text('♥', x, y, C.red);
}

/** The parody photo app. `t` is frames since the card appeared. */
export function drawSpygram(g: Gfx, post: Post, t: number, backdrop: 'roof' | 'garage'): void {
  const x = 48;
  const y = 30;
  const w = 160;
  g.rect(x - 2, y - 2, w + 4, 184, C.black);
  g.rect(x, y, w, 180, C.white);
  g.rect(x, y, w, 17, C.magenta);
  // Camera glyph.
  g.rect(x + 6, y + 5, 12, 9, C.white);
  g.rect(x + 9, y + 3, 6, 2, C.white);
  g.rect(x + 9, y + 7, 6, 5, C.magenta);
  g.rect(x + 11, y + 8, 2, 3, C.white);
  g.text(TEXT.spygram, x + 23, y + 5, C.white);
  g.text(TEXT.agentHandle, x + w - 5, y + 5, C.palePink, { align: 'right' });

  const py = y + 19;
  if (backdrop === 'roof') {
    g.rect(x + 4, py, w - 8, 92, C.purple);
    g.rect(x + 4, py + 40, w - 8, 20, C.pink);
    g.dither(x + 4, py + 36, w - 8, 8, C.pink, 2);
    g.rect(x + 4, py + 60, w - 8, 32, C.darkGrey);
    g.rect(x + 108, py + 8, 14, 14, C.yellow);
    for (let i = 0; i < 7; i++) g.rect(x + 8 + i * 22, py + 44 - ((i * 13) % 18), 14, 16 + ((i * 13) % 18), C.darkPurple);
  } else {
    g.rect(x + 4, py, w - 8, 92, C.darkGrey);
    g.rect(x + 4, py + 62, w - 8, 30, C.grey);
    for (let i = 0; i < 4; i++) g.rect(x + 14 + i * 40, py, 6, 62, C.lightGrey);
    g.rect(x + 4, py + 56, w - 8, 3, C.gold);
    g.sprite(SPRITES.wagon!, 0, x + 82, py + 52);
  }
  g.sprite(SPRITES.agent!, AGENT.selfie, x + 34, py + 20, { scale: 3 });
  // Likes climbing quickly.
  const likes = Math.floor((t * t) / 6 + t * 3);
  heart(g, x + 6, py + 98);
  g.text(likes.toLocaleString('en-US'), x + 15, py + 98, C.black);
  post.caption.forEach((line, i) => g.text(line, x + 6, py + 111 + i * 10, C.black));
  g.rect(x + 4, py + 133, w - 8, 1, C.lightGrey);
  if (t > 30) g.text(post.comment, x + 6, py + 140, C.darkBlue);
}
