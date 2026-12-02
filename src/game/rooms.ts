/**
 * Store room templates. Each room is a grid of 16 px tiles of ANY size (all are 16x11 for now;
 * big anchor stores can come later). Row 0 and column 0 are the back walls in the isometric view.
 *
 * Legend:
 *  #  wall                 .  floor               d  door (bottom wall, walkable)
 *  F  searchable fixture   R  fitting room (searchable; may hide a changing spy)
 *  T  toy shelf (searchable, shootable: releases wind-up toys)
 *  C  counter (solid)      D  decor (solid)       V  demo TV (solid decor)
 *  L  listening booth (floor; plays SIDE B)       P  pedestal (cave item)   K  clerk spot (floor)
 *  S  spy guard spawn (floor)                     B  security bot spawn (floor)
 */
import type { StoreId } from './layout';

export const TILE = 16;

export const ROOM_TEMPLATES: Partial<Record<StoreId, readonly string[]>> = {
  f12: [
    '################',
    '#RR.RR....FF..F#',
    '#.............F#',
    '#..FF....FF....#',
    '#..FF....FF..S.#',
    '#........S.....#',
    '#F....D.....FF.#',
    '#F..........FF.#',
    '#..CC..........#',
    '#..CC..........#',
    '#######dd#######',
  ],
  radioshock: [
    '################',
    '#FFFF..FFFF..FF#',
    '#..............#',
    '#.FF..FF..FF...#',
    '#.FF..FF..FF.B.#',
    '#..............#',
    '#S.....CCCC....#',
    '#..............#',
    '#FF..........FF#',
    '#F............F#',
    '#######dd#######',
  ],
  kgb: [
    '################',
    '#TTT..FFF..TTT.#',
    '#..............#',
    '#.F..T....T..F.#',
    '#.F..T.S..T..F.#',
    '#..............#',
    '#..FF.....S.FF.#',
    '#..............#',
    '#.D..CC....D...#',
    '#..............#',
    '#######dd#######',
  ],
  sambaddy: [
    '################',
    '#FFF.FFF.FFF.LL#',
    '#............LL#',
    '#.F.F.F.F.F....#',
    '#.F.F.F.F.F..S.#',
    '#..............#',
    '#..FFF...FFF...#',
    '#........B.....#',
    '#CC............#',
    '#CC............#',
    '#######dd#######',
  ],
  hotspy: [
    '################',
    '#FFF.CCCCCC.FFF#',
    '#..............#',
    '#..............#',
    '#.FF..D..D..FF.#',
    '#.FF........FF.#',
    '#......S.......#',
    '#.D..D....D..D.#',
    '#F............F#',
    '#F............F#',
    '#######dd#######',
  ],
  footlock: [
    '################',
    '#FFFFF....FFFFF#',
    '#..............#',
    '#.FF.FF..FF.FF.#',
    '#..............#',
    '#.S..........S.#',
    '#.FF.FF..FF.FF.#',
    '#..............#',
    '#CCC.........D.#',
    '#..............#',
    '#######dd#######',
  ],
  crookstone: [
    '################',
    '#FF..FFFF..FF..#',
    '#..............#',
    '#.D...FF...D...#',
    '#.....FF.......#',
    '#.F.........F..#',
    '#.F...S.....F..#',
    '#..............#',
    '#..CCC....FF...#',
    '#..............#',
    '#######dd#######',
  ],
  sharper: [
    '################',
    '#..FF..FF..FF..#',
    '#..............#',
    '#F....D..D....F#',
    '#F............F#',
    '#.....FFFF.....#',
    '#.....FFFF..B..#',
    '#..............#',
    '#.CC........CC.#',
    '#..............#',
    '#######dd#######',
  ],
  spenders: [
    '################',
    '#F.F.F.FF.F.F.F#',
    '#..............#',
    '#..FF......FF..#',
    '#..FF..D...FF..#',
    '#..............#',
    '#.F..S.....F...#',
    '#.F.........F..#',
    '#....CCCC......#',
    '#..............#',
    '#######dd#######',
  ],
  gamestonk: [
    '################',
    '#FFF..V.K.V..FF#',
    '#..............#',
    '#.......P......#',
    '#.FF........FF.#',
    '#.FF........FF.#',
    '#......S.......#',
    '#..............#',
    '#FF..CC....CC.F#',
    '#..............#',
    '#######dd#######',
  ],
};

export const SOLID = new Set(['#', 'F', 'R', 'T', 'C', 'D', 'V']);
export const SEARCHABLE = new Set(['F', 'R', 'T']);

export function isSolidChar(ch: string | undefined): boolean {
  return ch === undefined || SOLID.has(ch);
}

export interface ParsedRoom {
  w: number;
  h: number;
  grid: string[];
  fixtures: { tx: number; ty: number; kind: 'F' | 'R' | 'T' }[];
  spies: { tx: number; ty: number }[];
  bots: { tx: number; ty: number }[];
  door: { tx: number; ty: number }[];
}

export function parseRoom(rows: readonly string[]): ParsedRoom {
  const h = rows.length;
  const w = rows[0].length;
  const fixtures: ParsedRoom['fixtures'] = [];
  const spies: ParsedRoom['spies'] = [];
  const bots: ParsedRoom['bots'] = [];
  const door: ParsedRoom['door'] = [];
  const grid = rows.map((r, ty) =>
    r
      .split('')
      .map((ch, tx) => {
        if (SEARCHABLE.has(ch)) fixtures.push({ tx, ty, kind: ch as 'F' | 'R' | 'T' });
        if (ch === 'S') { spies.push({ tx, ty }); return '.'; }
        if (ch === 'B') { bots.push({ tx, ty }); return '.'; }
        if (ch === 'd') door.push({ tx, ty });
        return ch;
      })
      .join(''),
  );
  return { w, h, grid, fixtures, spies, bots, door };
}

/** Flood fill from the door over walkable tiles; returns the set of reachable "tx,ty". */
export function reachable(room: ParsedRoom): Set<string> {
  const seen = new Set<string>();
  const q = room.door.map((d) => [d.tx, d.ty]);
  for (const [x, y] of q) seen.add(`${x},${y}`);
  while (q.length) {
    const [x, y] = q.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      const ch = room.grid[ny]?.[nx];
      if (ch === undefined || isSolidChar(ch) || seen.has(`${nx},${ny}`)) continue;
      seen.add(`${nx},${ny}`);
      q.push([nx, ny]);
    }
  }
  return seen;
}
