/**
 * Hand-designed store layouts. Any room size works; the view has a camera.
 *   #  wall          .  floor         D  door (bottom wall)
 *   F  main fixture (search)          G  second fixture (search)
 *   R  fitting room (search)          T  toy shelf (search / shoot)
 *   C  counter (solid)                X  decor (solid)
 *   L  listening booth pad (walk on it)
 */
import type { Theme } from '../mall/layout';
import type { FixtureType, StoreId } from '../types';

export const TILE = 16;

export interface GuardSpawn {
  kind: 'spy' | 'bot';
  /** Tile coordinates. */
  x: number;
  y: number;
  axis?: 'h' | 'v';
}

export interface RoomTemplate {
  id: StoreId;
  theme: Theme;
  rows: readonly string[];
  guards: readonly GuardSpawn[];
}

export const ROOMS: Partial<Record<StoreId, RoomTemplate>> = {
  forever12: {
    id: 'forever12',
    theme: 'fashion',
    rows: [
      '################',
      '#R.R........X.X#',
      '#..............#',
      '#..FF......FF..#',
      '#..............#',
      '#X....XXXX....X#',
      '#..............#',
      '#.G..........G.#',
      '#..........CCC.#',
      '#X.............#',
      '#######DD#######',
    ],
    guards: [{ kind: 'spy', x: 7, y: 2 }, { kind: 'spy', x: 12, y: 6 }],
  },
  radioshock: {
    id: 'radioshock',
    theme: 'electronics',
    rows: [
      '################',
      '#FF..XXXX...FF.#',
      '#..............#',
      '#..............#',
      '#..CCC....CCC..#',
      '#..............#',
      '#.G....XX....G.#',
      '#..............#',
      '#.G..........F.#',
      '#..............#',
      '#######DD#######',
    ],
    guards: [{ kind: 'spy', x: 7, y: 3 }, { kind: 'bot', x: 4, y: 7, axis: 'h' }],
  },
  kgbtoys: {
    id: 'kgbtoys',
    theme: 'toys',
    rows: [
      '################',
      '#X.TT......T..X#',
      '#..............#',
      '#..F........F..#',
      '#....X....X....#',
      '#..............#',
      '#..T........G..#',
      '#..............#',
      '#.F............#',
      '#X............X#',
      '#######DD#######',
    ],
    guards: [{ kind: 'spy', x: 8, y: 2 }, { kind: 'spy', x: 11, y: 7 }],
  },
  hotspy: {
    id: 'hotspy',
    theme: 'food',
    rows: [
      '################',
      '#FF.CCCCCCCC.FF#',
      '#..............#',
      '#..G...X....G..#',
      '#..............#',
      '#...X......X...#',
      '#..............#',
      '#..G........G..#',
      '#..............#',
      '#X............X#',
      '#######DD#######',
    ],
    guards: [{ kind: 'spy', x: 5, y: 2 }, { kind: 'spy', x: 10, y: 5 }],
  },
  footlockpicker: {
    id: 'footlockpicker',
    theme: 'sports',
    rows: [
      '################',
      '#FFF........FFF#',
      '#..............#',
      '#..CC......CC..#',
      '#..............#',
      '#.....G..G.....#',
      '#..............#',
      '#..CC......CC..#',
      '#..............#',
      '#X....G.......X#',
      '#######DD#######',
    ],
    guards: [{ kind: 'spy', x: 7, y: 2 }, { kind: 'bot', x: 12, y: 6, axis: 'h' }],
  },
  sambaddy: {
    id: 'sambaddy',
    theme: 'music',
    rows: [
      '################',
      '#X.F......F...X#',
      '#..............#',
      '#..FF......FF..#',
      '#..............#',
      '#.G...XXXX...G.#',
      '#..............#',
      '#..FF.......XXX#',
      '#...........XL.#',
      '#X.............#',
      '#######DD#######',
    ],
    guards: [{ kind: 'spy', x: 7, y: 2 }, { kind: 'spy', x: 6, y: 7 }],
  },
  crookstone: {
    id: 'crookstone',
    theme: 'gadgets',
    rows: [
      '################',
      '#G..G..X...G.G.#',
      '#..............#',
      '#....F....F....#',
      '#..............#',
      '#.X....CC....X.#',
      '#..............#',
      '#..F........F..#',
      '#..............#',
      '#X............X#',
      '#######DD#######',
    ],
    guards: [{ kind: 'spy', x: 7, y: 2 }, { kind: 'bot', x: 4, y: 6, axis: 'h' }],
  },
  sharper: {
    id: 'sharper',
    theme: 'gadgets',
    rows: [
      '################',
      '#X.F.F....F.F.X#',
      '#..............#',
      '#..CC......CC..#',
      '#..............#',
      '#..G...GG...G..#',
      '#..............#',
      '#..CC......CC..#',
      '#......F.......#',
      '#..............#',
      '#######DD#######',
    ],
    guards: [{ kind: 'bot', x: 2, y: 4, axis: 'h' }, { kind: 'bot', x: 13, y: 6, axis: 'h' }],
  },
  spenders: {
    id: 'spenders',
    theme: 'novelty',
    rows: [
      '################',
      '#FF...X..X...FF#',
      '#..............#',
      '#..X........X..#',
      '#....GG..GG....#',
      '#..............#',
      '#..X........X..#',
      '#..............#',
      '#..G........G..#',
      '#..............#',
      '#######DD#######',
    ],
    guards: [{ kind: 'spy', x: 7, y: 2 }, { kind: 'spy', x: 8, y: 6 }],
  },
  gamestonk: {
    id: 'gamestonk',
    theme: 'games',
    rows: [
      '################',
      '#FF..........FF#',
      '#..............#',
      '#..............#',
      '#..............#',
      '#G............G#',
      '#..CC......CC..#',
      '#..............#',
      '#..F........F..#',
      '#X............X#',
      '#######DD#######',
    ],
    guards: [{ kind: 'spy', x: 2, y: 7 }, { kind: 'spy', x: 13, y: 7 }],
  },
};

/** GameStonk cave scene props, in room pixels. */
export const EGG = {
  clerk: { x: 128, y: 44 },
  tvs: [{ tx: 5, ty: 2 }, { tx: 10, ty: 2 }] as const,
  clerkTiles: [{ tx: 7, ty: 2 }, { tx: 8, ty: 2 }] as const,
  pedestal: { x: 128, y: 76 },
};

export function roomSize(t: RoomTemplate): { w: number; h: number } {
  return { w: t.rows[0]!.length, h: t.rows.length };
}

export function tileAt(t: RoomTemplate, tx: number, ty: number): string {
  const row = t.rows[ty];
  if (row === undefined || tx < 0 || tx >= row.length) return '#';
  return row[tx]!;
}

export function isSolidTile(ch: string): boolean {
  return ch === '#' || ch === 'F' || ch === 'G' || ch === 'R' || ch === 'T' || ch === 'C' || ch === 'X';
}

const FIXTURE_TYPES: Record<string, FixtureType> = {
  F: 'primary', G: 'secondary', R: 'fitting', T: 'toyshelf',
};

export function fixtureSpots(t: RoomTemplate): { tx: number; ty: number; type: FixtureType }[] {
  const out: { tx: number; ty: number; type: FixtureType }[] = [];
  t.rows.forEach((row, ty) => {
    for (let tx = 0; tx < row.length; tx++) {
      const type = FIXTURE_TYPES[row[tx]!];
      if (type) out.push({ tx, ty, type });
    }
  });
  return out;
}

/** Tiles the agent can reach from the door, as "tx,ty" keys. */
export function reachableTiles(t: RoomTemplate): Set<string> {
  const { w, h } = roomSize(t);
  const start: [number, number][] = [];
  for (let tx = 0; tx < w; tx++) if (tileAt(t, tx, h - 1) === 'D') start.push([tx, h - 1]);
  const seen = new Set(start.map(([x, y]) => x + ',' + y));
  const queue = [...start];
  while (queue.length) {
    const [x, y] = queue.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      const key = nx + ',' + ny;
      if (seen.has(key) || ny >= h || isSolidTile(tileAt(t, nx, ny))) continue;
      seen.add(key);
      queue.push([nx, ny]);
    }
  }
  return seen;
}

/** Problems with a template; an empty list means it is playable. */
export function validateRoom(t: RoomTemplate): string[] {
  const errors: string[] = [];
  const { w, h } = roomSize(t);
  if (t.rows.some((r) => r.length !== w)) errors.push('rows differ in width');
  const doors: number[] = [];
  for (let tx = 0; tx < w; tx++) {
    if (tileAt(t, tx, 0) !== '#') errors.push('open top wall at ' + tx);
    const bottom = tileAt(t, tx, h - 1);
    if (bottom === 'D') doors.push(tx);
    else if (bottom !== '#') errors.push('open bottom wall at ' + tx);
  }
  for (let ty = 0; ty < h; ty++) {
    if (tileAt(t, 0, ty) !== '#' || tileAt(t, w - 1, ty) !== '#') errors.push('open side wall at row ' + ty);
  }
  if (doors.join() !== [w / 2 - 1, w / 2].join()) errors.push('door is not at the bottom centre');
  const reach = reachableTiles(t);
  const spots = fixtureSpots(t);
  if (spots.length < 5) errors.push('too few searchable fixtures');
  for (const s of spots) {
    const touchable = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => reach.has(s.tx + dx! + ',' + (s.ty + dy!)));
    if (!touchable) errors.push(`fixture at ${s.tx},${s.ty} is unreachable`);
  }
  if (t.guards.length < 1 || t.guards.length > 3) errors.push('need 1 to 3 guards');
  for (const g of t.guards) {
    if (!reach.has(g.x + ',' + g.y)) errors.push(`guard at ${g.x},${g.y} is not on reachable floor`);
    if (Math.abs(g.x - w / 2) + Math.abs(g.y - (h - 1)) < 4) errors.push('guard spawns too close to the door');
  }
  return errors;
}
