/**
 * Store tiles, 16x16, up to four colours each (background tiles, not sprites).
 * Every fixture has a closed look and a rummaged (opened) look.
 */
import { Bitmap } from './bitmap';
import { C } from './palette';
import type { Theme } from '../game/mall/layout';

export interface Tile {
  bmp: Bitmap;
  colors: readonly number[];
}

export interface ThemeTiles {
  floor: Tile;
  wall: Tile;
  f: Tile;
  fOpen: Tile;
  g: Tile;
  gOpen: Tile;
  counter: Tile;
  decor: Tile;
}

function tile(colors: readonly number[], draw: (b: Bitmap) => void): Tile {
  const bmp = new Bitmap(16, 16);
  draw(bmp);
  return { bmp, colors };
}

/** A flat floor with a theme pattern. Slot 1 is the base colour. */
function floor(colors: readonly number[], pattern: (b: Bitmap) => void): Tile {
  return tile(colors, (b) => {
    b.rect(0, 0, 16, 16, 1);
    pattern(b);
  });
}

function brick(colors: readonly number[]): Tile {
  return tile(colors, (b) => {
    b.rect(0, 0, 16, 16, 1);
    for (let y = 0; y < 16; y += 4) {
      b.rect(0, y, 16, 1, 2);
      for (let x = (y / 4) % 2 ? 0 : 4; x < 16; x += 8) b.rect(x, y, 1, 4, 2);
    }
    b.rect(0, 14, 16, 2, 3);
  });
}

function scatter(b: Bitmap, c: number, count: number, seed: number): void {
  for (let i = 0; i < count; i++) {
    const x = (i * 7 + seed * 3) % 14 + 1;
    const y = (i * 5 + seed * 11) % 7 + 8;
    b.rect(x, y, 2, 1 + (i % 2), c);
  }
}

// Common fixture shapes. Slots: 1 outline, 2 body, 3 accent, 4 highlight.
const box = (b: Bitmap) => b.rect(1, 3, 14, 12, 2).box(1, 3, 14, 12, 1);
const openBox = (b: Bitmap) => {
  b.rect(1, 7, 14, 8, 2).box(1, 7, 14, 8, 1).rect(3, 8, 10, 3, 1);
  b.line(1, 7, 0, 3, 1).line(14, 7, 15, 3, 1).rect(0, 3, 3, 2, 2).rect(13, 3, 3, 2, 2);
};

const shelves = (b: Bitmap) => {
  b.rect(0, 1, 16, 15, 2).box(0, 1, 16, 15, 1).rect(0, 8, 16, 1, 1);
};
const emptyShelves = (b: Bitmap) => {
  shelves(b);
  b.rect(1, 2, 14, 6, 1).rect(1, 9, 14, 6, 1);
  b.line(2, 7, 7, 4, 3).rect(9, 13, 5, 1, 3).rect(3, 14, 2, 1, 4);
};

const FASHION = [C.black, C.magenta, C.cyan, C.white];
const ELEC = [C.black, C.grey, C.skyBlue, C.white];
const TOYS = [C.black, C.red, C.gold, C.white];
const FOODC = [C.black, C.orange, C.yellow, C.white];
const SPORT = [C.black, C.blue, C.orange, C.white];
const MUSIC = [C.black, C.purple, C.red, C.white];
const GADGET = [C.black, C.lightGrey, C.teal, C.white];
const NOVEL = [C.black, C.darkPurple, C.lime, C.hotPink];
const GAMES = [C.black, C.grey, C.red, C.lime];

function rack(open: boolean): Tile {
  return tile(FASHION, (b) => {
    b.rect(0, 2, 16, 1, 4).rect(1, 2, 1, 13, 4).rect(14, 2, 1, 13, 4).rect(0, 15, 4, 1, 1).rect(12, 15, 4, 1, 1);
    if (!open) {
      for (let i = 0; i < 4; i++) {
        const x = 2 + i * 3;
        b.rect(x, 4, 3, 9, i % 2 ? 3 : 2).rect(x, 4, 1, 9, 1);
      }
    } else {
      b.rect(3, 3, 2, 4, 2).rect(9, 3, 2, 3, 3);
      scatter(b, 2, 5, 1);
      scatter(b, 3, 4, 2);
    }
  });
}

export const THEME_TILES: Record<Theme, ThemeTiles> = {
  fashion: {
    floor: floor([C.cream, C.palePink], (b) => { b.rect(0, 0, 8, 8, 2).rect(8, 8, 8, 8, 2); }),
    wall: brick([C.plum, C.black, C.hotPink]),
    f: rack(false),
    fOpen: rack(true),
    // Display bins of folded sweaters.
    g: tile(FASHION, (b) => { box(b); for (let y = 5; y < 13; y += 3) b.rect(3, y, 5, 2, 3).rect(9, y, 4, 2, 4); }),
    gOpen: tile(FASHION, (b) => { openBox(b); scatter(b, 3, 3, 3); b.rect(5, 6, 4, 3, 3); }),
    counter: tile(FASHION, (b) => { b.rect(0, 2, 16, 13, 2).box(0, 2, 16, 13, 1).rect(0, 2, 16, 3, 4).rect(2, 8, 12, 1, 3); }),
    decor: tile(FASHION, (b) => { b.disc(8, 3, 2, 4).rect(5, 6, 7, 5, 2).rect(4, 11, 9, 2, 2).rect(7, 13, 2, 2, 4).rect(4, 15, 8, 1, 1); }),
  },
  electronics: {
    floor: floor([C.darkGrey, C.grey], (b) => { for (let y = 1; y < 16; y += 4) for (let x = (y % 8 === 1 ? 1 : 3); x < 16; x += 4) b.set(x, y, 2); }),
    wall: brick([C.navy, C.black, C.skyBlue]),
    f: tile(ELEC, (b) => {
      shelves(b);
      for (const y of [2, 9]) b.rect(2, y, 6, 5, 1).rect(3, y + 1, 4, 3, 3).rect(9, y + 1, 5, 4, 1).set(10, y + 2, 4).set(12, y + 3, 3);
    }),
    fOpen: tile(ELEC, emptyShelves),
    g: tile(ELEC, (b) => { box(b); b.rect(3, 5, 10, 3, 4).rect(4, 6, 8, 1, 1).rect(4, 10, 3, 3, 3).rect(9, 10, 3, 3, 3); }),
    gOpen: tile(ELEC, (b) => { openBox(b); b.line(4, 6, 8, 3, 3).line(8, 3, 11, 6, 3).rect(2, 14, 3, 1, 4); }),
    counter: tile(ELEC, (b) => { b.rect(0, 3, 16, 12, 2).box(0, 3, 16, 12, 1).rect(0, 3, 16, 2, 4).rect(2, 7, 4, 3, 3).rect(8, 7, 6, 1, 1).rect(8, 10, 6, 1, 1); }),
    decor: tile(ELEC, (b) => { b.rect(2, 1, 12, 14, 1).rect(3, 2, 10, 12, 2).disc(8, 5, 2.5, 1).set(8, 5, 4).disc(8, 11, 3, 1).set(8, 11, 4); }),
  },
  toys: {
    floor: floor([C.cream, C.yellow], (b) => { b.rect(0, 7, 16, 1, 2).rect(0, 15, 16, 1, 2).rect(4, 0, 1, 7, 2).rect(11, 8, 1, 7, 2); }),
    wall: brick([C.wine, C.black, C.gold]),
    f: tile(TOYS, (b) => { box(b); b.rect(1, 6, 14, 2, 3).rect(7, 6, 2, 4, 4).disc(8, 11, 2, 3); b.disc(5, 3, 2, 3).rect(9, 1, 4, 4, 4).box(9, 1, 4, 4, 1); }),
    fOpen: tile(TOYS, (b) => { openBox(b); b.disc(12, 14, 1.5, 3).rect(2, 13, 3, 3, 4); }),
    g: tile(TOYS, (b) => { b.rect(2, 2, 12, 13, 3).box(2, 2, 12, 13, 1).rect(4, 4, 8, 3, 2).rect(4, 9, 3, 3, 4).rect(9, 9, 3, 3, 2); }),
    gOpen: tile(TOYS, (b) => { b.rect(2, 9, 12, 6, 3).box(2, 9, 12, 6, 1).rect(4, 10, 8, 2, 1); scatter(b, 2, 3, 4); b.rect(10, 3, 3, 5, 3); }),
    counter: tile(TOYS, (b) => { b.rect(0, 3, 16, 12, 2).box(0, 3, 16, 12, 1).rect(0, 3, 16, 3, 3); }),
    // A large teddy bear.
    decor: tile(TOYS, (b) => { b.disc(3, 3, 2, 3).disc(12, 3, 2, 3).disc(7.5, 5, 4, 3).set(6, 4, 1).set(9, 4, 1).rect(7, 6, 2, 1, 1).disc(7.5, 11, 4, 3).disc(7.5, 11, 2, 4).disc(2.5, 13, 2, 3).disc(12.5, 13, 2, 3); }),
  },
  food: {
    floor: floor([C.white, C.palePink], (b) => { b.rect(0, 0, 8, 8, 2).rect(8, 8, 8, 8, 2); }),
    wall: brick([C.orange, C.black, C.yellow]),
    f: tile(FOODC, (b) => { b.rect(1, 6, 14, 9, 2).box(1, 6, 14, 9, 1).rect(1, 8, 14, 2, 3); for (let x = 3; x < 13; x += 4) b.rect(x, 1, 3, 6, 2).rect(x + 1, 0, 1, 2, 1).set(x + 1, 3, 3); }),
    fOpen: tile(FOODC, (b) => { b.rect(1, 6, 14, 9, 2).box(1, 6, 14, 9, 1).rect(3, 7, 10, 4, 1).rect(4, 2, 1, 6, 4).rect(11, 3, 1, 5, 4); scatter(b, 3, 2, 5); }),
    g: tile(FOODC, (b) => { b.disc(8, 7, 6.5, 2).ring(8, 7, 6.5, 1).rect(7, 12, 2, 3, 1).rect(4, 15, 8, 1, 1).rect(5, 4, 3, 4, 3).rect(9, 6, 3, 3, 4); }),
    gOpen: tile(FOODC, (b) => { b.disc(8, 7, 6.5, 2).ring(8, 7, 6.5, 1).rect(7, 12, 2, 3, 1).rect(4, 15, 8, 1, 1).rect(5, 7, 5, 2, 4).set(11, 5, 3).set(6, 4, 3); }),
    counter: tile(FOODC, (b) => { b.rect(0, 2, 16, 13, 4).box(0, 2, 16, 13, 1); for (let x = 1; x < 15; x += 4) b.rect(x, 6, 2, 8, 2); b.rect(0, 2, 16, 3, 3); }),
    decor: tile(FOODC, (b) => { b.rect(3, 6, 10, 9, 3).box(3, 6, 10, 9, 1).rect(7, 2, 2, 5, 1).rect(5, 1, 6, 2, 1).disc(6, 10, 1.5, 4).disc(10, 12, 1.5, 4); }),
  },
  sports: {
    floor: floor([C.lightOrange, C.orange], (b) => { b.rect(0, 0, 1, 16, 2).rect(8, 0, 1, 16, 2).rect(0, 5, 8, 1, 2).rect(8, 12, 8, 1, 2); }),
    wall: brick([C.forest, C.black, C.white]),
    f: tile(SPORT, (b) => { for (const y of [2, 9]) b.rect(1, y, 14, 6, 2).box(1, y, 14, 6, 1).rect(4, y + 2, 8, 2, 4).rect(2, y + 1, 3, 1, 3); }),
    fOpen: tile(SPORT, (b) => { b.rect(1, 9, 14, 6, 2).box(1, 9, 14, 6, 1).rect(3, 10, 10, 2, 1); b.rect(1, 3, 6, 3, 4).rect(1, 5, 7, 1, 3).rect(9, 2, 6, 3, 4).rect(9, 4, 7, 1, 3); }),
    g: tile(SPORT, (b) => { b.rect(2, 1, 12, 14, 2).box(2, 1, 12, 14, 1).rect(8, 1, 1, 14, 1); for (let y = 3; y < 7; y += 2) b.rect(4, y, 3, 1, 1).rect(10, y, 3, 1, 1); b.set(6, 9, 4).set(10, 9, 4); }),
    gOpen: tile(SPORT, (b) => { b.rect(2, 1, 12, 14, 1).box(2, 1, 12, 14, 1).rect(0, 1, 3, 14, 2).rect(13, 1, 3, 14, 2).disc(8, 12, 2.5, 3).rect(5, 3, 6, 1, 4); }),
    counter: tile(SPORT, (b) => { b.rect(0, 4, 16, 5, 3).box(0, 4, 16, 5, 1).rect(2, 9, 2, 6, 1).rect(12, 9, 2, 6, 1); }),
    decor: tile(SPORT, (b) => { b.disc(8, 8, 6.5, 3).ring(8, 8, 6.5, 1).line(2, 8, 14, 8, 1).line(8, 2, 8, 14, 1).line(4, 3, 4, 13, 1).line(12, 3, 12, 13, 1); }),
  },
  music: {
    floor: floor([C.darkPurple, C.purple], (b) => { b.set(3, 3, 2).set(4, 4, 2).set(11, 11, 2).set(12, 10, 2); }),
    wall: brick([C.darkRed, C.black, C.white]),
    f: tile(MUSIC, (b) => { box(b); for (let x = 3; x < 13; x += 2) b.rect(x, 1, 1, 7, x % 4 === 1 ? 3 : 4); b.rect(1, 8, 14, 1, 1).rect(4, 10, 8, 3, 4).rect(5, 11, 6, 1, 1); }),
    fOpen: tile(MUSIC, (b) => { openBox(b); b.disc(4, 13, 2.5, 1).set(4, 13, 3).disc(11, 5, 3, 1).set(11, 5, 3); }),
    g: tile(MUSIC, (b) => { shelves(b); for (const y of [2, 9]) for (let x = 1; x < 14; x += 3) b.rect(x + 1, y + 1, 2, 5, (x + y) % 2 ? 3 : 4); }),
    gOpen: tile(MUSIC, emptyShelves),
    counter: tile(MUSIC, (b) => { b.rect(0, 3, 16, 12, 2).box(0, 3, 16, 12, 1).rect(0, 3, 16, 2, 4); for (let x = 2; x < 15; x += 3) b.rect(x, 8 + (x % 2), 2, 5 - (x % 2), 3); }),
    // Speaker stack.
    decor: tile(MUSIC, (b) => { b.rect(2, 0, 12, 16, 1).rect(3, 1, 10, 14, 2).disc(8, 4, 2.5, 1).set(8, 4, 4).disc(8, 11, 3.5, 1).disc(8, 11, 1, 3); }),
  },
  gadgets: {
    floor: floor([C.white, C.lightGrey], (b) => { b.rect(0, 15, 16, 1, 2).rect(15, 0, 1, 16, 2); }),
    wall: brick([C.teal, C.darkTeal, C.white]),
    // A massage chair.
    f: tile(GADGET, (b) => { b.rect(3, 1, 10, 9, 3).box(3, 1, 10, 9, 1).rect(5, 2, 6, 3, 2).rect(1, 8, 3, 7, 1).rect(12, 8, 3, 7, 1).rect(4, 9, 8, 5, 3).box(4, 9, 8, 5, 1).rect(5, 14, 6, 2, 1); }),
    fOpen: tile(GADGET, (b) => { b.rect(3, 1, 10, 9, 3).box(3, 1, 10, 9, 1).rect(1, 8, 3, 7, 1).rect(12, 8, 3, 7, 1).rect(4, 9, 8, 5, 1); b.line(6, 10, 9, 13, 2).line(9, 10, 6, 13, 2).rect(5, 4, 6, 1, 4).rect(2, 2, 2, 2, 2); }),
    // A pedestal with a gadget under glass.
    g: tile(GADGET, (b) => { b.disc(8, 5, 4.5, 2).ring(8, 5, 4.5, 1).rect(6, 4, 4, 4, 3).set(7, 5, 4).rect(3, 10, 10, 2, 1).rect(5, 12, 6, 4, 2).box(5, 12, 6, 4, 1); }),
    gOpen: tile(GADGET, (b) => { b.rect(3, 10, 10, 2, 1).rect(5, 12, 6, 4, 2).box(5, 12, 6, 4, 1).line(1, 9, 4, 3, 2).line(4, 3, 7, 9, 2).rect(9, 8, 4, 2, 3); }),
    counter: tile(GADGET, (b) => { b.rect(0, 3, 16, 12, 2).box(0, 3, 16, 12, 1).rect(0, 3, 16, 2, 4).rect(3, 8, 10, 3, 3); }),
    decor: tile(GADGET, (b) => { b.rect(6, 2, 4, 12, 1).rect(7, 3, 2, 10, 4).disc(8, 3, 3, 3).rect(3, 14, 10, 2, 1); }),
  },
  novelty: {
    // Black light: a deep violet floor so black suits still read against it.
    floor: floor([C.darkPurple, C.purple, C.lime, C.hotPink], (b) => { b.set(2, 3, 3).set(11, 9, 4).set(6, 13, 2).set(13, 2, 2); }),
    wall: brick([C.black, C.darkPurple, C.lime]),
    f: tile(NOVEL, (b) => { b.rect(0, 1, 16, 15, 2).box(0, 1, 16, 15, 3).rect(0, 8, 16, 1, 3); b.rect(2, 3, 3, 5, 4).rect(7, 4, 3, 4, 3).disc(12, 5, 2, 4); b.disc(4, 12, 2, 3).rect(9, 10, 4, 5, 4); }),
    fOpen: tile(NOVEL, (b) => { b.rect(0, 1, 16, 15, 1).box(0, 1, 16, 15, 3).rect(0, 8, 16, 1, 3).line(2, 6, 7, 3, 4).rect(9, 14, 4, 1, 4).set(5, 12, 3).set(12, 5, 3); }),
    g: tile(NOVEL, (b) => { b.rect(2, 6, 12, 9, 2).box(2, 6, 12, 9, 4).disc(5, 5, 2.5, 3).disc(10, 4, 2.5, 4).rect(4, 9, 8, 2, 3); }),
    gOpen: tile(NOVEL, (b) => { b.rect(2, 9, 12, 6, 2).box(2, 9, 12, 6, 4).rect(4, 10, 8, 2, 1).disc(2, 3, 1.5, 3).disc(13, 5, 1.5, 4).set(7, 4, 3); }),
    counter: tile(NOVEL, (b) => { b.rect(0, 3, 16, 12, 2).box(0, 3, 16, 12, 4).rect(2, 6, 12, 2, 3); }),
    // A lava lamp.
    decor: tile(NOVEL, (b) => { b.rect(6, 0, 4, 2, 2).rect(5, 2, 6, 10, 4).disc(7, 9, 1.5, 3).disc(9, 4, 1.5, 3).rect(4, 12, 8, 4, 2).box(4, 12, 8, 4, 3); }),
  },
  games: {
    floor: floor([C.darkBlue, C.darkTeal], (b) => { b.rect(0, 0, 16, 1, 2).rect(0, 0, 1, 16, 2).set(8, 8, 2); }),
    wall: brick([C.darkGrey, C.black, C.red]),
    f: tile(GAMES, (b) => { shelves(b); for (const y of [2, 9]) for (let x = 2; x < 14; x += 4) b.rect(x, y + 1, 3, 5, x % 8 === 2 ? 3 : 4).set(x + 1, y + 2, 1); }),
    fOpen: tile(GAMES, emptyShelves),
    g: tile(GAMES, (b) => { box(b); b.rect(3, 5, 10, 5, 1).rect(4, 6, 8, 3, 4).set(4, 12, 3).set(6, 12, 3).rect(9, 12, 4, 1, 1); }),
    gOpen: tile(GAMES, (b) => { openBox(b); b.rect(3, 3, 4, 3, 3).rect(9, 4, 4, 2, 4).rect(5, 14, 6, 1, 1); }),
    counter: tile(GAMES, (b) => { b.rect(0, 3, 16, 12, 2).box(0, 3, 16, 12, 1).rect(0, 3, 16, 2, 3).rect(3, 8, 3, 3, 4).rect(9, 9, 5, 1, 1); }),
    // An arcade cabinet.
    decor: tile(GAMES, (b) => { b.rect(3, 0, 10, 16, 2).box(3, 0, 10, 16, 1).rect(4, 1, 8, 2, 3).rect(5, 4, 6, 5, 1).rect(6, 5, 2, 2, 4).rect(4, 10, 8, 2, 1).set(6, 10, 3).set(9, 10, 4); }),
  },
};

export const FITTING_CLOSED: Tile = tile([C.black, C.crimson, C.lightGrey, C.white], (b) => {
  b.rect(0, 0, 16, 2, 3).rect(1, 2, 14, 14, 2);
  for (let x = 3; x < 15; x += 3) b.rect(x, 2, 1, 14, 1);
  for (let x = 2; x < 15; x += 3) b.set(x, 2, 4);
});
export const FITTING_OPEN: Tile = tile([C.black, C.crimson, C.lightGrey, C.white], (b) => {
  b.rect(0, 0, 16, 2, 3).rect(1, 2, 14, 14, 1).rect(1, 2, 4, 14, 2).rect(2, 2, 1, 14, 1);
  b.rect(8, 8, 5, 6, 3).rect(9, 6, 1, 3, 4).rect(7, 14, 7, 1, 2);
});
export const TOY_SHELF: Tile = tile([C.black, C.orange, C.gold, C.red], (b) => {
  b.rect(0, 1, 16, 15, 2).box(0, 1, 16, 15, 1).rect(0, 8, 16, 1, 1);
  for (const y of [2, 9]) {
    for (let x = 1; x < 14; x += 5) {
      b.disc(x + 2, y + 3, 1.8, 3).set(x + 1, y + 1, 3).set(x + 3, y + 1, 3).set(x + 1, y + 3, 1).set(x + 3, y + 3, 1);
      b.rect(x + 1, y + 5, 3, 1, 4);
    }
  }
});
export const TOY_SHELF_OPEN: Tile = tile([C.black, C.orange, C.gold, C.red], (b) => {
  b.rect(0, 1, 16, 15, 2).box(0, 1, 16, 15, 1).rect(1, 2, 14, 6, 1).rect(1, 9, 14, 6, 1).rect(3, 13, 3, 2, 4).rect(10, 6, 2, 2, 3);
});
/** The listening booth floor pad with headphones. */
export const BOOTH_PAD: Tile = tile([C.black, C.purple, C.gold, C.white], (b) => {
  b.rect(0, 0, 16, 16, 2).box(1, 1, 14, 14, 3);
  b.ring(8, 8, 4.5, 4).rect(3, 8, 2, 4, 3).rect(11, 8, 2, 4, 3).rect(5, 9, 6, 4, 2);
});
export const DOORMAT: Tile = tile([C.black, C.brown, C.lightOrange], (b) => {
  b.rect(0, 0, 16, 16, 1).rect(1, 2, 14, 14, 2);
  for (let y = 4; y < 16; y += 3) b.rect(2, y, 12, 1, 3);
});
