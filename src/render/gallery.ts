/** ?gallery=1: every sprite, animated, with its name. Scroll with up/down. */
import { C } from '../art/palette';
import { SPRITES } from '../art/registry';
import { THEME_TILES, BOOTH_PAD, DOORMAT, FITTING_CLOSED, FITTING_OPEN, TOY_SHELF, TOY_SHELF_OPEN } from '../art/tiles';
import { STORES } from '../game/mall/layout';
import { drawStorefront } from './storefront';
import type { Gfx } from './gfx';

const CELL_W = 64;
const CELL_H = 52;

export function galleryHeight(): number {
  const spriteRows = Math.ceil(Object.keys(SPRITES).length / 4);
  return 20 + spriteRows * CELL_H + Object.keys(THEME_TILES).length * 20 + 40 + STORES.length * 48;
}

export function drawGallery(g: Gfx, clock: number, scroll: number): void {
  g.clear(C.darkGrey);
  let y = 4 - scroll;
  g.text('SPRITE GALLERY  UP/DOWN', 128, y, C.white, { align: 'center' });
  y += 16;
  const names = Object.keys(SPRITES);
  names.forEach((name, i) => {
    const x = (i % 4) * CELL_W;
    const cy = y + Math.floor(i / 4) * CELL_H;
    if (cy > 240 || cy + CELL_H < 0) return;
    const s = SPRITES[name]!;
    const k = s.h <= 16 ? 2 : 1;
    const frame = Math.floor(clock / (s.rate || 24));
    g.rect(x + 1, cy, CELL_W - 2, CELL_H - 2, i % 2 ? C.grey : C.lavender);
    g.sprite(s, frame, x + Math.floor((CELL_W - s.w * (s.w > 32 ? 1 : k)) / 2), cy + 2, { scale: s.w > 32 ? 1 : k });
    g.tiny(name.replace('window:', 'W ').toUpperCase(), x + CELL_W / 2, cy + CELL_H - 9, C.black, 'center');
  });
  y += Math.ceil(names.length / 4) * CELL_H + 4;
  for (const [theme, t] of Object.entries(THEME_TILES)) {
    g.tiny(theme.toUpperCase(), 4, y + 6, C.white);
    [t.floor, t.wall, t.f, t.fOpen, t.g, t.gOpen, t.counter, t.decor].forEach((tile, i) => g.tile(tile, 50 + i * 18, y));
    y += 20;
  }
  [FITTING_CLOSED, FITTING_OPEN, TOY_SHELF, TOY_SHELF_OPEN, BOOTH_PAD, DOORMAT].forEach((tile, i) => g.tile(tile, 50 + i * 18, y));
  y += 24;
  STORES.forEach((s) => {
    if (y < 240 && y + 48 > 0) {
      drawStorefront(g, s, 88, y + 44, { clock, cleared: false, doorOpen: false, blackFriday: false });
    }
    y += 48;
  });
}
