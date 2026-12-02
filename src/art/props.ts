/**
 * Props, items, HUD icons, FX and storefront window displays.
 *
 * Every sprite is an NES-style indexed bitmap: 0 = transparent, 1..3 = the sprite's palette triple.
 * Art is a mix of hand-authored ASCII rows (digits are pixel values, '.' is transparent) and small
 * procedural helpers. Everything is deterministic and DOM-free.
 *
 * Window displays (disp_*) sit inside a dark storefront window, so transparent pixels read as the
 * shadowy shop interior; they avoid black and rely on bright fills for silhouettes.
 */
import { C } from '../core/palette';
import { Pix, parseRows, sprite, type Sprite } from './pixel';

type Pal = readonly [number, number, number];

// ---------------------------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------------------------

/** Rows -> Pix, size taken from the rows (all rows must be equal length). */
function R(rows: readonly string[]): Pix {
  const w = rows[0].length;
  return parseRows(w, rows.length, rows);
}

/** Left-half rows mirrored into a symmetric image (each row becomes row + reverse(row)). */
function M(half: readonly string[]): Pix {
  return R(half.map((r) => r + [...r].reverse().join('')));
}

/** Stamp ASCII rows with a letter legend onto a canvas. */
function stamp(p: Pix, x: number, y: number, rows: readonly string[], legend: Record<string, number>): Pix {
  return p.rows(x, y, rows, legend);
}

/** Map pixel values (e.g. swap two colours) into a new Pix. */
function remap(p: Pix, map: Record<number, number>): Pix {
  const q = p.clone();
  for (let i = 0; i < q.data.length; i++) {
    const v = q.data[i];
    if (v in map) q.data[i] = map[v];
  }
  return q;
}

/** Filled ellipse. */
function ell(p: Pix, cx: number, cy: number, rx: number, ry: number, c: number): Pix {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / (rx + 0.35), dy = (y - cy) / (ry + 0.35);
      if (dx * dx + dy * dy <= 1) p.set(x, y, c);
    }
  return p;
}

/** Thick polyline with a square brush of size b. */
function poly(p: Pix, pts: readonly (readonly [number, number])[], c: number, b = 1): Pix {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(x0 + ((x1 - x0) * k) / n), y = Math.round(y0 + ((y1 - y0) * k) / n);
      p.rect(x, y, b, b, c);
    }
  }
  return p;
}

/** Outline only around pixels of value `of` (into transparent neighbours). */
function outlineOf(p: Pix, of: number, c: number): Pix {
  const src = p.data.slice();
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < p.w && y < p.h ? src[y * p.w + x] : 0);
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      if (src[y * p.w + x]) continue;
      if (at(x - 1, y) === of || at(x + 1, y) === of || at(x, y - 1) === of || at(x, y + 1) === of) p.set(x, y, c);
    }
  return p;
}

/** Deterministic hash -> [0,1). */
function hash(x: number, y: number, z: number): number {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Tiny 3x5 pixel font (variable width; I and L are narrow). */
const FONT: Record<string, readonly string[]> = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  C: ['###', '#..', '#..', '#..', '###'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  G: ['###', '#..', '#.#', '#.#', '###'],
  I: ['#', '#', '#', '#', '#'],
  L: ['#.', '#.', '#.', '#.', '##'],
  N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['###', '#..', '###', '..#', '###'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  '1': ['.#', '##', '.#', '.#', '.#'],
  '2': ['##.', '..#', '.#.', '#..', '###'],
  '3': ['##.', '..#', '.#.', '..#', '##.'],
  '5': ['###', '#..', '##.', '..#', '##.'],
  '%': ['#.#', '..#', '.#.', '#..', '#.#'],
  '$': ['.#.', '###', '#..', '.##', '##.'],
  '?': ['##.', '..#', '.#.', '...', '.#.'],
  ' ': ['.', '.', '.', '.', '.'],
};

function textWidth(s: string): number {
  let w = 0;
  for (const ch of s) w += FONT[ch][0].length + 1;
  return w - 1;
}

function text(p: Pix, x: number, y: number, s: string, c: number): Pix {
  for (const ch of s) {
    const g = FONT[ch];
    stamp(p, x, y, g, { '#': c });
    x += g[0].length + 1;
  }
  return p;
}

function textC(p: Pix, cx: number, y: number, s: string, c: number): Pix {
  return text(p, Math.round(cx - textWidth(s) / 2), y, s, c);
}

const out: Record<string, Sprite> = {};
function def(name: string, pal: Pal, frames: Pix[], rate = 8): void {
  out[name] = sprite(pal, frames, rate);
}

// ---------------------------------------------------------------------------------------------
// items (16x16)
// ---------------------------------------------------------------------------------------------

// The package: brown-paper parcel, black string, red bow and a red classified stamp.
def('package', [C.black, C.lightOrange, C.red], [
  R([
    '...11......11...',
    '..1331....1331..',
    '..133311113331..',
    '...1133113311...',
    '.11111111111111.',
    '.12222211222221.',
    '.12111211222221.',
    '.12222211222221.',
    '.12111211222221.',
    '.11111111111111.',
    '.12222211222221.',
    '.12222211333331.',
    '.12222211323231.',
    '.12222211333331.',
    '.12222211222221.',
    '.11111111111111.',
  ]),
]);

// Rapid fire: a pistol with yellow speed lines and a muzzle burst.
def('pu_rapid', [C.black, C.grey, C.yellow], [
  R([
    '................',
    '................',
    '................',
    '....11111111111.',
    '33.1233333333321',
    '...1222222222221',
    '333122222222221.',
    '...1222111111111',
    '...12221.1......',
    '33.122211.......',
    '..12221.........',
    '..12221.........',
    '.12221..........',
    '.11111..........',
    '................',
    '................',
  ]),
]);

// Spread: three bullets fanning out from a muzzle burst.
{
  const p = new Pix(16, 16);
  poly(p, [[2, 8], [9, 3]], 2);
  poly(p, [[2, 8], [9, 8]], 2);
  poly(p, [[2, 8], [9, 13]], 2);
  const bullet = ['.111.', '13331', '13331', '.111.'];
  stamp(p, 10, 1, bullet, { '1': 1, '3': 3 });
  stamp(p, 11, 6, bullet, { '1': 1, '3': 3 });
  stamp(p, 10, 11, bullet, { '1': 1, '3': 3 });
  stamp(p, 0, 6, ['.3..', '3333', '.33.', '.3..'], { '3': 3 });
  def('pu_spread', [C.black, C.red, C.yellow], [p]);
}

// Armor: a kevlar vest.
def('pu_armor', [C.black, C.blue, C.lightBlue], [
  M([
    '........',
    '..111...',
    '..1231..',
    '.12231..',
    '.122231.',
    '11222231',
    '12322221',
    '12322221',
    '11111111',
    '12322221',
    '12322221',
    '12322221',
    '11111111',
    '12322221',
    '.1222221',
    '..111111',
  ]),
]);

// Sneakers: a white high-top with a red stripe and speed lines.
def('pu_sneakers', [C.black, C.white, C.red], [
  R([
    '................',
    '................',
    '.....11111......',
    '.....122221.....',
    '22...123221.....',
    '.....1223221....',
    '222..12223221...',
    '.....1333222111.',
    '2...122333222221',
    '....122233332221',
    '....111111111111',
    '....133333333331',
    '.....1111111111.',
    '................',
    '................',
    '................',
  ]),
]);

// Radar: a round green scope with crosshairs, sweep and blips.
{
  const p = new Pix(16, 16);
  p.disc(8, 8, 7, 1);
  p.disc(8, 8, 6, 2);
  p.ring(8, 8, 4, 3);
  p.hline(3, 13, 8, 3).vline(8, 3, 13, 3);
  // sweep beam and trailing wedge
  poly(p, [[8, 8], [12, 3]], 3);
  for (const [x, y] of [[10, 5], [11, 4], [11, 5], [12, 5], [12, 6], [10, 6]] as const) p.set(x, y, 3);
  // bezel shine and blips
  p.set(4, 4, 3);
  p.set(5, 11, 3).set(11, 11, 3);
  def('pu_radar', [C.black, C.darkGreen, C.lime], [p]);
}

// 1UP: the agent's head (dark hair, shades, white collar).
def('pu_oneup', [C.black, C.skin, C.white], [
  M([
    '....1111',
    '..111111',
    '.1111111',
    '.1111111',
    '11122222',
    '11222222',
    '.1111111',
    '.1211311',
    '.1222222',
    '.1222222',
    '..122211',
    '...12222',
    '....1111',
    '..113331',
    '.1333331',
    '13333331',
  ]),
]);

// Cinna-bomb: a big frosted cinnamon roll with a lit fuse.
{
  // 3/4 view: a dark side band under an oval top with a dough spiral and dripping icing.
  const p = R([
    '.............3.3',
    '............1.3.',
    '...........1.3.3',
    '....1111111.....',
    '..112222222211..',
    '.12211111112221.',
    '1221222222212221',
    '1212211112212121',
    '1212122221212121',
    '1212211112212121',
    '1221222222212221',
    '1122111111122211',
    '1211222222221121',
    '.12211111111221.',
    '..112222222211..',
    '....11111111....',
  ]);
  // icing drizzle over the top
  stamp(p, 2, 4, [
    '...3333.....',
    '..3...333.3.',
    '.3..3....33.',
    '.3.3.33.3...',
    '..3.....3...',
    '.3......3...',
  ], { '3': 3 });
  def('pu_cinnabomb', [C.brown, C.lightOrange, C.white], [p]);
}

// Juli: an orange drink cup with a domed lid and a straw.
def('pu_juli', [C.black, C.lightOrange, C.white], [
  R([
    '...........11...',
    '..........131...',
    '.........131....',
    '........131.....',
    '.....1113111....',
    '....133313331...',
    '...11111111111..',
    '...13333333331..',
    '...11111111111..',
    '....132222221...',
    '....132222221...',
    '....133233321...',
    '....132332221...',
    '....132222221...',
    '.....1322221....',
    '.....1111111....',
  ]),
]);

// Pretzel: a salted soft pretzel knot.
{
  const p = new Pix(16, 16);
  const loop: [number, number][] = [
    [7, 6], [6, 4], [4, 2], [2, 3], [1, 6], [1, 9], [3, 12], [6, 13], [9, 13], [12, 12], [14, 9], [14, 6], [13, 3], [11, 2], [9, 4], [8, 6],
  ];
  poly(p, loop, 2, 2);
  poly(p, [[8, 6], [5, 10]], 2, 2);
  poly(p, [[7, 6], [10, 10]], 2, 2);
  p.outline(1);
  for (const [x, y] of [[3, 4], [2, 8], [12, 3], [14, 8], [7, 13], [5, 10], [10, 11], [10, 13]] as const) if (p.get(x, y) === 2) p.set(x, y, 3);
  def('pu_pretzel', [C.darkBrown, C.gold, C.white], [p]);
}

// ---------------------------------------------------------------------------------------------
// joke items (16x16)
// ---------------------------------------------------------------------------------------------

// Coupon: dashed scissor edge, "50%" and a red EXP stamp.
{
  const p = new Pix(16, 16);
  p.rect(0, 1, 16, 14, 2);
  // scissor-dashed edge
  for (let x = 0; x < 16; x++) if (x % 3 !== 2) p.set(x, 1, 1).set(x, 14, 1);
  for (let y = 1; y < 15; y++) if (y % 3 !== 0) p.set(0, y, 1).set(15, y, 1);
  // torn corner
  p.set(15, 14, 0).set(14, 14, 0).set(15, 13, 0).set(13, 14, 0).set(15, 12, 0);
  p.set(14, 13, 1).set(13, 13, 1).set(14, 12, 1);
  text(p, 3, 3, '50%', 1);
  text(p, 3, 9, 'EXP', 3);
  def('joke_coupon', [C.black, C.cream, C.red], [p]);
}

// Strategy guide: a chunky book with a big "?" on the cover.
def('joke_guide', [C.black, C.blue, C.yellow], [
  R([
    '................',
    '...1111111111...',
    '..13222222221...',
    '..13233333321...',
    '..13222222221...',
    '..13222332221...',
    '..13223223221...',
    '..13222223221...',
    '..13222232221...',
    '..13222322221...',
    '..13222222221...',
    '..13222322221...',
    '..13222222221...',
    '..111111111111..',
    '...13333333331..',
    '....1111111111..',
  ]),
]);

// Pet rock with googly eyes.
def('joke_rock', [C.black, C.grey, C.white], [
  R([
    '................',
    '................',
    '................',
    '.....111111.....',
    '...1132222211...',
    '..122222222221..',
    '..123332333221..',
    '.12233323312221.',
    '.12231323332221.',
    '.12222222222221.',
    '.12222221122221.',
    '.12222222222221.',
    '..122222222221..',
    '...1111111111...',
    '................',
    '................',
  ]),
]);

// Mood ring: gold band with a violet stone.
{
  const p = new Pix(16, 16);
  ell(p, 7.5, 10, 6, 4, 1);
  ell(p, 7.5, 10, 5, 3, 2);
  ell(p, 7.5, 10.5, 3.5, 2, 1);
  ell(p, 7.5, 11, 3, 1.5, 0);
  // stone
  stamp(p, 4, 1, [
    '..1111..',
    '.133331.',
    '13333331',
    '13323331',
    '13333331',
    '.133331.',
    '12111121',
    '.122221.',
  ], { '1': 1, '2': 2, '3': 3 });
  p.set(5, 3, 2);
  def('joke_ring', [C.black, C.yellow, C.violet], [p]);
}

// Stock certificate (green guilloche border) with a crashing red arrow.
{
  const inner = [
    '...111111.',
    '3.........',
    '33...3....',
    '.33.333...',
    '..333.33.3',
    '...3...333',
    '.......333',
    '......3333',
    '11........',
    '11..11111.',
    '..........',
  ];
  const rows = ['.11111111111111.', '.12121212121211.'];
  inner.forEach((r, j) => {
    const d = (j + 3) % 2 === 0 ? '1' : '2';
    rows.push('.1' + d + r.replace(/\./g, '2') + d + '1.');
  });
  rows.push('.12121212121211.', '.11111111111111.', '................');
  def('joke_share', [C.green, C.cream, C.red], [R(rows)]);
}

// ---------------------------------------------------------------------------------------------
// HUD icons (8x8)
// ---------------------------------------------------------------------------------------------

def('hud_head', [C.black, C.skin, C.white], [
  M([
    '..11',
    '.111',
    '1111',
    '1122',
    '1111',
    '.122',
    '..12',
    '.133',
  ]),
]);

def('hud_armor', [C.black, C.blue, C.lightBlue], [
  M([
    '.11.',
    '.121',
    '1223',
    '1231',
    '1111',
    '1231',
    '1231',
    '1111',
  ]),
]);

def('hud_radar', [C.black, C.darkGreen, C.lime], [
  R([
    '..1111..',
    '.122321.',
    '12223321',
    '12233221',
    '13332333',
    '12232221',
    '.123221.',
    '..1111..',
  ]),
]);

// ---------------------------------------------------------------------------------------------
// coins (8x8, 4-frame spin)
// ---------------------------------------------------------------------------------------------

function coinFrames(sparkle: boolean): Pix[] {
  const faces = [
    ['..1111..', '.122221.', '12322221', '12322121', '12322121', '12222221', '.122221.', '..1111..'],
    ['...11...', '..1221..', '.132221.', '.132121.', '.132121.', '.122221.', '..1221..', '...11...'],
    ['...11...', '...11...', '...13...', '...13...', '...13...', '...13...', '...11...', '...11...'],
    ['...11...', '..1221..', '.122231.', '.121231.', '.121231.', '.122221.', '..1221..', '...11...'],
  ];
  const fr = faces.map((f) => R(f));
  if (sparkle) {
    fr[0].set(6, 1, 3).set(7, 0, 0);
    fr[1].set(1, 1, 3).set(0, 1, 3).set(1, 0, 3).set(2, 1, 3).set(1, 2, 3);
    fr[2].set(6, 1, 3).set(6, 2, 3).set(6, 3, 3).set(1, 6, 3);
    fr[3].set(6, 6, 3);
  }
  return fr;
}
def('coin', [C.darkGrey, C.grey, C.white], coinFrames(false), 6);
def('coin_gold', [C.brown, C.yellow, C.white], coinFrames(true), 6);

// ---------------------------------------------------------------------------------------------
// small fx
// ---------------------------------------------------------------------------------------------

def('bullet', [C.orange, C.yellow, C.white], [R(['.11.', '1231', '1221', '.11.'])]);

def('flash', [C.red, C.yellow, C.white], [
  R(['1..11..1', '.1.22.1.', '..2332..', '12333321', '12333321', '..2332..', '.1.22.1.', '1..11..1']),
]);

{
  const f0 = R(['.111111.', '12233221', '12233221', '12233221', '12222221', '12233221', '.111111.', '..11....']);
  def('exclaim', [C.black, C.white, C.red], [f0, remap(f0, { 2: 3, 3: 2 })], 10);
}

// Pendant lamp: cord, dome shade, glowing bulb.
{
  const p = M([
    '.......1',
    '.......1',
    '.......1',
    '.......1',
    '......11',
    '.....122',
    '....1322',
    '...13222',
    '..132222',
    '..122222',
    '.1222222',
    '.1111111',
    '......33',
    '....3.33',
    '...3....',
    '..3.....',
  ]);
  for (let y = 0; y < 4; y++) p.set(8, y, 0);
  p.set(8, 13, 3).set(7, 14, 0).set(8, 14, 0);
  p.set(7, 15, 3).set(8, 15, 0);
  def('lamp', [C.darkGrey, C.orange, C.paleYellow], [p]);
}

// Broken glass shards (2 frames: glints move).
{
  const base = R([
    '......1.........',
    '.....131.....1..',
    '.1...1231...131.',
    '131..12221..1221',
    '1221.111111.1111',
    '1111.......1....',
    '.......1..131..1',
    '......131.1221.1',
  ]);
  const f1 = base.clone();
  const f2 = base.clone();
  f2.swap(3, 2);
  f2.set(6, 3, 3).set(1, 4, 3).set(13, 4, 3).set(8, 7, 3);
  def('shards', [C.blue, C.paleBlue, C.white], [f1, f2], 12);
}

// Disco ball on a chain (2 frames: facets turn and sparkle).
{
  const mk = (phase: number) => {
    const p = new Pix(16, 16);
    p.vline(8, 0, 2, 1);
    p.disc(8, 9, 6, 1);
    for (let y = 4; y <= 14; y++)
      for (let x = 2; x <= 14; x++) {
        if (p.get(x, y) !== 1) continue;
        const dx = x - 8, dy = y - 9;
        if (dx * dx + dy * dy > 30) continue;
        const cell = (((x + phase) >> 1) + (y >> 1)) & 1;
        p.set(x, y, cell ? 2 : 1);
      }
    // gridlines
    for (const y of [6, 9, 12]) for (let x = 3; x <= 13; x++) if (p.get(x, y)) p.set(x, y, 1);
    // highlights
    if (phase === 0) {
      p.set(5, 6, 3).set(6, 5, 3).set(5, 5, 3);
      p.set(14, 3, 3).set(13, 3, 3).set(15, 3, 3).set(14, 2, 3).set(14, 4, 3);
      p.set(1, 12, 3);
    } else {
      p.set(6, 6, 3).set(7, 5, 3).set(6, 5, 3);
      p.set(2, 4, 3).set(1, 4, 3).set(3, 4, 3).set(2, 3, 3).set(2, 5, 3);
      p.set(14, 14, 3);
    }
    return p;
  };
  def('discoball', [C.darkGrey, C.grey, C.white], [mk(0), mk(1)], 12);
}

// Smoke puff: grows then breaks up.
{
  const puff = (blobs: [number, number, number][], hi: [number, number, number][]) => {
    const p = new Pix(16, 16);
    for (const [x, y, r] of blobs) p.disc(x, y, r, 2);
    for (const [x, y, r] of hi) if (r > 1) p.disc(x, y, r, 3); else p.set(x, y, 3).set(x + 1, y, 3);
    p.outline(1);
    return p;
  };
  def('smoke', [C.darkGrey, C.grey, C.white], [
    puff([[8, 10, 3], [6, 11, 2], [10, 11, 2]], [[7, 9, 1]]),
    puff([[8, 8, 4], [4, 10, 3], [12, 10, 3], [8, 11, 3]], [[7, 6, 2], [4, 9, 1]]),
    puff([[4, 5, 2], [11, 4, 2], [7, 10, 2], [13, 11, 1], [2, 11, 1]], [[4, 4, 1], [11, 3, 1]]),
  ], 6);
}

// Caution wet floor A-frame sign.
def('wetsign', [C.black, C.yellow, C.gold], [
  R([
    '..1111..',
    '..1..1..',
    '.111111.',
    '.122231.',
    '.111111.',
    '12211231',
    '12211231',
    '12211231',
    '12211231',
    '12222231',
    '12211231',
    '12222231',
    '11111111',
    '12222231',
    '11111111',
    '1......1',
  ]),
]);

// Demo TV: small CRT running a platform game (2 frames).
{
  const mk = (f: number) => {
    const p = R([
      '...1.....1......',
      '....1...1.......',
      '.....1.1........',
      '1111111111111111',
      '1222222222222221',
      '1213333333331221',
      '1213333333331211',
      '1213333333331221',
      '1213333333331221',
      '1213333333331211',
      '1213333333331221',
      '1213333333331221',
      '1222222222222221',
      '1111111111111111',
      '.11..........11.',
      '................',
    ]);
    // ground and a brick
    p.hline(3, 11, 10, 1);
    p.rect(9, 7, 2, 1, 1);
    if (f === 0) {
      stamp(p, 4, 7, ['.1.', '111', '1.1'], { '1': 1 });
    } else {
      stamp(p, 6, 5, ['.1.', '111', '1.1'], { '1': 1 });
      p.hline(3, 11, 9, 2);
    }
    return p;
  };
  def('demo_tv', [C.black, C.grey, C.lightBlue], [mk(0), mk(1)], 16);
}

// ---------------------------------------------------------------------------------------------
// storefront window displays (24x20)
// ---------------------------------------------------------------------------------------------

const W = 24, H = 20;
const blank = () => new Pix(W, H);

// FOREVER 12: two mannequins in 80s outfits.
def('disp_f12_l', [C.grey, C.pink, C.cyan], [
  R([
    '........................',
    '.....111........111.....',
    '....11111......11111....',
    '....11111......11111....',
    '.....111........111.....',
    '......1..........1......',
    '..222222222..333323333..',
    '..122222221..333323333..',
    '..122222221..333323333..',
    '..122222221..333323333..',
    '..133333331..333323333..',
    '..133333331..1.32223.1..',
    '..333333333....22222....',
    '.33333333333...22222....',
    '.....1.1.......22.22....',
    '.....1.1.......22.22....',
    '.....1.1.......11.11....',
    '......1.........1.......',
    '......1.........1.......',
    '...1111111...1111111....',
  ]),
]);

// FOREVER 12: clothing rack.
{
  const p = blank();
  p.hline(1, 22, 2, 1).vline(1, 2, 18, 1).vline(22, 2, 18, 1);
  p.hline(0, 3, 18, 1).hline(20, 23, 18, 1);
  p.set(0, 19, 1).set(3, 19, 1).set(20, 19, 1).set(23, 19, 1);
  const tee = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '.XXXXX.', '.XXXXX.', '.XXXXX.', '.XXXXX.'];
  const dress = ['..X.X..', '.XXXXX.', '.XXXXX.', '..XXX..', '.XXXXX.', '.XXXXX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX'];
  const jacket = ['.XX.XX.', 'XXX1XXX', 'XXX1XXX', 'XXXXXXX', 'XXX1XXX', 'XXXXXXX', 'XXX1XXX', 'XXXXXXX'];
  const pants = ['.XXXXX.', '.XXXXX.', '.XXXXX.', '.XX.XX.', '.XX.XX.', '.XX.XX.', '.XX.XX.', '.XX.XX.', '.XX.XX.'];
  const items: [readonly string[], number, number][] = [
    [tee, 2, 2],
    [dress, 7, 3],
    [jacket, 12, 2],
    [pants, 17, 3],
  ];
  for (const [g, x, c] of items) {
    const cx = x + 3;
    p.set(cx, 1, 1).set(cx + 1, 0, 1);
    p.hline(cx - 2, cx + 2, 3, 1);
    // each garment gets a 1px dark gap so overlapping clothes stay readable
    const q = new Pix(W, H);
    stamp(q, x, 4, g, { X: c, '1': 1 });
    const gap = q.clone().outline(9);
    for (let i = 0; i < gap.data.length; i++) if (gap.data[i] === 9 && i >= W * 4) p.data[i] = 0;
    p.blit(q, 0, 0);
  }
  p.vline(1, 4, 18, 1).vline(22, 4, 18, 1);
  def('disp_f12_r', [C.grey, C.pink, C.cyan], [p]);
}

// RADIOSHOCK: stacked TVs full of static (3 frames).
{
  const tvs: [number, number, number, number][] = [
    [6, 1, 12, 9],
    [0, 10, 12, 9],
    [12, 10, 12, 9],
  ];
  const mk = (f: number) => {
    const p = blank();
    for (const [x, y, w, h] of tvs) {
      p.rect(x, y, w, h, 1);
      p.set(x, y, 0).set(x + w - 1, y, 0).set(x, y + h - 1, 0).set(x + w - 1, y + h - 1, 0);
      // dark bezel, then the static screen inside it
      p.rect(x + 1, y + 1, w - 5, h - 2, 0);
      const sx = x + 2, sy = y + 2, sw = w - 7, sh = h - 4;
      for (let j = 0; j < sh; j++) {
        const band = hash(j, f, x) < 0.15;
        for (let i = 0; i < sw; i++) {
          const r = hash(sx + i, sy + j, f * 7 + 1);
          p.set(sx + i, sy + j, band ? 3 : r < 0.3 ? 0 : r < 0.65 ? 2 : 3);
        }
      }
      // knobs
      p.set(x + w - 3, y + 2, 0).set(x + w - 3, y + 4, 0);
      p.hline(x + w - 4, x + w - 2, y + 6, 2);
    }
    // rabbit ears on the top set
    p.line(10, 0, 8, -2, 1);
    p.set(9, 0, 1).set(14, 0, 1);
    return p;
  };
  def('disp_radioshock_l', [C.darkGrey, C.grey, C.white], [mk(0), mk(1), mk(2)], 4);
}

// RADIOSHOCK: walkie-talkies with blinking antenna LEDs.
{
  const walkie = [
    'A.....',
    'A.....',
    'A.....',
    'A.....',
    'BBBBB.',
    'BLLLBB',
    'BBBBBB',
    'BGGGBB',
    'BBBBB.',
    'BGGGBB',
    'BBBBB.',
    'BGGGBB',
    'BBBBB.',
    'BGGGB.',
    'BBBBB.',
  ];
  const mk = (f: number) => {
    const p = blank();
    const spots: [number, number][] = [[1, 4], [9, 2], [17, 5]];
    spots.forEach(([x, y], i) => {
      stamp(p, x, y, walkie, { A: 1, B: 1, L: 3, G: 2 });
      const on = (i + f) % 2 === 0;
      p.set(x, y - 1, on ? 3 : 1);
      if (on) p.set(x - 1, y - 2, 3).set(x + 1, y - 2, 3);
    });
    p.hline(0, 23, 19, 2);
    return p;
  };
  def('disp_radioshock_r', [C.darkGrey, C.grey, C.red], [mk(0), mk(1)], 20);
}

// CROOKSTONE: massage chair with rolling massage nodes (2 frames).
{
  const chair = R([
    '........................',
    '..11111.................',
    '.1222221................',
    '.12222221...............',
    '.11111111...............',
    '..1222221...............',
    '..12222221..............',
    '...1222221..............',
    '...12222221.............',
    '....12222211111111......',
    '....12222212223331......',
    '....12222212222221......',
    '....12222222222222111...',
    '....122222222222222221..',
    '.....11111111111122221..',
    '........1333331..12221..',
    '.........33333....12221.',
    '.........33333.....1331.',
    '.......333333333...1111.',
    '........................',
  ]);
  const mk = (f: number) => {
    const p = chair.clone();
    // massage rollers travel along the backrest
    const r = f === 0 ? [[4, 5], [5, 7], [6, 9]] : [[4, 6], [5, 8], [6, 10]];
    for (const [x, y] of r) p.set(x, y, 3).set(x + 1, y, 3);
    if (f === 1) {
      // vibration ticks
      p.set(0, 6, 3).set(0, 8, 3).set(23, 12, 3).set(23, 14, 3).set(21, 10, 3);
    } else {
      p.set(1, 7, 3).set(22, 13, 3);
    }
    return p;
  };
  def('disp_crookstone_l', [C.brown, C.orange, C.grey], [mk(0), mk(1)], 6);
}

// CROOKSTONE: gadgets on pedestals.
{
  const p = blank();
  // pedestals
  p.rect(1, 11, 5, 9, 1).hline(0, 6, 11, 1);
  p.rect(8, 15, 5, 5, 1).hline(7, 13, 15, 1);
  p.rect(15, 13, 8, 7, 1).hline(14, 23, 13, 1);
  // tower air purifier
  p.rect(2, 2, 3, 9, 2).set(2, 2, 0).set(4, 2, 0);
  for (let y = 4; y < 10; y += 2) p.set(3, y, 3);
  p.set(3, 3, 3);
  // headphones
  stamp(p, 7, 9, ['.2222.', '2....2', '2....2', '33..33', '33..33', '33..33'], { '2': 2, '3': 3 });
  // compact camera with flash and a big lens
  stamp(p, 15, 6, [
    '.222...3',
    '22222222',
    '22233322',
    '22333332',
    '22332332',
    '22333332',
    '22233322',
  ], { '2': 2, '3': 3 });
  p.set(21, 7, 3).set(22, 7, 3);
  def('disp_crookstone_r', [C.grey, C.blue, C.cyan], [p]);
}

// GAMESTONK: stacked consoles, controller and cartridges.
{
  const p = blank();
  // NES-style console: light top with a dark cartridge lid, dark front with ports and LED
  const consoleRows = [
    '222222222222',
    '211111112222',
    '222222222222',
    '111111111111',
    '131221111111',
    '111111111111',
  ];
  stamp(p, 0, 14, consoleRows, { '1': 1, '2': 2, '3': 3 });
  stamp(p, 0, 8, consoleRows, { '1': 1, '2': 2, '3': 3 });
  // controller on top with its cord
  stamp(p, 1, 5, ['111111111', '121111331', '111111111'], { '1': 1, '2': 2, '3': 3 });
  p.set(2, 4, 2).set(2, 6, 2).set(1, 5, 1);
  p.hline(10, 11, 6, 1).vline(11, 7, 7, 1);
  // cartridges: grey shells with ridged tops and red labels
  const cart = ['22222', '21212', '22222', '23332', '23332', '23332', '22222'];
  stamp(p, 13, 13, cart, { '2': 2, '3': 3, '1': 1 });
  stamp(p, 19, 13, cart, { '2': 2, '3': 3, '1': 1 });
  stamp(p, 16, 6, cart, { '2': 2, '3': 3, '1': 1 });
  def('disp_gamestonk_l', [C.darkGrey, C.grey, C.red], [p]);
}

// GAMESTONK: "TO THE MOON" rocket poster and a demo TV (2 frames).
{
  const mk = (f: number) => {
    const p = blank();
    // poster
    p.rect(0, 0, 13, 18, 1);
    p.frame(0, 0, 13, 18, 2);
    // moon
    p.disc(9, 3, 2, 2);
    p.set(10, 2, 1).set(10, 3, 1);
    // rocket blasting straight up
    stamp(p, 3, 3, [
      '...3...',
      '..333..',
      '..222..',
      '..212..',
      '..222..',
      '..222..',
      '..222..',
      '.32223.',
      '3322233',
      '33.3.33',
    ], { '1': 1, '2': 2, '3': 3 });
    if (f === 0) stamp(p, 5, 13, ['323', '.3.'], { '2': 2, '3': 3 });
    else stamp(p, 5, 13, ['232', '333', '.3.'], { '2': 2, '3': 3 });
    // stars
    const stars = f === 0 ? [[2, 2], [10, 9], [2, 11], [9, 13]] : [[3, 1], [11, 11], [1, 9], [10, 14]];
    for (const [x, y] of stars) p.set(x, y, 2);
    // tiny title bar
    p.hline(2, 10, 16, 3);
    // TV
    stamp(p, 14, 9, [
      '.2...2...',
      '..2.2....',
      '333333333',
      '322222233',
      '322222233',
      '322222223',
      '322222233',
      '322222233',
      '333333333',
      '.3.....3.',
    ], { '2': 2, '3': 3 });
    // game on screen
    p.hline(15, 21, 16, 1);
    if (f === 0) stamp(p, 16, 14, ['1.', '11'], { '1': 1 });
    else stamp(p, 18, 12, ['1.', '11'], { '1': 1 });
    p.set(20, 13, 1).set(21, 13, 1);
    return p;
  };
  def('disp_gamestonk_r', [C.darkBlue, C.white, C.red], [mk(0), mk(1)], 16);
}

// KGB TOYS: teddy bears in fur ushankas.
{
  const p = blank();
  // h = cream fur hat (and muzzle), f = golden fur, d = dark brown features
  const big = [
    '...hhhhh...',
    '..hhhhhhh..',
    '.hhhhdhhhh.',
    '.hhhhhhhhh.',
    'hhfffffffhh',
    'hhfdfffdfhh',
    'hhffhhhffhh',
    'hhfhhdhhfhh',
    '.h.fhhhf.h.',
    '...fffff...',
    '.fffffffff.',
    'fffhhhhhfff',
    'ff.hhhhh.ff',
    '...fhhhf...',
    '..fff.fff..',
    '..fff.fff..',
  ];
  const small = [
    '..hhh..',
    '.hhdhh.',
    'hhhhhhh',
    'hfffffh',
    'hfdfdfh',
    'h.hdh.h',
    '..fff..',
    '.fhhhf.',
    'ffhhhff',
    '.fffff.',
    '.ff.ff.',
  ];
  const lg = { h: 3, f: 2, d: 1 };
  stamp(p, 0, 9, small, lg);
  stamp(p, 17, 9, small, lg);
  // the big bear sits in front: clear a 1px gap around him so silhouettes separate
  const b = new Pix(W, H);
  stamp(b, 6, 4, big, lg);
  const ring = b.clone().outline(9);
  for (let i = 0; i < ring.data.length; i++) if (ring.data[i] === 9) p.data[i] = 0;
  p.blit(b, 0, 0);
  def('disp_kgb_l', [C.brown, C.gold, C.cream], [p]);
}

// KGB TOYS: tin robot and a toy rocket (2 frames).
{
  const mk = (f: number) => {
    const p = blank();
    stamp(p, 1, 1, [
      '....3....',
      '....1....',
      '.1111111.',
      '.1331331.',
      '.1111111.',
      '.1222221.',
      '....1....',
      '111111111',
      '1.12221.1',
      '1.12321.1',
      '2.12221.2',
      '..11111..',
      '..1...1..',
      '..1...1..',
      '..1...1..',
      '.11...11.',
      '.22...22.',
    ], { '1': 1, '2': 2, '3': 3 });
    if (f === 1) {
      p.set(5, 1, 2);
      p.set(3, 4, 2).set(4, 4, 2).set(6, 4, 2).set(7, 4, 2);
    }
    // rocket
    stamp(p, 14, 0, [
      '....2....',
      '...222...',
      '...111...',
      '..11111..',
      '..13331..',
      '..13331..',
      '..11111..',
      '..11211..',
      '..11211..',
      '..11211..',
      '.2111112.',
      '222111222',
      '22.111.22',
      '...222...',
    ], { '1': 1, '2': 2, '3': 3 });
    if (f === 0) stamp(p, 17, 14, ['333', '.3.', '.3.'], { '3': 3 });
    else stamp(p, 17, 14, ['323', '333', '3.3', '.3.'], { '2': 2, '3': 3 });
    p.hline(12, 23, 19, 1);
    return p;
  };
  def('disp_kgb_r', [C.grey, C.red, C.yellow], [mk(0), mk(1)], 12);
}

// BLOCKBLUSTER (closed): FOR LEASE sign.
{
  const p = blank();
  p.rect(1, 2, 22, 15, 2);
  p.frame(1, 2, 22, 15, 3);
  textC(p, 12, 4, 'FOR', 1);
  textC(p, 12, 10, 'LEASE', 1);
  p.rect(5, 17, 1, 3, 3).rect(18, 17, 1, 3, 3);
  // tape corners
  p.set(1, 2, 2).set(2, 3, 2).set(22, 2, 2).set(21, 3, 2);
  def('disp_blockbluster_l', [C.red, C.white, C.blue], [p]);
}

// BLOCKBLUSTER (closed): faded VHS action-movie poster.
def('disp_blockbluster_r', [C.darkBrown, C.darkGrey, C.cream], [
  R([
    '...333333333333333322...',
    '...333333333333333222...',
    '...222222222222222222...',
    '...332222222222222233...',
    '...333322222112222333...',
    '...333333332111333333...',
    '...333333333111333331...',
    '...333333311111333311...',
    '...333333111111133113...',
    '...333331131111131133...',
    '...333331131111133333...',
    '...333331131111133333...',
    '...333333311111333333...',
    '...333333311311333333...',
    '...333333311311333333...',
    '...333333111311133333...',
    '...111111111111111111...',
    '...131313113131313111...',
    '...111111111111111111...',
    '...333333333333333333...',
  ]),
]);

// SPENDER'S: two lava lamps under black light (3 frames).
{
  const lamp = (p: Pix, x: number, top: number, wMax: number, f: number, phase: number) => {
    // cap
    const cx = x + Math.floor(wMax / 2);
    const glassTop = top + 2, glassBot = 15;
    p.hline(cx - 1, cx, top, 2);
    p.hline(cx - 2, cx + 1, top + 1, 2);
    for (let y = glassTop; y <= glassBot; y++) {
      const t = (y - glassTop) / (glassBot - glassTop);
      const half = Math.round(1.5 + (wMax / 2 - 1.5) * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.85));
      p.hline(cx - half, cx + half - 1, y, 1);
    }
    // base
    p.hline(cx - 2, cx + 1, 16, 2);
    p.hline(cx - 3, cx + 2, 17, 2);
    p.hline(cx - 3, cx + 2, 18, 2);
    p.hline(cx - 4, cx + 3, 19, 2);
    // lava blobs
    const ph = (f + phase) % 3;
    const blobs: [number, number, number][][] = [
      [[cx - 1, 11, 1], [cx, 6, 1], [cx - 1, 3 + top, 0]],
      [[cx, 9, 1], [cx - 1, 4 + top, 1], [cx, 13, 0]],
      [[cx - 1, 7, 1], [cx, 12, 0], [cx - 1, 3 + top, 0]],
    ];
    for (const [bx, by, r] of blobs[ph]) {
      const shape = r ? ['.33.', '3333', '3333', '.33.'] : ['33', '33'];
      const ox = bx - (r ? 1 : 0), oy = by - (r ? 2 : 1);
      shape.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] === '3' && p.get(ox + i, oy + j) === 1) p.set(ox + i, oy + j, 3);
      });
    }
    for (let i = -3; i <= 3; i++) if (p.get(cx + i, 15) === 1) p.set(cx + i, 15, 3);
    for (let i = -2; i <= 1; i++) if (p.get(cx + i, 14) === 1) p.set(cx + i, 14, 3);
  };
  const mk = (f: number) => {
    const p = blank();
    lamp(p, 2, 0, 8, f, 0);
    lamp(p, 14, 3, 6, f, 1);
    return p;
  };
  def('disp_spenders_l', [C.purple, C.magenta, C.lime], [mk(0), mk(1), mk(2)], 14);
}

// SPENDER'S: plasma ball with crawling lightning (3 frames).
{
  const mk = (f: number) => {
    const p = blank();
    const cx = 11, cy = 8, R0 = 7;
    p.ring(cx, cy, R0, 1);
    // tendrils
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + f * 0.7 + (k % 2) * 0.3;
      let x = cx, y = cy;
      const steps = R0 - 1;
      let px = x, py = y;
      for (let s = 1; s <= steps; s++) {
        const jitter = (hash(k, s, f) - 0.5) * 0.9;
        x = cx + Math.cos(a + jitter * (s / steps)) * s;
        y = cy + Math.sin(a + jitter * (s / steps)) * s;
        p.line(Math.round(px), Math.round(py), Math.round(x), Math.round(y), 2);
        px = x;
        py = y;
      }
      p.set(Math.round(x), Math.round(y), 3);
    }
    p.disc(cx, cy, 1, 3);
    // base
    p.hline(cx - 3, cx + 3, 16, 1);
    p.hline(cx - 4, cx + 4, 17, 1);
    p.hline(cx - 5, cx + 5, 18, 1);
    p.hline(cx - 5, cx + 5, 19, 1);
    p.set(cx, 18, 3);
    return p;
  };
  def('disp_spenders_r', [C.purple, C.magenta, C.palePink], [mk(0), mk(1), mk(2)], 6);
}

// SAM BADDY: vinyl record and a stack of cassettes.
{
  const p = blank();
  p.disc(8, 9, 7, 1);
  p.ring(8, 9, 5, 0);
  p.ring(8, 9, 3, 0);
  p.disc(8, 9, 2, 2);
  p.set(8, 9, 0);
  p.set(4, 4, 3).set(5, 3, 3).set(3, 5, 3);
  const tape = ['333333333', '322222223', '321222123', '322222223', '331111133', '.3333333.'];
  stamp(p, 14, 14, tape, { '1': 1, '2': 2, '3': 3 });
  stamp(p, 15, 8, tape, { '1': 1, '2': 2, '3': 3 });
  stamp(p, 3, 17, ['111111111111', '.1........1.'], { '1': 1 });
  def('disp_sambaddy_l', [C.darkGrey, C.red, C.white], [p]);
}

// SAM BADDY: boombox with bouncing speakers (2 frames).
{
  const mk = (f: number) => {
    const p = blank();
    const y0 = 6 - f;
    // handle & antenna
    p.hline(6, 17, y0 - 2, 2).vline(6, y0 - 2, y0 - 1, 2).vline(17, y0 - 2, y0 - 1, 2);
    p.line(20, y0 - 1, 23, y0 - 5, 2);
    // body
    p.rect(0, y0, 24, 12, 2);
    p.hline(0, 23, y0 + 11, 1);
    // speakers
    const r = f === 0 ? 4 : 5;
    for (const sx of [5, 18]) {
      p.disc(sx, y0 + 6, 4, 1);
      p.ring(sx, y0 + 6, r === 4 ? 2 : 3, 2);
      p.set(sx, y0 + 6, 2);
    }
    // cassette deck & buttons
    p.rect(10, y0 + 4, 4, 4, 1);
    p.set(11, y0 + 5, 2).set(12, y0 + 5, 2);
    for (let i = 0; i < 4; i++) p.set(10 + i, y0 + 1, i % 2 ? 3 : 1);
    p.set(11, y0 + 9, 3).set(12, y0 + 9, 3);
    // music notes
    const n = f === 0 ? [[2, 1], [20, 0]] : [[1, 0], [21, 2]];
    for (const [nx, ny] of n) stamp(p, nx, ny, ['.33', '.3.', '33.'], { '3': 3 });
    // feet
    p.set(2, 19, 1).set(3, 19, 1).set(20, 19, 1).set(21, 19, 1);
    return p;
  };
  def('disp_sambaddy_r', [C.darkGrey, C.grey, C.red], [mk(0), mk(1)], 10);
}

// SHARPER IMAGINE: robot vacuum cruising a little dais (2 frames).
{
  const mk = (f: number) => {
    const p = blank();
    // dais
    p.rect(1, 17, 22, 3, 1);
    p.hline(1, 22, 17, 2);
    const x = 11 + (f === 0 ? -2 : 2);
    ell(p, x, 14, 7, 2.5, 1);
    ell(p, x, 12.5, 7, 2.5, 2);
    ell(p, x, 12.5, 2, 0.8, 1);
    p.set(x, 12, f === 0 ? 3 : 2);
    p.set(x + 4, 13, 3);
    // dust bits about to be eaten
    const dust = f === 0 ? [[20, 15], [22, 14]] : [[3, 15]];
    for (const [dx, dy] of dust) p.set(dx, dy, 2);
    // motion streaks
    if (f === 0) p.hline(0, 2, 12, 3).hline(1, 2, 14, 3);
    else p.hline(21, 23, 12, 3).hline(21, 22, 14, 3);
    return p;
  };
  def('disp_sharper_l', [C.darkGrey, C.grey, C.cyan], [mk(0), mk(1)], 20);
}

// SHARPER IMAGINE: pulsing glow orb (3 frames).
{
  const mk = (f: number) => {
    const p = blank();
    const cx = 12, cy = 8;
    const glow = 6 + f;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (Math.abs(d - glow) < 0.5 && (x + y) % 2 === 0) p.set(x, y, 1);
      }
    p.disc(cx, cy, 4, 2);
    p.disc(cx, cy, f === 1 ? 3 : 2, 3);
    p.set(cx - 2, cy - 2, 3);
    // pedestal
    p.rect(9, 14, 7, 1, 2);
    p.rect(10, 15, 5, 4, 1);
    p.rect(8, 19, 9, 1, 1);
    return p;
  };
  def('disp_sharper_r', [C.blue, C.lightBlue, C.paleBlue], [mk(0), mk(1), mk(2)], 10);
}

// HOT SPY ON A STICK: lemonade tub with a plunger pumping (3 frames).
{
  const mk = (f: number) => {
    const p = blank();
    const top = 9;
    // tub glass
    p.rect(2, top, 20, 9, 1);
    p.vline(2, top - 1, 17, 3).vline(21, top - 1, 17, 3).hline(2, 21, 18, 3);
    p.hline(3, 20, top, 3);
    // lemon slices
    const slices = [[5, 12], [17, 12], [7, 15], [16, 15]];
    slices.forEach(([x, y], i) => {
      const yy = y + ((f + i) % 3 === 0 ? 1 : 0) - 1;
      stamp(p, x - 1, yy, ['.33.', '3113', '3113', '.33.'], { '1': 1, '3': 3 });
    });
    // plunger
    const hy = [1, 3, 5][f];
    p.vline(11, hy + 1, 15, 3).vline(12, hy + 1, 15, 3);
    p.hline(7, 16, hy, 2).hline(7, 16, hy - 1 < 0 ? hy : hy - 1, 2);
    p.hline(8, 15, 16, 3);
    // splash
    if (f === 2) p.set(9, top - 1, 1).set(14, top - 2, 1).set(7, top - 2, 1);
    // striped counter
    for (let x = 0; x < W; x++) p.set(x, 19, (x >> 1) % 2 ? 2 : 1);
    return p;
  };
  def('disp_hotspy_l', [C.yellow, C.red, C.white], [mk(0), mk(1), mk(2)], 8);
}

// HOT SPY ON A STICK: corn dogs fanned in a holder.
{
  // corn dogs stacked on a tray, plus a giant upright corn dog on its stick
  const p = blank();
  const dog = ['.2222222....', '222222223333', '.1111111....'];
  const rows: [number, number][] = [[2, 6], [4, 9], [1, 12], [3, 15]];
  for (const [x, y] of rows) stamp(p, x, y, dog, { '1': 1, '2': 2, '3': 3 });
  // tray
  p.hline(0, 16, 18, 1).hline(1, 15, 19, 1);
  p.set(0, 17, 1).set(16, 17, 1);
  // giant upright corn dog
  stamp(p, 18, 0, [
    '.222.',
    '22222',
    '22222',
    '22222',
    '12222',
    '12222',
    '12222',
    '12222',
    '12222',
    '11222',
    '.111.',
    '..3..',
    '..3..',
    '..3..',
    '..3..',
    '..3..',
    '..3..',
    '.111.',
    '11111',
  ], { '1': 1, '2': 2, '3': 3 });
  def('disp_hotspy_r', [C.orange, C.lightOrange, C.cream], [p]);
}

// CIRCUIT PITY (closed): dead TVs behind a half-down shutter.
function shutter(p: Pix, bottom: number): void {
  for (let y = 0; y <= bottom; y++) p.hline(0, 23, y, y % 2 === 0 ? 2 : 1);
  p.hline(0, 23, bottom + 1, 1);
  p.rect(10, bottom + 1, 4, 1, 2);
}
{
  const p = blank();
  // TVs
  const tv = (x: number, y: number, w: number, h: number) => {
    p.rect(x, y, w, h, 1);
    p.rect(x + 1, y + 1, w - 4, h - 2, 3);
    p.set(x + w - 2, y + 2, 2).set(x + w - 2, y + 4, 2);
    p.set(x + 2, y + 2, 2);
  };
  tv(1, 6, 12, 8);
  tv(13, 9, 10, 7);
  tv(3, 14, 8, 6);
  p.hline(12, 23, 16, 1).hline(13, 22, 17, 1);
  shutter(p, 8);
  def('disp_circuitpity_l', [C.darkGrey, C.grey, C.slate], [p]);
}
{
  const p = blank();
  const tv = (x: number, y: number, w: number, h: number) => {
    p.rect(x, y, w, h, 1);
    p.rect(x + 1, y + 1, w - 4, h - 2, 3);
    p.set(x + w - 2, y + 2, 2).set(x + w - 2, y + 4, 2);
  };
  tv(0, 9, 10, 8);
  tv(9, 7, 14, 12);
  // crack
  poly(p, [[14, 12], [16, 10], [15, 8]], 2);
  poly(p, [[14, 12], [12, 14], [11, 17]], 2);
  poly(p, [[14, 12], [18, 13], [19, 16]], 2);
  p.set(17, 10, 2);
  p.hline(0, 23, 19, 1);
  shutter(p, 9);
  def('disp_circuitpity_r', [C.darkGrey, C.grey, C.slate], [p]);
}

// FOOT LOCKPICKER: a wall of sneakers on shelves.
{
  const p = blank();
  const shoe = ['ww.....', 'wwr....', 'wwwrw..', 'wrrwwww', 'kkkkkkk'];
  for (const sy of [1, 7, 13]) {
    for (let i = 0; i < 3; i++) {
      const x = 1 + i * 8;
      const alt = (i + sy) % 2 === 0;
      stamp(p, x, sy, shoe, { w: alt ? 2 : 3, r: alt ? 3 : 2, k: 1 });
    }
    p.hline(0, 23, sy + 5, 1);
  }
  def('disp_footlock_l', [C.darkGrey, C.white, C.red], [p]);
}

// FOOT LOCKPICKER: basketballs and a hanging jersey.
{
  const p = blank();
  stamp(p, 1, 0, [
    '....1111....',
    '...1....1...',
    '..33.11.33..',
    '.333....333.',
    '33333..33333',
    '.3333333333.',
    '..33333333..',
    '..33333333..',
    '..33333333..',
    '..33333333..',
    '..33333333..',
    '..33333333..',
    '..11111111..',
  ], { '1': 1, '3': 3 });
  text(p, 4, 5, '23', 2);
  const ballArt = [
    '..111..',
    '.12121.',
    '1221221',
    '1111111',
    '1221221',
    '.12121.',
    '..111..',
  ];
  const ball = (x: number, y: number) => stamp(p, x, y, ballArt, { '1': 1, '2': 2 });
  ball(13, 13);
  ball(20, 13);
  ball(16, 7);
  ball(4, 13);
  def('disp_footlock_r', [C.brown, C.orange, C.white], [p]);
}

// BORDERLINE BOOKS (closed): CLOSING SALE banners.
{
  const p = blank();
  p.rect(0, 1, 24, 7, 1);
  text(p, 0, 2, 'CLOSING', 2);
  p.rect(3, 10, 18, 7, 3);
  textC(p, 12, 11, 'SALE', 1);
  // strings
  p.vline(0, 0, 0, 2).vline(23, 0, 0, 2);
  p.vline(4, 8, 9, 2).vline(19, 8, 9, 2);
  def('disp_borderline_l', [C.red, C.white, C.yellow], [p]);
}

// BORDERLINE BOOKS (closed): stacks of books.
{
  const p = blank();
  const flat = (x: number, y: number, w: number, c: number) => {
    p.rect(x, y, w, 2, c);
    p.vline(x + w - 1, y, y + 1, 3);
    p.set(x + 1, y, 3);
  };
  const stack: [number, number, number][] = [
    [1, 9, 1], [2, 7, 2], [1, 8, 1], [2, 9, 2], [1, 10, 1], [2, 8, 2],
  ];
  let y = 18;
  for (const [x, w, c] of stack) {
    flat(x, y, w, c);
    y -= 2;
  }
  // upright books on the right
  const up: [number, number, number][] = [[12, 10, 1], [14, 12, 2], [16, 9, 1], [18, 11, 2], [20, 10, 1]];
  for (const [x, h, c] of up) {
    p.rect(x, 20 - h, 2, h, c);
    p.hline(x, x + 1, 20 - h + 2, 3);
  }
  // one leaning
  poly(p, [[22, 19], [23, 11]], 2, 1);
  p.hline(11, 23, 19, 1);
  def('disp_borderline_r', [C.red, C.teal, C.cream], [p]);
}

export const PROP_SPRITES: Record<string, Sprite> = out;
