/**
 * Window displays, 24x24, bottom-aligned in a storefront window. Each one should
 * say what the shop sells without reading the sign.
 */
import { C } from './palette';
import { painted, type Sprite } from './sprite';
import type { Display } from '../game/mall/layout';
import type { Bitmap } from './bitmap';

function mannequin(b: Bitmap, x: number, dress: number): void {
  b.disc(x + 3, 3, 2, 3).rect(x + 2, 5, 3, 2, 3);
  if (dress === 2) {
    b.rect(x + 1, 7, 5, 5, 2).line(x + 1, 12, x, 17, 2).line(x + 5, 12, x + 6, 17, 2);
    b.rect(x + 1, 12, 5, 6, 2).rect(x, 15, 7, 3, 2);
  } else {
    b.rect(x + 1, 7, 5, 8, 2).rect(x + 3, 7, 1, 8, 1);
    b.rect(x + 1, 15, 2, 4, 1).rect(x + 4, 15, 2, 4, 1);
  }
  b.line(x + 1, 8, x - 1, 13, 3).line(x + 5, 8, x + 7, 13, 3);
  b.rect(x + 3, 19, 1, 3, 1).rect(x + 1, 22, 5, 2, 1);
}

export const WINDOWS: Record<Display, Sprite> = {
  mannequins: painted(24, 24, [C.black, C.hotPink, C.cream], 1, (b) => {
    mannequin(b, 2, 2);
    mannequin(b, 15, 1);
  }),
  rack: painted(24, 24, [C.lightGrey, C.magenta, C.cyan], 1, (b) => {
    b.rect(1, 3, 22, 1, 1).rect(2, 3, 1, 21, 1).rect(21, 3, 1, 21, 1).rect(0, 23, 6, 1, 1).rect(18, 23, 6, 1, 1);
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 4;
      const c = i % 2 === 0 ? 2 : 3;
      b.set(x + 1, 4, 1).rect(x, 5, 3, 1, c).rect(x - 1, 6, 5, 3, c).rect(x, 9, 3, 8 + (i % 2) * 3, c);
    }
  }),
  tvs: painted(24, 24, [C.darkGrey, C.lightGrey, C.paleBlue], 3, (b, f) => {
    const tv = (x: number, y: number, w: number, h: number, seed: number) => {
      b.rect(x, y, w, h, 1).rect(x + 1, y + 1, w - 4, h - 2, 2);
      for (let j = y + 1; j < y + h - 1; j++) {
        for (let i = x + 1; i < x + w - 3; i++) if ((i * 7 + j * 11 + (f + seed) * 5) % 5 < 2) b.set(i, j, 3);
      }
      b.set(x + w - 2, y + 2, 2).set(x + w - 2, y + 4, 2);
    };
    tv(0, 14, 13, 10, 1);
    tv(12, 14, 12, 10, 2);
    tv(4, 3, 16, 11, 0);
    b.line(10, 0, 12, 3, 2).line(16, 0, 13, 3, 2);
  }, 6),
  walkies: painted(24, 24, [C.black, C.darkGreen, C.lime], 2, (b, f) => {
    for (const x of [2, 14]) {
      b.rect(x + 1, 3, 1, 7, 1).rect(x, 9, 8, 15, 1).rect(x + 1, 10, 6, 13, 2);
      b.rect(x + 2, 11, 4, 3, 3);
      for (let y = 16; y < 22; y += 2) b.rect(x + 2, y, 4, 1, 1);
    }
    for (let r = 2; r <= 2 + f * 2; r += 2) b.ring(12, 8, r + 1, 3);
  }, 20),
  chair: painted(24, 24, [C.black, C.wine, C.lightOrange], 2, (b, f) => {
    const x = f;
    b.rect(3 + x, 2, 8, 16, 2).rect(4 + x, 3, 6, 4, 3).rect(3 + x, 13, 16, 6, 2).rect(5 + x, 13, 12, 2, 3);
    b.rect(16 + x, 11, 4, 8, 2).line(19 + x, 17, 22 + x, 22, 2).line(18 + x, 17, 21 + x, 22, 2);
    b.rect(2, 19, 18, 3, 1).rect(4, 22, 3, 2, 1).rect(14, 22, 3, 2, 1);
    if (f) b.set(1, 5, 3).set(0, 9, 3).set(13, 4, 3).set(14, 8, 3);
  }, 5),
  pedestals: painted(24, 24, [C.grey, C.lightGrey, C.cyan], 2, (b, f) => {
    b.rect(2, 16, 8, 8, 2).rect(1, 15, 10, 2, 1).rect(14, 12, 8, 12, 2).rect(13, 11, 10, 2, 1);
    // A globe and a tiny robot arm thing.
    b.disc(6, 10, 4, 3).ring(6, 10, 4, 1).line(3 + f, 7, 3 + f, 13, 1).rect(4, 14, 5, 1, 1);
    b.rect(16, 6, 5, 5, 2).rect(17, 7, 3, 2, 3).line(18, 6, 16 + f * 4, 1, 1).disc(16 + f * 4, 1, 1, 3);
  }, 15),
  consoles: painted(24, 24, [C.black, C.lightGrey, C.red], 1, (b) => {
    for (let i = 0; i < 3; i++) {
      const y = 9 + i * 5;
      b.rect(1, y, 15, 5, 1).rect(2, y + 1, 13, 3, 2).rect(3, y + 2, 5, 1, 1).set(13, y + 2, 3);
    }
    for (let i = 0; i < 2; i++) b.rect(17, 5 + i * 10, 7, 9, 1).rect(18, 6 + i * 10, 5, 4, 3).rect(19, 11 + i * 10, 3, 2, 2);
    b.rect(4, 4, 8, 4, 1).rect(5, 5, 2, 2, 3).rect(9, 5, 2, 2, 2);
  }),
  moon: painted(24, 24, [C.darkBlue, C.white, C.red], 4, (b, f) => {
    // A poster (the words are lettered on by the storefront) over a demo TV.
    b.rect(0, 0, 24, 16, 1);
    const y = 9 - (f % 3);
    b.rect(19, y, 2, 1, 2).rect(18, y + 1, 4, 4, 2).rect(17, y + 4, 1, 2, 3).rect(22, y + 4, 1, 2, 3).rect(19, y + 2, 2, 2, 3);
    b.set(19, y + 5 + (f % 2), 3).set(20, y + 6 - (f % 2), 3);
    b.rect(3, 17, 18, 7, 2).rect(5, 18, 14, 5, 1);
    b.rect(6 + ((f * 3) % 11), 20, 2, 2, 3).rect(14, 19 + (f % 2), 2, 2, 2);
  }, 12),
  bears: painted(24, 24, [C.black, C.orange, C.red], 2, (b, f) => {
    const bear = (x: number, y: number) => {
      b.disc(x + 1, y + 2, 1.5, 2).disc(x + 8, y + 2, 1.5, 2).disc(x + 4.5, y + 5, 3.5, 2);
      b.set(x + 3, y + 5, 1).set(x + 6, y + 5, 1).rect(x + 4, y + 6, 2, 1, 1);
      b.disc(x + 4.5, y + 12, 3.5, 2).disc(x + 1, y + 14, 1.5, 2).disc(x + 8, y + 14, 1.5, 2);
      // The fur hat with a red star.
      b.rect(x + 1, y - 1, 8, 4, 1).rect(x, y + 1, 2, 4, 1).rect(x + 8, y + 1, 2, 4, 1).rect(x + 4, y, 2, 2, 3);
    };
    bear(1, 8 + f);
    bear(13, 9 - f);
  }, 24),
  robot: painted(24, 24, [C.black, C.lightGrey, C.red], 2, (b, f) => {
    b.rect(3, 4, 9, 7, 2).box(3, 4, 9, 7, 1).set(5, 7, 3).set(9, 7, 3).line(7, 1, 7, 4, 1).disc(7, 1, 1, 3);
    b.rect(2, 11, 11, 8, 2).box(2, 11, 11, 8, 1).rect(5, 13, 5, 3, 3);
    b.line(13, 13, 15, f ? 9 : 17, 2).line(1, 13, 0, f ? 17 : 9, 2);
    b.rect(4, 19, 2, 5, 1).rect(9, 19, 2, 5, 1);
    // Toy rocket.
    b.line(19, 6, 17, 10, 3).line(19, 6, 21, 10, 3).rect(17, 10, 5, 11, 2).rect(18, 12, 3, 3, 3);
    b.line(17, 17, 15, 23, 3).line(21, 17, 23, 23, 3);
  }, 16),
  lease: painted(24, 24, [C.black, C.cream, C.red], 1, (b) => {
    b.line(12, 0, 4, 6, 1).line(12, 0, 20, 6, 1);
    b.rect(0, 6, 24, 15, 2).box(0, 6, 24, 15, 1).rect(1, 7, 22, 2, 3).rect(1, 18, 22, 2, 3);
  }),
  vhs: painted(24, 24, [C.darkGrey, C.lavender, C.grey], 1, (b) => {
    b.rect(3, 1, 18, 22, 2).box(3, 1, 18, 22, 1).rect(5, 3, 14, 3, 3);
    b.disc(12, 12, 5, 1).disc(12, 12, 2, 3).line(5, 19, 18, 19, 1).line(5, 21, 14, 21, 3);
    b.line(3, 1, 9, 7, 3).line(20, 22, 15, 17, 3);
  }),
  lava: painted(24, 24, [C.grey, C.orange, C.magenta], 4, (b, f) => {
    b.rect(8, 0, 8, 3, 1).rect(6, 20, 12, 4, 1);
    for (let y = 3; y < 20; y++) {
      const half = 3 + Math.round(((y - 3) / 17) * 2.5);
      b.rect(12 - half, y, half * 2, 1, 3);
    }
    const blobs = [[12, 6 + f * 2, 2.5], [10, 16 - f * 2, 2], [14, 12 + ((f + 2) % 4) - 2, 1.5]];
    for (const [x, y, r] of blobs) b.disc(x!, y!, r!, 2);
    b.rect(9, 18, 6, 2, 2);
  }, 14),
  plasma: painted(24, 24, [C.darkPurple, C.violet, C.white], 3, (b, f) => {
    b.disc(12, 10, 9, 1).ring(12, 10, 9.5, 2).disc(12, 10, 2, 3);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + f * 0.45;
      const mx = 12 + Math.cos(a + 0.35) * 5;
      const my = 10 + Math.sin(a + 0.35) * 5;
      b.line(12, 10, mx, my, 2).line(mx, my, 12 + Math.cos(a) * 9, 10 + Math.sin(a) * 9, 2);
      b.set(12 + Math.cos(a) * 9, 10 + Math.sin(a) * 9, 3);
    }
    b.rect(8, 19, 9, 5, 1).rect(6, 22, 13, 2, 2);
  }, 6),
  vinyl: painted(24, 24, [C.black, C.lightGrey, C.red], 4, (b, f) => {
    b.disc(8, 8, 7.5, 1).ring(8, 8, 5.5, 2).disc(8, 8, 2.5, 3);
    const a = (f / 4) * Math.PI * 2;
    b.set(8 + Math.cos(a) * 4, 8 + Math.sin(a) * 4, 2).set(8, 8, 2);
    for (let i = 0; i < 3; i++) {
      const x = 2 + i * 7;
      b.rect(x, 17, 6, 7, 2).box(x, 17, 6, 7, 1).rect(x + 1, 19, 4, 2, i === 1 ? 3 : 1);
    }
    b.rect(17, 2, 6, 13, 3).box(17, 2, 6, 13, 1).rect(18, 4, 4, 2, 2);
  }, 7),
  boombox: painted(24, 24, [C.black, C.grey, C.white], 2, (b, f) => {
    b.rect(6, 8, 12, 1, 3).rect(6, 8, 1, 3, 3).rect(17, 8, 1, 3, 3);
    b.rect(0, 11, 24, 13, 2).box(0, 11, 24, 13, 1);
    for (const x of [5, 18]) b.disc(x, 18, 4 + f * 0.6, 1).disc(x, 18, 1.5 + f, 3);
    b.rect(10, 13, 4, 2, 3).rect(10, 18, 4, 4, 1);
    if (f) b.line(3, 6, 1, 2, 3).line(21, 6, 23, 2, 3);
  }, 9),
  vacuum: painted(24, 24, [C.black, C.lightGrey, C.lime], 4, (b, f) => {
    const x = [2, 5, 8, 5][f]!;
    b.rect(x, 17, 14, 5, 1).rect(x + 1, 16, 12, 3, 2).rect(x + 4, 15, 6, 2, 2).set(x + 6, 17, 3).set(x + 7, 17, 3);
    b.rect(x + 1, 22, 3, 2, 1).rect(x + 10, 22, 3, 2, 1);
    for (let i = 0; i < 5; i++) b.set((i * 7 + 19) % 23, 22 + (i % 2), 2);
    // A shelf with a second unit showing off its underside.
    b.rect(3, 9, 18, 1, 2).disc(12, 4, 4.5, 2).disc(12, 4, 3, 1).set(12, 4, 3);
  }, 14),
  orb: painted(24, 24, [C.darkBlue, C.cyan, C.white], 4, (b, f) => {
    const r = [6, 7, 8, 7][f]!;
    b.ring(12, 9, r + 2, 1).disc(12, 9, r, 1).disc(12, 9, r - 2, 2).disc(12, 9, r - 5, 3);
    b.rect(10, 17, 4, 5, 1).rect(6, 21, 12, 3, 1).rect(7, 21, 10, 1, 2);
  }, 10),
  lemonade: painted(24, 24, [C.black, C.yellow, C.white], 2, (b, f) => {
    b.rect(3, 11, 16, 13, 3).box(3, 11, 16, 13, 1).rect(4, 14, 14, 9, 2);
    // The pump handle, going up and down.
    const top = f ? 5 : 1;
    b.rect(10, top, 2, 12 - top, 1).rect(6, top, 10, 2, 1);
    b.disc(8, 18, 2.5, 3).disc(14, 20, 2.5, 3).set(8, 18, 2).set(14, 20, 2);
    b.rect(20, 17, 4, 7, 3).rect(21, 19, 2, 4, 2).line(22, 14, 21, 18, 1);
  }, 16),
  corndogs: painted(24, 24, [C.brown, C.orange, C.yellow], 2, (b, f) => {
    b.rect(1, 21, 22, 3, 1);
    for (let i = 0; i < 3; i++) {
      const x = 3 + i * 7;
      b.rect(x + 1, 3, 4, 13, 2).rect(x + 2, 2, 2, 15, 2).rect(x + 2, 16, 2, 6, 1);
      // A mustard squiggle.
      for (let y = 4; y < 15; y++) b.set(x + 2 + ((y + i + f) % 4 < 2 ? 0 : 1), y, 3);
    }
  }, 30),
  deadtv: painted(24, 24, [C.black, C.darkGrey, C.grey], 1, (b) => {
    const tv = (x: number, y: number, w: number, h: number) => {
      b.rect(x, y, w, h, 2).box(x, y, w, h, 1).rect(x + 2, y + 2, w - 5, h - 4, 1).line(x + 3, y + h - 4, x + 6, y + 3, 3);
    };
    tv(0, 13, 13, 11);
    tv(12, 13, 12, 11);
    tv(3, 2, 16, 11);
    b.line(14, 4, 9, 9, 3).line(12, 6, 15, 9, 3);
  }),
  sneakers: painted(24, 24, [C.black, C.white, C.red], 1, (b) => {
    const shoeAt = (x: number, y: number, c: number) => {
      b.rect(x + 1, y, 3, 2, c).rect(x, y + 2, 9, 2, c).set(x + 4, y + 1, c).set(x + 5, y + 1, c);
      b.rect(x, y + 4, 10, 1, 2).set(x + 4, y + 2, 2).set(x + 6, y + 2, 2);
    };
    for (let row = 0; row < 3; row++) {
      shoeAt(1, 2 + row * 8, row % 2 ? 2 : 3);
      shoeAt(13, 2 + row * 8, row % 2 ? 3 : 2);
      b.rect(0, 7 + row * 8, 24, 1, 1);
    }
  }),
  balls: painted(24, 24, [C.black, C.orange, C.skyBlue], 1, (b) => {
    // A jersey on a hanger and two basketballs.
    b.line(12, 0, 7, 3, 1).line(12, 0, 17, 3, 1).rect(6, 3, 12, 11, 3).rect(3, 3, 4, 4, 3).rect(17, 3, 4, 4, 3);
    b.rect(10, 3, 4, 2, 1).rect(10, 7, 1, 5, 1).rect(13, 7, 2, 5, 1);
    for (const x of [5, 18]) {
      b.disc(x, 19, 4.5, 2).line(x - 4, 19, x + 4, 19, 1).line(x, 15, x, 23, 1).set(x - 2, 17, 1).set(x + 2, 21, 1);
    }
  }),
  closingsale: painted(24, 24, [C.black, C.blue, C.red], 1, (b) => {
    for (let i = 0; i < 6; i++) b.rect(3 + (i % 3), 23 - i * 3, 15, 3, i % 2 ? 2 : 3).rect(4 + (i % 3), 23 - i * 3 + 1, 13, 1, 1);
  }),
};
