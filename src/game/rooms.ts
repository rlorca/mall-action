import type { StoreId } from './layout';

/**
 * Store room templates. Any size works (the camera follows); every room is one 16x11 screen for now.
 *   # wall   . floor   D door   F fixture   X fitting room   T toy shelf   C counter   d decor   M demo TV
 *   L listening booth   K clerk   P pedestal   S spy   H bot patrolling sideways   V bot patrolling up and down
 */
export const TILE = 16;
export const SEARCHABLE = 'FXT';
export const ROOMS: Partial<Record<StoreId, readonly string[]>> = {
  forever12: [
    '################',
    '#XX.F..CC..F.XX#',
    '#..............#',
    '#.F.FF.S..FF.F.#',
    '#.F..........F.#',
    '#........S.....#',
    '#.F.FF....FF.F.#',
    '#.F..........F.#',
    '#..............#',
    '#d............d#',
    '#######DD#######',
  ],
  radioshock: [
    '################',
    '#FFF.CCCC.FFFF.#',
    '#..............#',
    '#.F..F.FF.F..F.#',
    '#.F..F....F..F.#',
    '#.S..F.FF.F....#',
    '#......H.......#',
    '#.FF..F..F..FF.#',
    '#..............#',
    '#d............d#',
    '#######DD#######',
  ],
  crookstone: [
    '################',
    '#F.F.F.CC.F.F.F#',
    '#..............#',
    '#...F......F...#',
    '#.S....FF......#',
    '#...F......F...#',
    '#..............#',
    '#.F..F....F..F.#',
    '#..............#',
    '#d............d#',
    '#######DD#######',
  ],
  gamestonk: [
    '################',
    '#FF..M.K.M...FF#',
    '#..............#',
    '#F.....P......F#',
    '#..............#',
    '#.F.FF....FF.F.#',
    '#.F....S.....F.#',
    '#....F....F....#',
    '#.F..........F.#',
    '#d............d#',
    '#######DD#######',
  ],
  kgb: [
    '################',
    '#TTT..CCCC..TTT#',
    '#..............#',
    '#..TT.S..S.TT..#',
    '#..............#',
    '#.F...FFFF...F.#',
    '#.F..........F.#',
    '#....F....F....#',
    '#.F..........F.#',
    '#d............d#',
    '#######DD#######',
  ],
  spenders: [
    '################',
    '#FF.FF.CC.FF.FF#',
    '#..............#',
    '#.F..........F.#',
    '#.F..F.FF.F..F.#',
    '#....F.S..F....#',
    '#..............#',
    '#.F..F....F..F.#',
    '#..............#',
    '#d............d#',
    '#######DD#######',
  ],
  sambaddy: [
    '################',
    '#LL.FFFCCFFF..F#',
    '#LL...........F#',
    '#....S........F#',
    '#.FF.FF..FF.FF.#',
    '#..............#',
    '#.FF.FF..FF.FF.#',
    '#.........S....#',
    '#..............#',
    '#d............d#',
    '#######DD#######',
  ],
  imagine: [
    '################',
    '#FF.CC.FF.CC.FF#',
    '#..............#',
    '#.F....H.....F.#',
    '#...F.F..F.F...#',
    '#.F..........F.#',
    '#...F.F..F.F...#',
    '#..............#',
    '#..F........F..#',
    '#d............d#',
    '#######DD#######',
  ],
  hotspy: [
    '################',
    '#FF.FFCCCCFF.FF#',
    '#..............#',
    '#.....S........#',
    '#.F.F.F..F.F.F.#',
    '#..............#',
    '#.F.F.F..F.F.F.#',
    '#..........S...#',
    '#.F..........F.#',
    '#d............d#',
    '#######DD#######',
  ],
  lockpicker: [
    '################',
    '#FFFFF.CC.FFFFF#',
    '#..............#',
    '#..S........S..#',
    '#.FF.FF..FF.FF.#',
    '#..............#',
    '#......H.......#',
    '#.FF.FF..FF.FF.#',
    '#..............#',
    '#d............d#',
    '#######DD#######',
  ],
};

export interface Fixture { tx: number; ty: number; kind: 'F' | 'X' | 'T' }
export interface Room {
  cols: number;
  rows: number;
  tiles: readonly string[];
  fixtures: Fixture[];
  guards: { tx: number; ty: number; kind: 'spy' | 'bot'; axis: 'h' | 'v' }[];
  /** Pixel position of the middle of the doorway's inner edge. */
  doorX: number;
  clerk: { tx: number; ty: number } | null;
  pedestal: { tx: number; ty: number } | null;
}
export function parseRoom(tiles: readonly string[]): Room {
  const cols = tiles[0]!.length;
  const room: Room = { cols, rows: tiles.length, tiles, fixtures: [], guards: [], doorX: 0, clerk: null, pedestal: null };
  const doors: number[] = [];
  tiles.forEach((row, ty) => {
    if (row.length !== cols) throw new Error(`room row ${ty} is ${row.length} wide, expected ${cols}`);
    [...row].forEach((ch, tx) => {
      if (SEARCHABLE.includes(ch)) room.fixtures.push({ tx, ty, kind: ch as Fixture['kind'] });
      else if (ch === 'S') room.guards.push({ tx, ty, kind: 'spy', axis: 'h' });
      else if (ch === 'H' || ch === 'V') room.guards.push({ tx, ty, kind: 'bot', axis: ch === 'H' ? 'h' : 'v' });
      else if (ch === 'D') doors.push(tx);
      else if (ch === 'K') room.clerk = { tx, ty };
      else if (ch === 'P') room.pedestal = { tx, ty };
      else if (!'#.CdLM'.includes(ch)) throw new Error('unknown room tile ' + ch);
    });
  });
  if (!doors.length) throw new Error('room has no door');
  room.doorX = ((doors[0]! + doors[doors.length - 1]! + 1) / 2) * TILE;
  return room;
}
export const isSolid = (ch: string): boolean => '#FXTCdMK'.includes(ch);
/** Floor tiles that can be walked to from the door. */
export function walkable(room: Room): Set<number> {
  const seen = new Set<number>();
  const todo: [number, number][] = [];
  const add = (x: number, y: number): void => {
    const ch = room.tiles[y]?.[x];
    if (ch === undefined || isSolid(ch) || seen.has(y * room.cols + x)) return;
    seen.add(y * room.cols + x);
    todo.push([x, y]);
  };
  room.tiles.forEach((r, y) => [...r].forEach((ch, x) => ch === 'D' && add(x, y)));
  while (todo.length) {
    const [x, y] = todo.pop()!;
    add(x + 1, y);
    add(x - 1, y);
    add(x, y + 1);
    add(x, y - 1);
  }
  return seen;
}
