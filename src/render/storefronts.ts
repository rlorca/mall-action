import { spr } from '../art/registry';
import { centerTiny, drawTiny } from '../core/font';
import { C } from '../core/palette';
import { hash } from '../core/rng';
import type { Surface } from '../core/surface';
import { T } from '../game/copy';
import { CEIL, STORE_W, type StoreDef, type StoreId } from '../game/layout';

/** Window interiors are 25 x 24. */
const WIN_W = 25;
const WIN_H = 24;
interface Look { wall: number; back: number; sign: number; ink: number }
const LOOK: Record<StoreId, Look> = {
  forever12: { wall: C.pink, back: C.lpink, sign: C.crimson, ink: C.white },
  radioshock: { wall: C.dgrey, back: C.slate, sign: C.red, ink: C.white },
  crookstone: { wall: C.teal, back: C.mint, sign: C.dblue, ink: C.lsky },
  gamestonk: { wall: C.dark, back: C.purpleNight, sign: C.blue, ink: C.lime },
  kgb: { wall: C.yellow, back: C.lyellow, sign: C.red, ink: C.lyellow },
  blockbluster: { wall: C.blue, back: C.dark, sign: C.dgrey, ink: C.light },
  spenders: { wall: C.plum, back: C.black, sign: C.blue, ink: C.lgreen },
  sambaddy: { wall: C.maroon, back: C.orange, sign: C.red, ink: C.yellow },
  imagine: { wall: C.silver, back: C.night, sign: C.blue, ink: C.white },
  hotspy: { wall: C.orange, back: C.lsky, sign: C.red, ink: C.white },
  circuitpity: { wall: C.crimson, back: C.black, sign: C.dgrey, ink: C.light },
  lockpicker: { wall: C.light, back: C.white, sign: C.crimson, ink: C.white },
  borderline: { wall: C.wood, back: C.dark, sign: C.dgrey, ink: C.light },
};

type Window = (g: Surface, x: number, y: number, t: number) => void;
const shelf = (g: Surface, x: number, y: number, c: number): void => g.rect(x, y, WIN_W, 1, c);
const at = (name: string, dx: number, dy: number, rate = 0): Window => (g, x, y, t) => g.sprite(spr(name, rate ? t / rate : 0), x + dx, y + dy);

/** [left window, right window] of every open store. */
const WINDOWS: Partial<Record<StoreId, readonly [Window, Window]>> = {
  forever12: [
    (g, x, y) => {
      g.sprite(spr('mannequin'), x + 3, y + 4);
      g.sprite(spr('mannequinB'), x + 14, y + 4);
    },
    at('rack', 0, 3, 40),
  ],
  radioshock: [
    (g, x, y, t) => {
      for (const [i, dx, dy] of [[0, 0, 13], [1, 13, 13], [2, 6, 1]] as const) {
        g.sprite(spr('tv'), x + dx, y + dy);
        for (let j = 0; j < 6; j++) for (let k = 0; k < 8; k++) g.px(x + dx + 1 + k, y + dy + 4 + j, [C.black, C.light, C.white, C.grey][hash(k + i * 9, j, Math.floor(t / 4)) & 3]!);
      }
    },
    (g, x, y, t) => {
      g.sprite(spr('walkie'), x + 4, y + 6);
      g.sprite(spr('walkie'), x + 15, y + 6);
      shelf(g, x, y + 20, C.light);
      if ((t >> 4) & 1) {
        g.line(x + 11, y + 6, x + 13, y + 8, C.yellow);
        g.line(x + 13, y + 8, x + 11, y + 10, C.yellow);
      }
      drawTiny(g, '10-4', x + 6, y + 0, C.lime);
    },
  ],
  crookstone: [at('chair', 2, 4, 6), at('gadgets', 1, 4)],
  gamestonk: [
    at('consoles', 1, 3),
    (g, x, y, t) => {
      g.sprite(spr('rocketPoster', t / 20), x, y + 3);
      g.rect(x + 14, y + 8, 11, 10, C.light);
      g.rect(x + 15, y + 9, 9, 7, C.black);
      const f = Math.floor(t / 12) % 6;
      g.rect(x + 15 + f, y + 13, 2, 2, C.lgreen);
      g.rect(x + 22, y + 11 + (f % 3), 1, 2, C.red);
      g.rect(x + 17, y + 18, 5, 5, C.dgrey);
    },
  ],
  kgb: [
    (g, x, y, t) => {
      g.sprite(spr('teddy', t / 30), x + 1, y + 9);
      g.sprite(spr('teddy', t / 30 + 1), x + 14, y + 9);
      drawTiny(g, 'DA!', x + 7, y + 1, C.red);
    },
    (g, x, y, t) => {
      g.sprite(spr('toyRobot', t / 24), x + 2, y + 12);
      g.sprite(spr('toyRocket'), x + 15, y + 10 - ((t >> 4) & 1));
    },
  ],
  spenders: [
    (g, x, y, t) => {
      for (const [k, dx, c] of [[0, 2, C.red], [1, 14, C.lime]] as const) {
        g.sprite(spr('lava'), x + dx, y + 5);
        for (let i = 0; i < 3; i++) {
          const yy = 11 - (((t / (5 + i) + i * 5 + k * 3) % 22) - 11) ** 2 / 12;
          g.disc(x + dx + 3 + ((i + k) % 2), y + 8 + Math.max(0, Math.min(9, yy)), i === 1 ? 2 : 1, c);
        }
      }
    },
    (g, x, y, t) => {
      g.sprite(spr('plasma'), x + 3, y + 3);
      for (let i = 0; i < 5; i++) {
        const a = (hash(i, Math.floor(t / 5)) % 628) / 100;
        const m = a + ((hash(i, 7, Math.floor(t / 5)) % 100) - 50) / 90;
        const [mx, my] = [x + 12.5 + Math.cos(m) * 4, y + 11.5 + Math.sin(m) * 4];
        g.line(x + 12, y + 11, mx, my, C.white);
        g.line(mx, my, x + 12.5 + Math.cos(a) * 8, y + 11.5 + Math.sin(a) * 8, i & 1 ? C.orchid : C.sky);
      }
    },
  ],
  sambaddy: [
    at('records', 1, 3),
    (g, x, y, t) => {
      g.sprite(spr('boombox', t / 10), x, y + 6);
      const n = (t >> 4) % 4;
      g.rect(x + 4 + n * 5, y + 3 - (n & 1), 2, 2, C.white);
      g.rect(x + 5 + n * 5, y - (n & 1), 1, 4, C.white);
    },
  ],
  imagine: [
    (g, x, y, t) => {
      const k = Math.abs(((t / 3) % 22) - 11);
      g.rect(x, y + 20, WIN_W, 4, C.slate);
      g.rect(x + k + 13 > x + 24 ? x + 1 : x + 1, y + 20, WIN_W - 2, 1, C.sky);
      g.sprite(spr('vacuum'), x + k, y + 15);
      drawTiny(g, 'VROOM', x + 2, y + 4, C.sky);
    },
    (g, x, y, t) => {
      const r = 5 + Math.sin(t / 14) * 1.6;
      g.disc(x + 12, y + 9, r + 2, C.dblue);
      g.disc(x + 12, y + 9, r, C.azure);
      g.disc(x + 12, y + 9, r - 2, C.aqua);
      g.disc(x + 11, y + 8, r - 4, C.white);
      g.sprite(spr('orbStand'), x + 6, y + 16);
    },
  ],
  hotspy: [at('lemonade', 2, 3, 24), (g, x, y) => {
    g.sprite(spr('corndog'), x + 1, y + 4);
    g.sprite(spr('corndog'), x + 9, y + 1);
    g.sprite(spr('corndog'), x + 17, y + 4);
    g.rect(x + 1, y + 17, 23, 7, C.red);
    for (let i = 0; i < 4; i++) g.rect(x + 4 + i * 6, y + 17, 3, 7, C.white);
  }],
  lockpicker: [
    (g, x, y) => {
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 2; k++) g.sprite(spr('sneaker', r + k), x + 2 + k * 12, y + 2 + r * 7);
        shelf(g, x, y + 7 + r * 7, C.wood);
      }
    },
    (g, x, y) => {
      g.sprite(spr('jersey'), x + 0, y + 1);
      g.sprite(spr('basketball'), x + 14, y + 13);
      g.sprite(spr('basketball'), x + 4, y + 14);
      g.sprite(spr('basketball'), x + 14, y + 3);
    },
  ],
};

export interface FrontState { cleared: boolean; doorOpen: number; sale: boolean; radar: boolean }

/** One storefront with its floor line at fy. */
export function drawStorefront(g: Surface, s: StoreDef, x: number, fy: number, t: number, st: FrontState): void {
  if (!g.visible(x, fy - CEIL, STORE_W, CEIL)) return;
  const look = LOOK[s.id];
  const top = fy - CEIL;
  g.rect(x, top, STORE_W, CEIL, look.wall);
  // Sign, coloured by role.
  const sign = s.role === 'target' ? (st.cleared ? C.dgrey : look.sign) : look.sign;
  g.rect(x, top, STORE_W, 9, sign);
  g.rect(x, top + 9, STORE_W, 1, C.black);
  g.frame(x, top, STORE_W, 9, st.cleared ? C.dark : s.role === 'closed' ? C.dark : look.ink === C.white ? C.lorange : C.white);
  centerTiny(g, s.name, x + STORE_W / 2, top + 2, st.cleared ? C.light : look.ink);

  if (s.role === 'closed') return drawClosed(g, s, x, fy, look);

  const wy = fy - 32;
  for (const [i, wx] of [[0, x + 2], [1, x + STORE_W - 2 - WIN_W]] as const) {
    g.rect(wx - 1, wy - 1, WIN_W + 2, WIN_H + 2, C.black);
    g.rect(wx, wy, WIN_W, WIN_H, look.back);
    g.within(wx, wy, WIN_W, WIN_H, () => WINDOWS[s.id]![i](g, wx, wy, t + i * 17));
    g.line(wx + 1, wy + 4, wx + 4, wy + 1, C.white);
    if (st.cleared) g.shade(wx, wy, WIN_W, WIN_H, 2);
  }
  g.rect(x, fy - 6, STORE_W, 6, look.wall);
  g.rect(x, fy - 7, STORE_W, 1, C.black);
  g.rect(x, fy - 2, STORE_W, 2, C.black);
  drawDoor(g, s, x + 29, fy, t, st);
  if (st.sale && !st.cleared) {
    g.box(x + 23, fy - 34, 34, 9, C.yellow, C.red);
    centerTiny(g, T.sale, x + 40, fy - 32, C.red);
  }
}
function drawDoor(g: Surface, s: StoreDef, x: number, fy: number, t: number, st: FrontState): void {
  const y = fy - 30;
  const blink = (t >> 4) & 1;
  const main = st.cleared ? C.dark : s.role === 'target' ? (blink ? C.red : C.maroon) : C.azure;
  const glass = st.cleared ? C.black : s.role === 'target' ? (blink ? C.lpink : C.salmon) : C.lsky;
  g.rect(x, y, 22, 30, C.black);
  g.rect(x + 1, y + 1, 20, 29, C.ink);
  g.dither(x + 4, y + 8, 14, 22, C.dark);
  const open = Math.round(Math.min(1, st.doorOpen / 10) * 7);
  for (const k of [0, 1]) {
    const dx = k ? x + 11 + open : x + 1 - 0;
    const w = 10 - open;
    g.rect(dx, y + 1, w, 29, main);
    if (w > 5) {
      g.rect(dx + 2, y + 4, w - 4, 13, glass);
      g.rect(dx + 2, y + 20, w - 4, 7, C.black);
      g.rect(dx + 3, y + 21, w - 5, 5, main);
      g.rect(k ? dx + 1 : dx + w - 2, y + 17, 1, 3, C.yellow);
    }
  }
  if (!open) g.rect(x + 11, y + 1, 1, 29, C.black);
  if (st.radar && !st.cleared && s.role === 'target' && (t >> 3) & 1) centerTiny(g, '!', x + 11, y - 5, C.yellow);
}
function shutter(g: Surface, x: number, y: number, w: number, h: number): void {
  g.rect(x, y, w, h, C.light);
  for (let i = 0; i < h; i += 3) g.rect(x, y + i, w, 1, C.grey);
  g.rect(x, y + h - 2, w, 2, C.dgrey);
}
function drawClosed(g: Surface, s: StoreDef, x: number, fy: number, look: Look): void {
  const y = fy - 33;
  g.rect(x + 2, y - 1, STORE_W - 4, 34, C.black);
  if (s.id === 'circuitpity') {
    for (let i = 0; i < 4; i++) {
      g.sprite(spr('tv'), x + 6 + i * 18, fy - 12);
      if (i !== 2) g.line(x + 8 + i * 18, fy - 8, x + 13 + i * 18, fy - 4, C.dark);
    }
    shutter(g, x + 3, y, STORE_W - 6, 19);
    centerTiny(g, 'OUT OF POWER', x + 40, y + 6, C.maroon);
    return;
  }
  shutter(g, x + 3, y, STORE_W - 6, 33);
  if (s.id === 'blockbluster') {
    g.box(x + 8, fy - 24, 41, 10, C.white, C.red);
    centerTiny(g, T.forLease, x + 28.5, fy - 21, C.red);
    g.sprite(spr('vhs'), x + 56, fy - 26);
  } else {
    g.rect(x + 4, fy - 27, 72, 11, C.yellow);
    g.rect(x + 4, fy - 27, 72, 1, C.red);
    g.rect(x + 4, fy - 17, 72, 1, C.red);
    centerTiny(g, T.closingSale, x + 40, fy - 24, C.maroon);
    centerTiny(g, 'ALL MUST READ', x + 40, fy - 11, look.wall);
  }
}
