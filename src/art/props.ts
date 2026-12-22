/** Mall furniture, lights, the getaway wagon and the arrival scenery. */
import { C } from './palette';
import { painted, ascii } from './sprite';

export const lamp = painted(14, 14, [C.black, C.gold, C.white], 1, (b) => {
  b.rect(6, 0, 2, 2, 1);
  for (let y = 0; y < 8; y++) b.rect(5 - Math.floor(y * 0.7), 2 + y, 4 + Math.floor(y * 0.7) * 2, 1, y === 7 ? 1 : 2);
  b.line(5, 2, 1, 9, 1).line(8, 2, 12, 9, 1).rect(1, 10, 12, 1, 1);
  b.rect(5, 11, 4, 2, 3).set(7, 13, 3);
});

export const disco = painted(14, 14, [C.grey, C.lightGrey, C.white], 4, (b, f) => {
  b.disc(6.5, 7, 6, 1).disc(6.5, 7, 5, 2);
  for (let y = 2; y < 13; y += 3) b.rect(1, y, 12, 1, 1);
  for (let x = 1; x < 13; x += 3) for (let y = 1; y < 13; y++) if (b.get(x + (f % 3), y) === 2) b.set(x + (f % 3), y, 1);
  const glint = [[4, 4], [9, 6], [5, 10], [8, 3]][f]!;
  b.rect(glint[0]!, glint[1]!, 2, 2, 3);
}, 8);

export const fountain = painted(44, 22, [C.grey, C.lightGrey, C.skyBlue], 4, (b, f) => {
  // Basin.
  b.rect(1, 14, 42, 2, 2).rect(2, 16, 40, 5, 1).rect(4, 17, 36, 3, 2).rect(0, 21, 44, 1, 1);
  b.rect(4, 13, 36, 1, 3);
  // Column and bowl.
  b.rect(20, 7, 4, 7, 2).rect(14, 6, 16, 2, 2).rect(16, 8, 12, 1, 1);
  // Water jets that never stop.
  for (let k = 0; k < 6; k++) {
    const t = ((f + k * 2) % 8) / 8;
    for (const s of [-1, 1]) {
      const x = 21.5 + s * (2 + t * 13);
      const y = 3 - Math.sin(t * Math.PI) * 3 + t * t * 10;
      b.set(x, y, 3).set(x, y + 1, 3);
    }
  }
  b.rect(21, 1 + (f % 2), 2, 5, 3);
  for (let x = 6 + (f % 3); x < 39; x += 5) b.set(x, 13, 2);
}, 7);

export const kiosk = painted(16, 28, [C.black, C.teal, C.white], 2, (b, f) => {
  b.rect(1, 0, 14, 16, 1).rect(2, 1, 12, 14, 2);
  b.rect(3, 2, 10, 2, 3);
  b.rect(3, 6, 4, 3, 3).rect(9, 6, 4, 3, 3).rect(3, 11, 6, 2, 3);
  b.rect(f === 0 ? 10 : 11, 11, 2, 2, 1).set(f === 0 ? 10 : 11, 11, 3);
  b.rect(6, 16, 4, 10, 1).rect(7, 16, 2, 10, 2).rect(3, 26, 10, 2, 1);
}, 30);

export const booth = painted(26, 40, [C.black, C.crimson, C.lightGrey], 2, (b, f) => {
  b.rect(0, 0, 26, 40, 1).rect(1, 1, 24, 8, 3);
  // "PHOTO" lettering as lit squares.
  for (let x = 3; x < 23; x += 4) b.rect(x, 3, 3, 4, f === 0 ? 2 : 1);
  b.rect(2, 10, 22, 28, 2);
  for (let x = 4; x < 24; x += 4) b.line(x, 10, x - 1, 37, 1);
  b.rect(2, 10, 22, 1, 3).rect(0, 38, 26, 2, 3);
}, 20);

export const plant = painted(16, 20, [C.darkGreen, C.green, C.brown], 1, (b) => {
  b.disc(8, 5, 4, 2).disc(4, 8, 3.5, 1).disc(12, 8, 3.5, 1).disc(8, 9, 4, 2).disc(6, 4, 2, 1);
  b.set(9, 3, 1).set(11, 9, 2).set(3, 7, 2).set(8, 7, 1);
  b.rect(4, 13, 8, 2, 3).rect(5, 15, 6, 5, 3).rect(6, 16, 1, 3, 1);
});

export const bench = painted(28, 12, [C.black, C.orange, C.lightOrange], 1, (b) => {
  b.rect(1, 0, 26, 2, 2).rect(1, 2, 26, 1, 1).rect(0, 4, 28, 3, 3).rect(0, 7, 28, 1, 2);
  for (const x of [3, 23]) b.rect(x, 2, 2, 10, 1);
});

export const pillar = painted(14, 44, [C.grey, C.lightGrey, C.gold], 1, (b) => {
  b.rect(1, 0, 12, 44, 2).rect(9, 0, 4, 44, 1).rect(0, 0, 14, 3, 1);
  for (let y = 30; y < 40; y += 1) for (let x = 1; x < 13; x++) b.set(x, y, (x + y) % 8 < 4 ? 3 : 1);
});

export const vent = painted(22, 14, [C.black, C.grey, C.lightGrey], 2, (b, f) => {
  b.rect(0, 4, 22, 10, 2).box(0, 4, 22, 10, 1);
  for (let y = 7; y < 12; y += 2) b.rect(3, y, 16, 1, 1);
  b.rect(4, 0, 14, 4, 3).box(4, 0, 14, 4, 1);
  b.line(6 + f * 3, 1, 9 + f * 3, 2, 1);
}, 10);

export const anchorPost = painted(10, 28, [C.black, C.grey, C.lightGrey], 1, (b) => {
  b.rect(3, 2, 4, 24, 2).rect(3, 2, 1, 24, 3).rect(6, 2, 1, 24, 1);
  b.disc(4.5, 2, 2, 3).rect(0, 26, 10, 2, 1);
  b.line(3, 12, 0, 26, 1).line(6, 12, 9, 26, 1);
});

/** The wood-panelled station wagon, facing right. */
export const wagon = painted(68, 30, [C.black, C.orange, C.paleBlue], 2, (b, f) => {
  // Body and roof.
  b.rect(2, 11, 64, 13, 2).rect(9, 2, 37, 10, 2).rect(46, 9, 8, 3, 2);
  b.line(46, 2, 55, 11, 1).rect(9, 1, 37, 1, 1).line(8, 2, 2, 11, 1);
  // Roof rack.
  b.rect(14, 0, 26, 1, 1).set(16, 1, 1).set(38, 1, 1);
  // Windows.
  b.rect(11, 4, 10, 7, 3).rect(23, 4, 10, 7, 3).rect(35, 4, 9, 7, 3);
  b.line(45, 4, 51, 11, 3).line(45, 5, 51, 11, 3).rect(45, 8, 4, 3, 3);
  // Wood panelling grain.
  b.rect(5, 14, 56, 1, 1).rect(5, 20, 56, 1, 1);
  for (let x = 8; x < 60; x += 7) b.rect(x, 16, 4, 1, 1).rect(x + 3, 18, 3, 1, 1);
  // Bumpers and lights.
  b.rect(0, 19, 3, 3, 3).rect(64, 14, 3, 3, 3).rect(65, 20, 3, 3, 1);
  b.rect(2, 23, 64, 1, 1);
  // Wheels.
  for (const cx of [15, 52]) {
    b.disc(cx, 23, 6, 1).disc(cx, 23, 2.5, 3);
    if (f === 0) b.line(cx - 2, 23, cx + 2, 23, 1);
    else b.line(cx, 21, cx, 25, 1);
  }
}, 4);

export const wetSign = ascii(10, 14, [C.black, C.gold, C.white], [[
  '....11....',
  '...1221...',
  '...1221...',
  '..122221..',
  '..121121..',
  '..121121..',
  '.12211221.',
  '.12211221.',
  '.12222221.',
  '1222112221',
  '1222112221',
  '1222222221',
  '1111111111',
  '.11....11.',
]]);

export const pedestal = painted(16, 14, [C.black, C.grey, C.lightGrey], 1, (b) => {
  b.rect(1, 0, 14, 3, 3).box(1, 0, 14, 3, 1).rect(4, 3, 8, 8, 2).rect(4, 3, 2, 8, 3).rect(2, 11, 12, 3, 2).box(2, 11, 12, 3, 1);
});

export const demoTv = painted(16, 16, [C.black, C.grey, C.aqua], 3, (b, f) => {
  b.rect(0, 1, 16, 12, 2).box(0, 1, 16, 12, 1).rect(2, 3, 11, 8, 1);
  for (let y = 3; y < 11; y++) for (let x = 2; x < 13; x++) if ((x * 7 + y * 13 + f * 5) % 6 < 2) b.set(x, y, 3);
  b.set(14, 4, 1).set(14, 6, 1).rect(3, 13, 3, 3, 1).rect(10, 13, 3, 3, 1);
}, 4);

export const clerk = ascii(16, 16, [C.brown, C.white, C.skin], [[
  '.....333333.....',
  '....33333333....',
  '...2333333332...',
  '...2313333132...',
  '...3333333333...',
  '...2223333222...',
  '...2222222222...',
  '..112222222211..',
  '.11112222221111.',
  '.31111222211113.',
  '.3.1111221111.3.',
  '...1111111111...',
  '...1111111111...',
  '..111111111111..',
  '..111111111111..',
  '...222....222...',
]]);

export const bot = painted(16, 16, [C.black, C.lightGrey, C.red], 2, (b, f) => {
  b.disc(7.5, 6, 6, 1).disc(7.5, 6, 5, 2);
  b.rect(2, 6, 12, 7, 1).rect(3, 6, 10, 6, 2);
  b.rect(4, 4, 8, 3, 1).rect(f === 0 ? 5 : 9, 5, 2, 1, 3);
  b.rect(6, 9, 4, 2, 1).set(7, 9, f === 0 ? 3 : 2);
  b.rect(1, 13, 5, 3, 1).rect(10, 13, 5, 3, 1);
  b.set(2 + f, 14, 2).set(11 + f, 14, 2);
  b.line(7, 0, 7, 1, 1).set(7, 0, 3);
}, 12);

export const puff = painted(16, 16, [C.grey, C.lightGrey, C.white], 4, (b, f) => {
  const r = 2 + f * 1.3;
  const spots = [[0, 0], [-1, -0.6], [1, -0.5], [-0.8, 0.7], [0.9, 0.8]];
  spots.forEach(([dx, dy], i) => {
    const size = Math.max(0.8, 3.6 - f * 0.8 - (i % 2) * 0.5);
    b.disc(7.5 + dx! * r, 8 + dy! * r, size, f > 2 ? 1 : 2);
    if (f < 2) b.disc(7.5 + dx! * r - 1, 7 + dy! * r, size * 0.45, 3);
  });
});
