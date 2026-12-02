/**
 * Background tiles: 16x16, values 0..3 through a 4-entry NES palette (like an NES BG palette).
 * Every tile is drawn so it repeats seamlessly across large 3D faces (nearest-filtered).
 *
 * Contract (see required.ts): `${theme}_${kind}` for every THEMES x THEME_TILE_KINDS, plus MALL_TILES.
 * Kinds: floor, wall, fixture_side(_open), fixture_top(_open), counter_side, counter_top.
 * "open" fixtures are the rummaged look after a search: gaps, doors ajar, items scattered.
 */
import { C } from '../core/palette';
import { Pix, parseRows, tile, type Tile } from './pixel';

type Pal = readonly [number, number, number, number];
const N = 16;

/** Deterministic per-pixel hash (0..255) for seamless speckle. */
function hash(x: number, y: number, seed = 0): number {
  let h = Math.imul((x & 15) + 1, 374761393) ^ Math.imul((y & 15) + 1, 668265263) ^ Math.imul(seed + 7, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return h & 255;
}

const wrap = (v: number) => ((v % N) + N) % N;

/** Set with wrap-around, so shapes crossing an edge continue on the other side (seamless). */
function wset(p: Pix, x: number, y: number, c: number): void {
  p.set(wrap(x), wrap(y), c);
}

/** Stamp ASCII rows with wrap-around ('.' = skip). */
function wstamp(p: Pix, x: number, y: number, rows: readonly string[]): void {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (r[i] !== '.') wset(p, x + i, y + j, +r[i]);
  });
}

/** Stamp ASCII rows, clipped ('.' = skip). */
function stamp(p: Pix, x: number, y: number, rows: readonly string[]): void {
  p.rows(x, y, rows);
}

/** Speckle value v over pixels currently equal to `on` (or any pixel) where hash < density. */
function speck(p: Pix, v: number, density: number, seed: number, on?: number): void {
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) if (hash(x, y, seed) < density && (on === undefined || p.get(x, y) === on)) p.set(x, y, v);
}

function mk(pal: Pal, draw: (p: Pix) => void, fill = 0): Tile {
  const p = new Pix(N, N, fill);
  draw(p);
  return tile(pal, p);
}

function art(pal: Pal, rows: readonly string[]): Tile {
  return tile(pal, parseRows(N, N, rows));
}

/** Dotted outline of an emptied slot (where an item used to stand). */
function ghost(p: Pix, x: number, y: number, w: number, h: number, c: number): void {
  for (let i = 0; i < w; i += 2) {
    p.set(x + i, y, c);
    p.set(x + i, y + h - 1, c);
  }
  for (let j = 0; j < h; j += 2) {
    p.set(x, y + j, c);
    p.set(x + w - 1, y + j, c);
  }
}

/**
 * Shelf unit face: dark back (0), post at x=0 and planks at rows 7 and 15 (1, bolt 2).
 * Items stand on the planks: rows 1..6 and 9..14.
 */
function shelfBase(p: Pix): void {
  p.data.fill(0);
  p.vline(0, 0, 15, 1);
  p.hline(0, 15, 7, 1).hline(0, 15, 15, 1);
  p.hline(1, 15, 6, 0);
  p.set(0, 7, 2).set(0, 15, 2);
}

/** Generic wall: base pattern above a trim line and a baseboard (rows 12..15). */
function baseboard(p: Pix, trim: number, board: number, edge = board): void {
  p.hline(0, 15, 12, trim);
  p.rect(0, 13, 16, 3, board);
  p.hline(0, 15, 13, edge);
}

/* ================================================================================================
 * FASHION (F12): pink/white checker, plum damask wallpaper, cherry dresser, rose counter
 * ============================================================================================== */
function fashion(): Record<string, Tile> {
  const floor = mk([C.white, 0x35, 0x25, C.palePink], (p) => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const rose = ((x >> 3) + (y >> 3)) & 1;
        const edge = (x & 7) === 7 || (y & 7) === 7;
        p.set(x, y, rose ? (edge ? 2 : 1) : edge ? 3 : 0);
      }
    // little sheen on the white squares
    p.set(2, 1, 3).set(1, 2, 3).set(10, 9, 3).set(9, 10, 3);
  });
  const wall = mk([C.black, 0x04, C.magenta, C.pink], (p) => {
    p.rect(0, 0, 16, 12, 1);
    p.vline(0, 0, 11, 2).vline(8, 0, 11, 2);
    // small damask diamonds, staggered
    wstamp(p, 3, 2, ['.3.', '323', '.3.']);
    wstamp(p, 11, 7, ['.3.', '323', '.3.']);
    baseboard(p, 3, 0, 2);
  });
  // dresser: cherry wood, hot-pink knobs
  const dpal: Pal = [C.black, C.brown, C.orange, 0x25];
  const drawer = [
    '0000000000000000',
    '0222222222222222',
    '0211111111111111',
    '0211111331111111',
    '0211111001111111',
    '0211111111111111',
    '0211111111111111',
    '0111111111111111',
  ];
  const fixture_side = art(dpal, [...drawer, ...drawer]);
  const fixture_side_open = art(dpal, [
    '0003300000003300',
    '0033330000033330',
    '2222222222222222',
    '1211111111331111',
    '1211111331331111',
    '1211111001331111',
    '1111111111331111',
    '0000000000030000',
    '0000000000000000',
    '0000000000000000',
    '0222222222222222',
    '0211111331111111',
    '0211111001111111',
    '0211111111111111',
    '0211111111111111',
    '0111111111111111',
  ]);
  const fixture_top = art(dpal, [
    '1111111111111111',
    '1122211111111222',
    '1111111111111111',
    '1111000000001111',
    '1110333333330111',
    '1110330000330111',
    '1110333333330111',
    '1110000000000111',
    '1110333333330111',
    '1110333333330111',
    '1110000000000111',
    '1111111111111111',
    '1222111111122211',
    '1111111111111111',
    '1111111111111111',
    '0000000000000000',
  ]);
  const fixture_top_open = art(dpal, [
    '1111111111111111',
    '1122211113311222',
    '1111111133331111',
    '1111100333033111',
    '1110333330003111',
    '1103333301111111',
    '1110330011113311',
    '1111001111133331',
    '1111111111113301',
    '0000000000000000',
    '0333300003330000',
    '0333333033333300',
    '0033333333033330',
    '0000333300003300',
    '2222222222222222',
    '0000000000000000',
  ]);
  const counter_side = mk([C.black, C.crimson, 0x25, C.white], (p) => {
    p.rect(0, 0, 16, 16, 1);
    for (let x = 0; x < N; x += 4) p.vline(x + 1, 3, 12, 2);
    p.hline(0, 15, 0, 3).hline(0, 15, 1, 2).hline(0, 15, 2, 0);
    p.rect(0, 14, 16, 2, 0);
    p.hline(0, 15, 13, 2);
  });
  const counter_top = mk([C.grey, C.white, C.palePink, 0x25], (p) => {
    p.data.fill(1);
    // soft marble veins (wrap-around diagonal)
    for (let i = 0; i < N; i += 1) if (i & 1 || i % 5 === 0) wset(p, i, Math.round(4 + Math.sin((i / N) * Math.PI * 2) * 2), 2);
    for (let i = 0; i < N; i += 2) wset(p, i, Math.round(10 - Math.cos((i / N) * Math.PI * 2) * 1.5), 2);
    p.hline(0, 15, 0, 2);
    p.hline(0, 15, 15, 3);
  });
  return { floor, wall, fixture_side, fixture_side_open, fixture_top, fixture_top_open, counter_side, counter_top };
}

/* ================================================================================================
 * ELECTRONICS (Radio Shock): grey vinyl floor, teal pegboard, steel shelves of boxed electronics
 * ============================================================================================== */
function electronics(): Record<string, Tile> {
  const floor = mk([C.darkGrey, C.grey, C.offWhite, C.teal], (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0).vline(15, 0, 15, 0);
    p.hline(0, 14, 0, 2).vline(0, 0, 14, 2);
    speck(p, 0, 10, 1, 1);
    speck(p, 3, 8, 2, 1);
  });
  const wall = mk([C.black, C.slate, C.teal, C.grey], (p) => {
    p.rect(0, 0, 16, 12, 2);
    for (let y = 1; y < 12; y += 4) for (let x = 1; x < N; x += 4) p.set(x, y, 0).set(x + 1, y + 1, 1);
    baseboard(p, 3, 0, 1);
  });
  const pal: Pal = [C.black, C.darkGrey, C.grey, C.red];
  const boxA = ['2222221', '2333331', '2303031', '2333331', '2222221', '2222221'];
  const boxB = ['2222221', '2000021', '2010021', '2000021', '2223221', '2222221'];
  const fixture_side = mk(pal, (p) => {
    shelfBase(p);
    stamp(p, 1, 0, boxA);
    stamp(p, 8, 0, boxB);
    stamp(p, 1, 8, boxB);
    stamp(p, 8, 8, boxA);
  });
  const fixture_side_open = mk(pal, (p) => {
    shelfBase(p);
    ghost(p, 1, 0, 7, 6, 1);
    // box knocked over, lying on its side
    stamp(p, 7, 2, ['..22222221', '.2333333321', '2222222221', '2222222221'].map((r) => r.slice(0, 9)));
    // bottom: one box gone, the other opened with flaps up and spilled cable
    stamp(p, 1, 8, ['2.....2', '.2...2.', '2000002', '2033302', '2222221', '2222221']);
    ghost(p, 8, 8, 7, 6, 1);
    p.line(10, 12, 13, 13, 3).set(14, 12, 3);
  });
  const fixture_top = mk(pal, (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0);
    stamp(p, 1, 1, ['22222221', '22222221', '33333331', '22222221', '22222221', '11111111']);
    stamp(p, 9, 6, ['2222221', '2222221', '2233221', '2222221', '2222221', '2222221', '1111111']);
    p.set(3, 12, 2).set(4, 12, 2);
  });
  const fixture_top_open = mk(pal, (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0);
    // open box: flaps folded out, dark interior, packing peanuts
    stamp(p, 0, 0, ['.2.......2', '..2000000.', '.20000000', '.20330000', '.20000300', '.20000000', '..2222222']);
    stamp(p, 9, 9, ['2222', '2332', '2222']);
    p.set(12, 3, 2).set(14, 5, 2).set(7, 11, 2).set(3, 13, 2).set(11, 1, 2);
    p.line(4, 9, 7, 13, 3);
  });
  const counter_side = mk([C.black, C.darkGrey, C.grey, C.red], (p) => {
    p.data.fill(2);
    p.hline(0, 15, 0, 1).hline(0, 15, 1, 0);
    p.rect(0, 5, 16, 2, 3);
    p.vline(15, 2, 13, 1);
    p.rect(0, 14, 16, 2, 0);
    p.hline(0, 15, 13, 1);
  });
  const counter_top = mk([C.black, C.darkGrey, C.grey, C.offWhite], (p) => {
    p.data.fill(2);
    p.hline(0, 15, 0, 3);
    p.hline(0, 15, 15, 1);
    speck(p, 3, 8, 5, 2);
    speck(p, 1, 6, 6, 2);
  });
  return { floor, wall, fixture_side, fixture_side_open, fixture_top, fixture_top_open, counter_side, counter_top };
}

/* ================================================================================================
 * TOYS (KGB Toys): primary-colour tile floor, sky wallpaper, blue toy shelves, red/yellow counter
 * ============================================================================================== */
function toys(): Record<string, Tile> {
  const floor = mk([C.white, C.red, C.blue, C.yellow], (p) => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const q = (y >> 3) * 2 + (x >> 3);
        p.set(x, y, [1, 0, 0, 2][q]);
      }
    // yellow inlay diamonds on the white squares, thin yellow grout around the coloured ones
    wstamp(p, 10, 2, ['.3.', '333', '.3.']);
    wstamp(p, 2, 10, ['.3.', '333', '.3.']);
  });
  const wall = mk([C.darkBlue, C.lightBlue, C.paleBlue, C.yellow], (p) => {
    p.rect(0, 0, 16, 12, 1);
    wstamp(p, 1, 2, ['.22.', '2222']);
    wstamp(p, 10, 7, ['.22..', '22222']);
    wstamp(p, 11, 1, ['.3.', '333', '.3.']);
    wstamp(p, 4, 8, ['3']);
    baseboard(p, 3, 0, 0);
  });
  const pal: Pal = [C.black, C.blue, C.red, C.yellow];
  const block = ['222222', '223322', '232232', '233332', '232232', '222222'];
  const duck = ['.33...', '3303..', '3332..', '.333.3', '333333', '.3333.'];
  const ball = ['.2222.', '222222', '333333', '222222', '222222', '.2222.'];
  const bear = ['3.33.3', '.3333.', '.3003.', '.3333.', '333333', '.3333.'];
  const fixture_side = mk(pal, (p) => {
    shelfBase(p);
    stamp(p, 1, 1, block);
    stamp(p, 8, 1, duck);
    stamp(p, 1, 9, ball);
    stamp(p, 8, 9, bear);
    p.set(15, 3, 2).set(15, 11, 3);
  });
  const fixture_side_open = mk(pal, (p) => {
    shelfBase(p);
    ghost(p, 1, 1, 6, 6, 1);
    // duck tipped over
    stamp(p, 8, 3, ['.3333.', '333333', '33333.', '.3.03.']);
    // ball rolled off, block knocked to the floor (bottom shelf) and bear face-down
    ghost(p, 1, 9, 6, 6, 1);
    stamp(p, 7, 11, ['333333', '333333', '333333', '.3333.']);
    stamp(p, 2, 12, ['2222', '2332', '2222']);
    p.set(14, 8, 2).set(14, 9, 2);
  });
  const fixture_top = mk(pal, (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0);
    stamp(p, 1, 1, ['222222', '233332', '232232', '233332', '222222']);
    stamp(p, 9, 7, ['.2222.', '222222', '333333', '222222', '.2222.']);
    stamp(p, 2, 9, ['33', '33']);
    stamp(p, 10, 1, ['3333', '3003', '3333']);
  });
  const fixture_top_open = mk(pal, (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0);
    // toy box lid off: dark inside, a few blocks jumbled
    stamp(p, 0, 0, ['00000000', '02200330', '02200330', '00330000', '00330220', '00000220', '00000000']);
    stamp(p, 9, 2, ['.22.', '2332', '.22.']);
    stamp(p, 4, 10, ['22', '22']);
    stamp(p, 11, 9, ['33', '.33', '..3']);
    p.set(14, 13, 2).set(2, 12, 3).set(7, 13, 3);
  });
  const counter_side = mk([C.black, C.red, C.yellow, C.white], (p) => {
    p.data.fill(1);
    p.hline(0, 15, 0, 2).hline(0, 15, 1, 0);
    wstamp(p, 2, 4, ['.2.', '222', '.2.']);
    wstamp(p, 10, 8, ['.3.', '333', '.3.']);
    p.rect(0, 14, 16, 2, 0);
    p.hline(0, 15, 13, 2);
  });
  const counter_top = mk([C.black, C.yellow, C.paleYellow, C.red], (p) => {
    p.data.fill(1);
    p.hline(0, 15, 0, 2);
    p.hline(0, 15, 15, 3);
    speck(p, 2, 10, 8, 1);
  });
  return { floor, wall, fixture_side, fixture_side_open, fixture_top, fixture_top_open, counter_side, counter_top };
}

/* ================================================================================================
 * FOOD (Hot Spy on a Stick): red/white checker, yellow tile wall, steel fridge/fryer, striped counter
 * ============================================================================================== */
function food(): Record<string, Tile> {
  const floor = mk([C.red, C.white, C.darkRed, C.grey], (p) => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const red = ((x >> 3) + (y >> 3)) & 1;
        const edge = (x & 7) === 7 || (y & 7) === 7;
        p.set(x, y, red ? (edge ? 2 : 0) : edge ? 3 : 1);
      }
  });
  const wall = mk([C.black, C.yellow, C.paleYellow, C.red], (p) => {
    p.rect(0, 0, 16, 10, 2);
    for (let y = 0; y < 10; y += 4) {
      p.hline(0, 15, y + 3, 1);
      const off = (y >> 2) & 1 ? 4 : 0;
      for (let x = off; x < N; x += 8) p.vline(x, y, y + 2, 1);
    }
    p.rect(0, 10, 16, 2, 3);
    p.hline(0, 15, 12, 2);
    p.rect(0, 13, 16, 3, 0);
  });
  const steel: Pal = [C.black, C.darkGrey, C.grey, C.white];
  const fixture_side = mk(steel, (p) => {
    p.data.fill(2);
    p.vline(0, 0, 15, 0).vline(1, 0, 15, 3);
    p.hline(0, 15, 0, 1);
    speck(p, 3, 18, 11, 2);
    for (let x = 2; x < N; x++) if (hash(x, 0, 12) < 60) p.vline(x, 2, 12, 3);
    p.rect(12, 3, 2, 9, 1);
    p.vline(12, 3, 11, 3);
    p.hline(2, 10, 13, 1);
    p.hline(2, 10, 14, 0);
    for (let x = 2; x < 11; x += 2) p.set(x, 14, 1);
  });
  const fixture_side_open = mk([C.black, C.darkGrey, C.grey, C.red], (p) => {
    p.data.fill(0);
    p.vline(0, 0, 15, 1);
    p.hline(0, 15, 0, 1);
    // wire shelves inside with ketchup bottles and hot dogs
    p.hline(1, 11, 7, 1).hline(1, 11, 13, 1);
    stamp(p, 2, 2, ['.3...3..', '333.333.', '333.333.', '333.333.', '333.333.']);
    stamp(p, 2, 10, ['33333.33', '.3333..3', '........'].map((r) => r));
    p.set(9, 11, 3).set(10, 12, 3);
    // door swung open toward the viewer: seen edge-on at the right
    p.rect(12, 0, 4, 16, 2);
    p.vline(12, 0, 15, 3).vline(15, 0, 15, 1);
    p.rect(13, 5, 1, 6, 1);
  });
  const fixture_top = mk(steel, (p) => {
    p.data.fill(2);
    for (let y = 1; y < N; y += 3) p.hline(0, 15, y, 3);
    p.frame(2, 3, 12, 10, 1);
    p.rect(3, 4, 10, 8, 2);
    p.hline(5, 10, 7, 0).hline(5, 10, 8, 3);
    p.hline(0, 15, 15, 1);
  });
  const fixture_top_open = mk([C.black, C.darkGrey, C.grey, C.yellow], (p) => {
    p.data.fill(2);
    p.hline(0, 15, 15, 1);
    // lid off: fry basket in hot oil, fries spilled on the steel
    p.rect(2, 2, 12, 10, 0);
    p.frame(2, 2, 12, 10, 1);
    for (let y = 4; y < 11; y += 2) for (let x = 4; x < 12; x += 2) p.set(x, y, 1);
    stamp(p, 5, 4, ['3.3.3', '.3.3.', '3.3.3']);
    p.hline(5, 9, 13, 3).set(11, 13, 3).set(12, 14, 3).set(1, 13, 3);
    p.vline(14, 4, 8, 1);
  });
  const counter_side = mk([C.black, C.red, C.yellow, C.white], (p) => {
    p.data.fill(2);
    for (let x = 0; x < N; x += 8) p.rect(x, 0, 4, 16, 1);
    p.hline(0, 15, 0, 3).hline(0, 15, 1, 3).hline(0, 15, 2, 0);
    p.rect(0, 14, 16, 2, 0);
  });
  const counter_top = mk(steel, (p) => {
    p.data.fill(2);
    p.hline(0, 15, 0, 3);
    for (let y = 3; y < N; y += 4) for (let x = 1; x < N; x += 4) p.set(x, y, 1).set(x + 1, y, 3);
    p.hline(0, 15, 15, 1);
  });
  return { floor, wall, fixture_side, fixture_side_open, fixture_top, fixture_top_open, counter_side, counter_top };
}

/* ================================================================================================
 * SPORTS (Foot Lock): maple court floor with a painted line, referee-stripe wall, shoe-box shelves
 * ============================================================================================== */
function sports(): Record<string, Tile> {
  const floor = mk([C.orange, C.lightOrange, C.cream, C.white], (p) => {
    p.data.fill(1);
    for (let x = 3; x < N; x += 4) p.vline(x, 0, 15, 0);
    // staggered butt joints per board
    [2, 10, 6, 13].forEach((y, i) => p.hline(i * 4, i * 4 + 2, y, 0));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x & 3) !== 3 && p.get(x, y) === 1 && hash(x, y, 21) < 26) p.set(x, y, 2);
    p.hline(0, 15, 12, 3);
  });
  const wall = mk([C.black, C.darkGrey, C.grey, C.white], (p) => {
    for (let x = 0; x < N; x++) p.vline(x, 0, 11, (x >> 2) & 1 ? 0 : 3);
    baseboard(p, 2, 1, 2);
  });
  const pal: Pal = [C.black, C.darkGrey, C.orange, C.white];
  const box = ['3333333', '2222222', '2223221'];
  const fixture_side = mk(pal, (p) => {
    shelfBase(p);
    for (const y of [0, 3, 8, 11]) {
      stamp(p, 1, y, box);
      stamp(p, 8, y, box);
    }
    p.hline(1, 15, 6, 0);
    p.hline(1, 15, 14, 0);
    for (const y of [0, 8]) p.hline(1, 14, y, 0);
    stamp(p, 1, 1, ['3333333', '2222222', '2223221']);
    stamp(p, 8, 1, ['3333333', '2222222', '2223221']);
    stamp(p, 1, 9, ['3333333', '2222222', '2223221']);
    stamp(p, 8, 9, ['3333333', '2222222', '2223221']);
  });
  const fixture_side_open = mk(pal, (p) => {
    shelfBase(p);
    // top: left stack gone (dust outline), right box pulled half out, lid off
    ghost(p, 1, 1, 7, 6, 1);
    stamp(p, 8, 1, ['3333333', '2222222', '2223221']);
    stamp(p, 9, 4, ['2000002', '2033302', '2222222']);
    // bottom: lid dropped askew, a sneaker lying in the gap
    stamp(p, 1, 9, ['.3333333', '33333333']);
    stamp(p, 1, 11, ['2003302', '2222222', '2222221']);
    stamp(p, 9, 11, ['..3330.', '.33333.', '3333330', '0000000']);
  });
  const fixture_top = mk(pal, (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0);
    // shoe-box lids from above: white lids with orange rims
    for (const [x, y] of [[1, 1], [8, 1], [1, 8], [8, 8]] as const) {
      p.rect(x, y, 7, 6, 2);
      p.rect(x + 1, y + 1, 5, 4, 3);
      p.set(x + 3, y + 2, 2).set(x + 3, y + 3, 2);
    }
  });
  const fixture_top_open = mk(pal, (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0);
    // lid off: box shows a sneaker on tissue; other box gone; lid tossed
    p.rect(1, 1, 8, 7, 2);
    p.rect(2, 2, 6, 5, 0);
    stamp(p, 2, 3, ['33.333', '333330', '.33333']);
    ghost(p, 9, 1, 6, 6, 0);
    stamp(p, 3, 10, ['..33333', '.333332', '3333322', '33332..']);
    stamp(p, 11, 9, ['.33', '330', '333', '.3.']);
  });
  const counter_side = mk([C.black, C.darkRed, C.red, C.white], (p) => {
    p.data.fill(2);
    p.hline(0, 15, 0, 3).hline(0, 15, 1, 0);
    p.hline(0, 15, 6, 3).hline(0, 15, 7, 3);
    p.hline(0, 15, 9, 1);
    p.rect(0, 14, 16, 2, 0);
    p.hline(0, 15, 13, 1);
  });
  const counter_top = mk([C.black, C.darkGrey, C.grey, C.red], (p) => {
    p.data.fill(1);
    p.hline(0, 15, 0, 2);
    p.hline(0, 15, 14, 3).hline(0, 15, 15, 0);
    speck(p, 2, 6, 31, 1);
  });
  return { floor, wall, fixture_side, fixture_side_open, fixture_top, fixture_top_open, counter_side, counter_top };
}

/* ================================================================================================
 * MUSIC (Sam Baddy's): burgundy carpet, slate wall with notes, wooden record bins, black counter
 * ============================================================================================== */
function music(): Record<string, Tile> {
  const floor = mk([C.black, C.darkRed, C.crimson, C.brown], (p) => {
    // burgundy pile with a faint brown texture and small crimson diamonds on a half-drop grid
    p.data.fill(1);
    speck(p, 3, 34, 41, 1);
    for (const [x, y] of [
      [2, 2],
      [10, 10],
    ])
      wstamp(p, x, y, ['..2..', '.2.2.', '2.0.2', '.2.2.', '..2..']);
  });
  const wall = mk([C.black, C.slate, C.teal, C.gold], (p) => {
    p.rect(0, 0, 16, 12, 1);
    wstamp(p, 2, 1, ['..22', '..2.', '..2.', '222.', '22..']);
    wstamp(p, 10, 6, ['.2222', '.2..2', '.2..2', '22.22', '2..2.']);
    baseboard(p, 3, 0, 0);
  });
  const crate: Pal = [C.black, C.brown, C.orange, C.lightOrange];
  const plank = ['0000000000000000', '3333333333333333', '2222222222222222', '2222222222222222', '1111111111111111'];
  const fixture_side = mk(crate, (p) => {
    p.data.fill(2);
    stamp(p, 0, 0, plank);
    stamp(p, 0, 5, plank);
    stamp(p, 0, 10, plank);
    p.hline(0, 15, 15, 0);
    p.vline(0, 0, 15, 1);
    stamp(p, 5, 6, ['000000', '0....0']);
    p.hline(6, 9, 7, 1);
    p.set(1, 2, 1).set(14, 2, 1).set(1, 12, 1).set(14, 12, 1);
  });
  const fixture_side_open = mk([C.black, C.brown, C.orange, C.red], (p) => {
    p.data.fill(2);
    stamp(p, 0, 5, ['0000000000000000', '2222222222222222', '2222222222222222', '2222222222222222', '1111111111111111']);
    stamp(p, 0, 10, ['0000000000000000', '2222222222222222', '2222222222222222', '2222222222222222', '1111111111111111']);
    p.rect(0, 0, 16, 5, 0);
    p.hline(0, 15, 15, 0);
    // records pulled up and dumped over the front edge
    p.disc(4, 3, 3, 0).ring(4, 3, 3, 1).rect(4, 3, 1, 1, 3);
    p.disc(12, 2, 3, 0).ring(12, 2, 3, 1).rect(12, 2, 1, 1, 3);
    stamp(p, 6, 7, ['333333', '322223', '333333', '333333', '333333', '333333', '333333']);
    p.set(15, 0, 3).set(14, 1, 3).set(15, 2, 3);
    p.vline(0, 5, 15, 1);
  });
  const sleeves: Pal = [C.black, C.brown, C.red, C.white];
  const fixture_top = mk(sleeves, (p) => {
    p.data.fill(0);
    p.vline(0, 0, 15, 1).hline(0, 15, 0, 1).hline(0, 15, 15, 1);
    const order = [3, 2, 3, 3, 2, 3, 2];
    order.forEach((c, i) => p.hline(1, 15, 1 + i * 2, c));
    for (let y = 1; y < 15; y += 2) p.set(1, y, 0);
    p.hline(2, 13, 14, 3);
  });
  const fixture_top_open = mk(sleeves, (p) => {
    p.data.fill(0);
    p.vline(0, 0, 15, 1).hline(0, 15, 0, 1).hline(0, 15, 15, 1);
    // sleeves flipped and fanned, a record pulled out on top
    p.line(1, 1, 15, 3, 2).line(1, 12, 15, 14, 3).line(1, 14, 9, 14, 2);
    // a sleeve pulled out and dropped on top, its record sliding out
    p.rect(1, 4, 8, 8, 3);
    p.hline(1, 8, 6, 2).hline(1, 8, 7, 2);
    p.disc(11, 8, 4, 0);
    p.ring(11, 8, 4, 1);
    p.rect(10, 7, 2, 2, 2);
    p.set(9, 5, 3).set(8, 6, 3);
  });
  const counter_side = mk([C.black, C.darkGrey, C.grey, C.red], (p) => {
    p.data.fill(0);
    p.hline(0, 15, 0, 2).hline(0, 15, 1, 1);
    p.hline(0, 15, 6, 3);
    for (let x = 0; x < N; x += 8) p.vline(x, 2, 13, 1);
    p.hline(0, 15, 14, 1).hline(0, 15, 15, 0);
  });
  const counter_top = mk([C.black, C.darkGrey, C.grey, C.white], (p) => {
    p.data.fill(0);
    p.hline(0, 15, 0, 2);
    p.line(2, 12, 6, 4, 1);
    p.line(3, 12, 7, 4, 1);
    p.set(12, 4, 3);
    p.hline(0, 15, 15, 1);
  });
  return { floor, wall, fixture_side, fixture_side_open, fixture_top, fixture_top_open, counter_side, counter_top };
}

/* ================================================================================================
 * GADGETS (Sharper Than You): dark slate panels, grey/black wall, glass display cases
 * ============================================================================================== */
function gadgets(): Record<string, Tile> {
  const floor = mk([C.black, C.slate, C.teal, C.cyan], (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0).vline(15, 0, 15, 0);
    p.hline(0, 14, 0, 2).vline(0, 0, 14, 2);
    p.set(1, 1, 3).set(2, 1, 3).set(1, 2, 3);
    p.set(5, 9, 2).set(11, 5, 2);
  });
  const wall = mk([C.black, C.darkGrey, C.grey, C.lightBlue], (p) => {
    p.rect(0, 0, 16, 12, 1);
    p.vline(0, 0, 11, 0).vline(1, 0, 11, 2);
    p.hline(0, 15, 5, 3);
    p.hline(0, 15, 6, 0);
    baseboard(p, 2, 0, 0);
  });
  const glass: Pal = [C.black, C.darkGrey, C.lightBlue, C.white];
  const fixture_side = mk(glass, (p) => {
    p.data.fill(2);
    p.frame(0, 0, 16, 16, 1);
    p.hline(0, 15, 7, 1);
    p.line(3, 6, 7, 2, 3).line(4, 6, 8, 2, 3);
    p.line(10, 14, 14, 10, 3);
    // gadgets on display
    stamp(p, 9, 2, ['0000', '0330', '0000']);
    stamp(p, 3, 10, ['.00.', '0330', '0000']);
  });
  const fixture_side_open = mk(glass, (p) => {
    p.data.fill(0);
    p.frame(0, 0, 16, 16, 1);
    p.hline(0, 15, 7, 1);
    // sliding glass pushed aside: right half doubled-up glass, left half open and emptied
    p.rect(8, 1, 7, 6, 2);
    p.rect(8, 8, 7, 7, 2);
    p.vline(8, 1, 14, 3).vline(10, 1, 14, 1);
    ghost(p, 2, 3, 4, 3, 1);
    ghost(p, 2, 11, 4, 3, 1);
    p.line(11, 13, 14, 10, 3);
  });
  const fixture_top = mk(glass, (p) => {
    p.data.fill(2);
    p.hline(0, 15, 0, 1).hline(0, 15, 15, 1).vline(0, 0, 15, 1);
    p.line(2, 7, 7, 2, 3).line(3, 7, 8, 2, 3).line(9, 14, 14, 9, 3);
    stamp(p, 8, 4, ['.000.', '00300', '03330', '00300', '.000.']);
  });
  const fixture_top_open = mk(glass, (p) => {
    p.data.fill(0);
    p.hline(0, 15, 0, 1).hline(0, 15, 15, 1).vline(0, 0, 15, 1);
    // glass lid lifted off: dark velvet with an empty imprint, lid leaning across one corner
    ghost(p, 7, 3, 5, 5, 1);
    p.rect(1, 10, 15, 5, 2);
    p.hline(1, 15, 10, 3).line(4, 14, 7, 11, 3);
    p.set(3, 4, 1).set(12, 12, 1);
  });
  const counter_side = mk([C.black, C.darkGrey, C.grey, C.lightBlue], (p) => {
    p.data.fill(0);
    p.hline(0, 15, 0, 2).hline(0, 15, 1, 1);
    p.hline(0, 15, 11, 3);
    p.vline(15, 2, 13, 1);
    p.hline(0, 15, 14, 1);
  });
  const counter_top = mk([C.black, C.darkGrey, C.grey, C.lightBlue], (p) => {
    p.data.fill(0);
    p.hline(0, 15, 0, 2).hline(0, 15, 15, 1);
    p.line(1, 12, 9, 4, 1);
    p.line(4, 13, 12, 5, 1);
    p.set(12, 3, 3);
  });
  return { floor, wall, fixture_side, fixture_side_open, fixture_top, fixture_top_open, counter_side, counter_top };
}

/* ================================================================================================
 * NOVELTY (Spenders): black-light purple floor with neon specks, psychedelic wall, trinket shelves
 * ============================================================================================== */
function novelty(): Record<string, Tile> {
  const floor = mk([C.purple, C.pink, C.lime, C.cyan], (p) => {
    p.data.fill(0);
    speck(p, 1, 7, 51);
    speck(p, 2, 7, 52);
    speck(p, 3, 6, 53);
  });
  const wall = mk([C.black, C.purple, C.magenta, C.lime], (p) => {
    p.rect(0, 0, 16, 12, 0);
    for (let x = 0; x < N; x++) {
      const y = Math.round(Math.sin((x / N) * Math.PI * 2) * 2);
      p.set(x, 3 + y, 1);
      p.set(x, 4 + y, 1);
      p.set(x, 9 - y, 2);
    }
    p.set(12, 1, 3).set(4, 7, 3).set(9, 11, 3);
    baseboard(p, 3, 1, 0);
  });
  const pal: Pal = [C.black, C.purple, C.pink, C.lime];
  const lava = ['.22.', '.22.', '2332', '2232', '2322', '1111'];
  const skull = ['.3333.', '333333', '303303', '333333', '.3333.', '.3.3..'];
  const poster = ['2222222', '2333332', '2322232', '2333332', '2222222', '.......'];
  const troll = ['.2.2', '2222', '.33.', '3003', '.33.', '3333'];
  const fixture_side = mk(pal, (p) => {
    shelfBase(p);
    stamp(p, 2, 1, lava);
    stamp(p, 8, 1, skull);
    stamp(p, 1, 9, poster);
    stamp(p, 10, 9, troll);
  });
  const fixture_side_open = mk(pal, (p) => {
    shelfBase(p);
    // lava lamp gone, skull tipped, poster torn down and hanging, troll missing
    ghost(p, 2, 1, 4, 6, 1);
    stamp(p, 9, 3, ['333.', '3033', '3333', '3003']);
    stamp(p, 1, 8, ['2222222', '2333332', '.23223.', '..2232.', '...22..']);
    ghost(p, 10, 9, 4, 6, 1);
    p.set(14, 13, 3).set(13, 14, 2);
  });
  const fixture_top = mk(pal, (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0);
    stamp(p, 2, 2, ['.22.', '2332', '2332', '.22.']);
    stamp(p, 9, 7, ['.333.', '30303', '33333', '.333.']);
    p.set(4, 11, 3).set(12, 2, 2).set(13, 3, 2);
  });
  const fixture_top_open = mk(pal, (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0);
    // knocked over lava lamp leaking goo, trinkets strewn
    stamp(p, 1, 3, ['.2222..', '233322.', '232332.', '.2222..']);
    stamp(p, 8, 4, ['.33', '3333', '.333', '..3']);
    stamp(p, 8, 9, ['1000000', '0003000', '0200030', '0000000', '.1...1.']);
    p.set(3, 10, 2).set(6, 12, 3).set(12, 1, 2).set(2, 13, 3).set(14, 6, 2).set(15, 9, 2).set(7, 13, 3);
  });
  const counter_side = mk([C.black, C.purple, C.violet, C.lime], (p) => {
    p.data.fill(1);
    p.hline(0, 15, 0, 2).hline(0, 15, 1, 0);
    for (let x = 0; x < N; x++) p.set(x, 7 + ((x & 3) < 2 ? (x & 1) : 1 - (x & 1)) * 2 - 1, 3);
    p.rect(0, 14, 16, 2, 0);
  });
  const counter_top = mk([C.black, C.purple, C.violet, C.lime], (p) => {
    p.data.fill(2);
    p.hline(0, 15, 0, 3).hline(0, 15, 15, 0);
    speck(p, 1, 12, 61, 2);
    p.set(5, 5, 3).set(11, 10, 3);
  });
  return { floor, wall, fixture_side, fixture_side_open, fixture_top, fixture_top_open, counter_side, counter_top };
}

/* ================================================================================================
 * GAMES (GameStonk): arcade confetti carpet, starfield wall with an invader, cartridge shelves
 * ============================================================================================== */
function games(): Record<string, Tile> {
  const floor = mk([C.black, C.cyan, C.magenta, C.yellow], (p) => {
    wstamp(p, 1, 1, ['1..1', '.11.']);
    wstamp(p, 9, 3, ['..2..', '.2.2.', '22222']);
    wstamp(p, 3, 9, ['.3.', '3.3', '.3.']);
    wstamp(p, 11, 11, ['1.', '.1', '1.', '.1']);
    wstamp(p, 14, 7, ['3']);
    wstamp(p, 7, 14, ['22']);
  });
  const wall = mk([C.black, C.darkBlue, C.white, C.lightGreen], (p) => {
    p.rect(0, 0, 16, 12, 1);
    stamp(p, 4, 3, ['..3....3..'.slice(0, 8), '...3333.', '..33.33.', '..333333', '..3.33.3'].map((r) => r.slice(0, 8)));
    p.set(1, 1, 2).set(13, 2, 2).set(10, 9, 2).set(2, 8, 2);
    baseboard(p, 3, 0, 0);
  });
  const pal: Pal = [C.black, C.darkGrey, C.grey, C.yellow];
  const cart = ['22.', '222', '333', '313', '333', '222'];
  const fixture_side = mk(pal, (p) => {
    shelfBase(p);
    for (let x = 1; x < 15; x += 4) {
      stamp(p, x, 1, cart);
      stamp(p, x + 1, 9, cart);
    }
  });
  const fixture_side_open = mk(pal, (p) => {
    shelfBase(p);
    stamp(p, 1, 1, cart);
    // the rest of the row knocked flat or missing
    stamp(p, 5, 4, ['222333', '223133', '222333']);
    ghost(p, 12, 1, 3, 6, 1);
    stamp(p, 6, 9, cart);
    stamp(p, 1, 12, ['223332', '222312', '223332']);
    p.set(12, 14, 3).set(13, 13, 3);
  });
  const fixture_top = mk(pal, (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0);
    for (let x = 1; x < 15; x += 4) {
      p.rect(x, 2, 3, 5, 2).hline(x, x + 2, 4, 3);
      p.rect(x, 9, 3, 5, 2).hline(x, x + 2, 11, 3);
    }
  });
  const fixture_top_open = mk(pal, (p) => {
    p.data.fill(1);
    p.hline(0, 15, 15, 0);
    stamp(p, 1, 2, ['22222', '23332', '22222']);
    stamp(p, 9, 1, ['22', '23', '23', '22', '22']);
    stamp(p, 5, 9, ['2222', '2332', '2222']);
    stamp(p, 10, 7, ['2....2', '.0000.', '.0000.', '.0230.', '.0000.', '.2222.']);
    p.set(2, 12, 3).set(14, 4, 2).set(3, 7, 0).set(4, 7, 0).set(8, 13, 2);
  });
  const counter_side = mk([C.black, C.darkBlue, C.blue, C.cyan], (p) => {
    p.data.fill(1);
    p.hline(0, 15, 0, 3).hline(0, 15, 1, 0);
    p.hline(0, 15, 8, 3);
    for (let x = 2; x < N; x += 4) p.set(x, 5, 2).set(x + 1, 11, 2);
    p.rect(0, 14, 16, 2, 0);
  });
  const counter_top = mk([C.black, C.darkGrey, C.grey, C.cyan], (p) => {
    p.data.fill(1);
    p.hline(0, 15, 0, 3).hline(0, 15, 15, 0);
    speck(p, 2, 14, 71, 1);
  });
  return { floor, wall, fixture_side, fixture_side_open, fixture_top, fixture_top_open, counter_side, counter_top };
}

/* ================================================================================================
 * MALL
 * ============================================================================================== */
function mall(): Record<string, Tile> {
  const t: Record<string, Tile> = {};
  t.mall_floor = mk([C.skin, C.white, C.lightGrey, C.brown], (p) => {
    p.data.fill(0);
    speck(p, 2, 14, 81);
    speck(p, 3, 9, 82);
    speck(p, 1, 12, 83);
    p.hline(0, 15, 15, 2).vline(15, 0, 15, 2);
  });
  t.mall_wall = mk([C.brown, C.orange, C.lightOrange, C.cream], (p) => {
    p.rect(0, 0, 16, 11, 3);
    p.vline(0, 0, 10, 2).vline(7, 0, 10, 2).vline(8, 0, 10, 2);
    p.rect(0, 11, 16, 5, 0);
    p.hline(0, 15, 11, 1).hline(0, 15, 12, 2);
  });
  t.mall_pillar = mk([C.brown, C.lightOrange, C.cream, C.white], (p) => {
    p.data.fill(2);
    p.vline(0, 0, 15, 0).vline(1, 0, 15, 1).vline(14, 0, 15, 1).vline(15, 0, 15, 0);
    for (const x of [4, 8, 11]) p.vline(x, 0, 15, 1);
    p.vline(6, 0, 15, 3).vline(5, 0, 15, 3);
  });
  t.shutter = mk([C.black, C.darkGrey, C.grey, C.offWhite], (p) => {
    for (let y = 0; y < N; y += 4) {
      p.hline(0, 15, y, 3).hline(0, 15, y + 1, 2).hline(0, 15, y + 2, 1).hline(0, 15, y + 3, 0);
    }
  });
  t.elevator_door = mk([C.black, C.darkGrey, C.grey, C.offWhite], (p) => {
    p.data.fill(2);
    for (let x = 0; x < N; x++) if (hash(x, 3, 91) < 70) p.vline(x, 0, 15, 3);
    for (let x = 0; x < N; x++) if (hash(x, 5, 92) < 40) p.vline(x, 0, 15, 1);
    p.vline(7, 0, 15, 0).vline(8, 0, 15, 3);
    p.vline(0, 0, 15, 1);
  });
  t.elevator_inside = mk([C.darkBrown, C.brown, C.orange, C.yellow], (p) => {
    p.data.fill(1);
    for (let x = 0; x < N; x++) if (hash(x, 0, 93) < 70) p.vline(x, 0, 15, 2);
    p.vline(0, 0, 15, 0).vline(8, 0, 15, 0);
    p.hline(0, 15, 9, 3).hline(0, 15, 10, 0);
  });
  t.grate = mk([C.black, C.darkGrey, C.grey, C.offWhite], (p) => {
    p.data.fill(2);
    for (let y = 0; y < N; y += 4) for (let x = 0; x < N; x += 4) {
      p.rect(x + 1, y + 1, 2, 2, 0);
      p.set(x, y, 3);
      p.set(x + 3, y + 3, 1).set(x + 3, y + 1, 1).set(x + 1, y + 3, 1);
    }
  });
  t.roof = mk([C.black, C.darkGrey, C.grey, C.darkBrown], (p) => {
    p.data.fill(1);
    speck(p, 0, 40, 101);
    speck(p, 2, 30, 102);
    speck(p, 3, 25, 103);
  });
  t.parking = mk([C.darkGrey, C.grey, C.offWhite, C.black], (p) => {
    p.data.fill(1);
    speck(p, 0, 14, 111);
    speck(p, 2, 12, 112);
    // oil stain hint (dithered)
    for (let y = 8; y < 13; y++) for (let x = 7; x < 14; x++) {
      const dx = (x - 10) / 3.2, dy = (y - 10.3) / 2.2;
      const d = dx * dx + dy * dy;
      if (d < 0.3) p.set(x, y, (x + y) & 1 ? 0 : 3);
      else if (d < 1 && (x + y) & 1) p.set(x, y, 0);
    }
    // expansion joint
    p.hline(0, 15, 0, 0);
  });
  t.brick = mk([C.lightGrey, C.brown, C.darkRed, C.red], (p) => {
    p.data.fill(2);
    for (let y = 0; y < N; y += 4) {
      p.hline(0, 15, y + 3, 0);
      const off = (y >> 2) & 1 ? 4 : 0;
      for (let x = off; x < N + off; x += 8) {
        p.vline(wrap(x + 7), y, y + 2, 0);
        p.hline(x, x + 5, y, 3);
        p.set(wrap(x + 6), y + 2, 1);
      }
    }
    for (let y = 0; y < N; y += 4) for (let x = 0; x < N; x++) if (p.get(x, y) === 3 && hash(x, y, 121) < 50) p.set(x, y, 2);
  });
  t.escalator = mk([C.black, C.darkGrey, C.grey, C.yellow], (p) => {
    for (let y = 0; y < N; y += 8) {
      p.hline(0, 15, y, 3);
      for (let j = 1; j < 7; j++) for (let x = 0; x < N; x++) p.set(x, y + j, x & 1 ? 1 : 2);
      p.hline(0, 15, y + 7, 0);
    }
  });
  t.carpet = mk([C.darkRed, C.crimson, C.red, C.gold], (p) => {
    p.data.fill(0);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (hash(x, y, 131) < 40) p.set(x, y, 1);
    wstamp(p, 3, 3, ['.2.', '232', '.2.']);
    wstamp(p, 11, 11, ['.2.', '232', '.2.']);
  });
  t.wood_panel = mk([C.darkBrown, C.brown, C.orange, C.lightOrange], (p) => {
    p.data.fill(2);
    for (let x = 0; x < N; x++) {
      const g = hash(x, 0, 141);
      if (g < 70) for (let y = 0; y < N; y++) p.set(x, y, 1);
      else if (g > 220) for (let y = 0; y < N; y++) p.set(x, y, 3);
    }
    // knots / wavy grain
    for (let y = 0; y < N; y++) p.set(4 + Math.round(Math.sin((y / N) * Math.PI * 2)), y, 1);
    for (let y = 0; y < N; y++) p.set(11 + Math.round(Math.cos((y / N) * Math.PI * 2)), y, 1);
    p.vline(0, 0, 15, 0).vline(8, 0, 15, 0);
  });
  t.tile_white = mk([C.lightGrey, C.grey, C.white, C.paleBlue], (p) => {
    p.data.fill(2);
    for (let i = 0; i < N; i += 8) {
      p.hline(0, 15, i + 7, 0);
      p.vline(i + 7, 0, 15, 0);
      p.hline(i, i + 6, 6, 1);
      p.set(i + 1, 1, 3).set(i + 2, 1, 3).set(i + 1, 2, 3).set(i + 1, 9, 3).set(i + 2, 9, 3).set(i + 1, 10, 3);
    }
    for (let i = 0; i < N; i += 8) p.vline(i + 6, 0, 15, 1).vline(i + 7, 0, 15, 0);
    for (let i = 0; i < N; i += 8) p.hline(0, 15, i + 6, 1).hline(0, 15, i + 7, 0);
  });
  t.water = mk([C.darkBlue, C.blue, C.lightBlue, C.paleBlue], (p) => {
    p.data.fill(1);
    for (let x = 0; x < N; x++) {
      const a = Math.round(Math.sin((x / N) * Math.PI * 2) * 1.5);
      p.set(x, wrap(3 + a), 2);
      p.set(x, wrap(11 - a), 2);
      p.set(x, wrap(7 + a), 0);
    }
    p.hline(4, 6, wrap(3 + Math.round(Math.sin((5 / N) * Math.PI * 2) * 1.5)) , 3);
    p.set(12, 13, 3).set(13, 13, 3);
  });
  t.sky_window = mk([C.black, C.slate, C.darkGrey, C.yellow], (p) => {
    p.data.fill(0);
    for (let y = 0; y < N; y += 8) for (let x = 0; x < N; x += 8) p.rect(x + 2, y + 2, 4, 5, 1);
    p.rect(10, 2, 4, 5, 3);
    p.vline(15, 0, 15, 2).hline(0, 15, 15, 2);
  });
  return t;
}

const THEME_BUILDERS: Record<string, () => Record<string, Tile>> = {
  fashion,
  electronics,
  toys,
  food,
  sports,
  music,
  gadgets,
  novelty,
  games,
};

function build(): Record<string, Tile> {
  const out: Record<string, Tile> = {};
  for (const [theme, fn] of Object.entries(THEME_BUILDERS)) for (const [kind, t] of Object.entries(fn())) out[`${theme}_${kind}`] = t;
  Object.assign(out, mall());
  return out;
}

export const TILES: Record<string, Tile> = build();
