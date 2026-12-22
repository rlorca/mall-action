/** One 80px storefront: sign, door and two window displays that say what it sells. */
import { C } from '../art/palette';
import { WINDOWS } from '../art/windows';
import { STORE_W, type StoreDef } from '../game/mall/layout';
import { TEXT } from '../game/copy';
import type { Gfx } from './gfx';
import type { StoreId } from '../game/types';

interface Look {
  trim: number;
  trim2: number;
  interior: number;
}

const LOOKS: Record<StoreId, Look> = {
  forever12: { trim: C.hotPink, trim2: C.plum, interior: C.darkPurple },
  radioshock: { trim: C.red, trim2: C.wine, interior: C.darkTeal },
  crookstone: { trim: C.olive, trim2: C.darkBrown, interior: C.cream },
  gamestonk: { trim: C.darkGrey, trim2: C.wine, interior: C.paleBlue },
  kgbtoys: { trim: C.crimson, trim2: C.darkRed, interior: C.paleBlue },
  blockbluster: { trim: C.navy, trim2: C.gold, interior: C.black },
  spenders: { trim: C.purple, trim2: C.darkPurple, interior: C.black },
  sambaddy: { trim: C.orange, trim2: C.wine, interior: C.lavender },
  sharper: { trim: C.teal, trim2: C.darkTeal, interior: C.darkPurple },
  hotspy: { trim: C.gold, trim2: C.orange, interior: C.teal },
  circuitpity: { trim: C.green, trim2: C.darkGreen, interior: C.darkGrey },
  footlockpicker: { trim: C.white, trim2: C.darkGrey, interior: C.forest },
  borderline: { trim: C.brown, trim2: C.darkBrown, interior: C.cream },
};

const SIGN_COLORS = { target: C.peach, shop: C.cyan, closed: C.lightGrey } as const;

export interface StorefrontState {
  clock: number;
  cleared: boolean;
  /** A spy is stepping out. */
  doorOpen: boolean;
  blackFriday: boolean;
}

function shutter(g: Gfx, x: number, y: number, w: number, h: number): void {
  g.rect(x, y, w, h, C.grey);
  for (let j = y + 1; j < y + h; j += 3) g.rect(x, j, w, 1, C.darkGrey);
  for (let j = y + 2; j < y + h; j += 3) g.rect(x, j, w, 1, C.lightGrey);
  g.rect(x, y + h - 2, w, 2, C.darkGrey);
}

function door(g: Gfx, x: number, floorY: number, def: StoreDef, s: StorefrontState): void {
  const dx = x + STORE_W / 2 - 10;
  const dy = floorY - 32;
  g.rect(dx, dy, 20, 32, C.lightGrey);
  if (s.cleared || s.doorOpen) {
    g.rect(dx + 2, dy + 2, 16, 30, C.black);
    if (s.cleared) g.box(dx + 2, dy + 2, 16, 30, C.darkGrey);
    return;
  }
  const blink = Math.floor(s.clock / 20) % 3 === 2;
  const face = def.role === 'target' ? (blink ? C.wine : C.red) : C.blue;
  const shade = def.role === 'target' ? (blink ? C.darkRed : C.wine) : C.darkBlue;
  g.rect(dx + 2, dy + 2, 16, 30, face);
  g.rect(dx + 9, dy + 2, 2, 30, shade);
  g.rect(dx + 4, dy + 5, 4, 10, shade);
  g.rect(dx + 12, dy + 5, 4, 10, shade);
  g.rect(dx + 5, dy + 6, 2, 8, C.paleBlue);
  g.rect(dx + 13, dy + 6, 2, 8, C.paleBlue);
  g.rect(dx + 7, dy + 19, 2, 3, C.gold);
  g.rect(dx + 11, dy + 19, 2, 3, C.gold);
}

/** Draw a storefront whose left edge is at x and whose floor line is floorY. */
export function drawStorefront(g: Gfx, def: StoreDef, x: number, floorY: number, s: StorefrontState): void {
  const look = LOOKS[def.id];
  const top = floorY - 44;
  g.rect(x, top, STORE_W, 44, look.trim2);
  g.rect(x, top, STORE_W, 1, look.trim);
  // Sign board.
  g.rect(x + 1, top + 1, STORE_W - 2, 9, C.black);
  g.tiny(def.name, x + STORE_W / 2, top + 3, s.cleared ? C.grey : SIGN_COLORS[def.role], 'center');
  g.rect(x, top + 10, STORE_W, 1, look.trim);

  for (let i = 0; i < 2; i++) {
    const wx = i === 0 ? x + 2 : x + STORE_W - 30;
    const wy = top + 12;
    g.rect(wx, wy, 28, 30, look.trim);
    g.rect(wx + 1, wy + 1, 26, 28, look.interior);
    const art = WINDOWS[def.windows[i]!];
    const frame = art.rate ? Math.floor(s.clock / art.rate) + i : 0;
    g.sprite(art, frame, wx + 2, wy + 4);
    if (def.windows[i] === 'lease') {
      g.tiny('FOR', wx + 14, wy + 12, C.black, 'center');
      g.tiny('LEASE', wx + 14, wy + 18, C.black, 'center');
    }
    if (def.windows[i] === 'moon') {
      g.tiny('TO THE', wx + 14, wy + 5, C.white, 'center');
      g.tiny('MOON', wx + 10, wy + 12, C.white, 'center');
    }
    // A glint on the glass.
    g.rect(wx + 3, wy + 2, 1, 4, C.white);
    g.rect(wx + 4, wy + 2, 1, 2, C.white);
    if (s.cleared) g.dither(wx + 1, wy + 1, 26, 28, C.black, 2);
  }
  g.rect(x, floorY - 2, STORE_W, 2, look.trim);
  door(g, x, floorY, def, s);

  if (def.id === 'blockbluster') {
    shutter(g, x + 30, floorY - 32, 20, 32);
  } else if (def.id === 'circuitpity') {
    shutter(g, x + 2, floorY - 32, STORE_W - 4, 17);
    shutter(g, x + 30, floorY - 15, 20, 15);
  } else if (def.id === 'borderline') {
    shutter(g, x + 2, floorY - 32, STORE_W - 4, 32);
    const w = TEXT.closingSale.length * 4 + 7;
    const bx = x + Math.floor((STORE_W - w) / 2);
    g.rect(bx, floorY - 24, w, 11, C.red);
    g.box(bx, floorY - 24, w, 11, C.white);
    g.tiny(TEXT.closingSale, x + STORE_W / 2, floorY - 21, C.white, 'center');
  }

  if (s.blackFriday && def.role !== 'closed' && !s.cleared) {
    const w = TEXT.sale.length * 4 + 3;
    const sx = x + STORE_W / 2 - Math.floor(w / 2);
    g.rect(sx, floorY - 31, w, 9, Math.floor(s.clock / 16) % 2 ? C.gold : C.yellow);
    g.box(sx, floorY - 31, w, 9, C.red);
    g.tiny(TEXT.sale, x + STORE_W / 2, floorY - 29, C.black, 'center');
  }
}
