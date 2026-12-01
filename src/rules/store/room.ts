// Rooms are built from authored templates of any size. Every solid cell is one
// world unit square and matches what is drawn there.
import { BODY_HALF } from '../../core/constants';
import type { Cell, StoreRoomDef } from '../../data/stores';
import type { FixtureKind } from '../types';

export interface Room {
  def: StoreRoomDef;
  w: number;
  d: number;
  /** Row-major layout characters. */
  tiles: string[];
  fixtures: Array<{ cell: Cell; kind: FixtureKind }>;
  spyStarts: Cell[];
  /** The doorway spans these x coordinates on the near wall. */
  door: [number, number];
}

const SOLID = new Set(['#', 'C', 'D', '1', '2', 'F', 'Y', 'V']);
const SEARCHABLE = new Set(['1', '2', 'F', 'Y']);

export function buildRoom(def: StoreRoomDef): Room {
  const d = def.layout.length;
  const w = def.layout[0].length;
  const fixtures: Room['fixtures'] = [];
  const spyStarts: Cell[] = [];
  def.layout.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (SEARCHABLE.has(ch)) fixtures.push({ cell: [c, r], kind: ch as FixtureKind });
      if (ch === 'g') spyStarts.push([c, r]);
    }
  });
  const mid = Math.floor(w / 2);
  return { def, w, d, tiles: def.layout.slice(), fixtures, spyStarts, door: [mid - 1, mid + 1] };
}

export const tileAt = (room: Room, c: number, r: number): string =>
  r < 0 || r >= room.d || c < 0 || c >= room.w ? '#' : room.tiles[r][c];

export const isSolid = (room: Room, c: number, r: number): boolean => SOLID.has(tileAt(room, c, r));

export const isDoorCell = (room: Room, c: number, r: number): boolean =>
  r === room.d - 1 && c >= room.door[0] && c < room.door[1];

/** Can a square body of the given half-size stand at (x, z)? */
export function boxFree(room: Room, x: number, z: number, half = BODY_HALF): boolean {
  const e = 1e-6;
  if (x - half < -e || x + half > room.w + e || z - half < -e) return false;
  if (z + half > room.d + e) {
    // Only the doorway lets the body past the near wall.
    if (x - half < room.door[0] - e || x + half > room.door[1] + e || z + half > room.d + 0.65) return false;
  }
  for (let r = Math.floor(z - half + e); r <= Math.floor(z + half - e); r++) {
    for (let c = Math.floor(x - half + e); c <= Math.floor(x + half - e); c++) {
      if (r >= room.d) continue;
      if (isSolid(room, c, r)) return false;
    }
  }
  return true;
}

/** Is a straight, axis-aligned line between two points free of obstacles? */
export function clearLine(room: Room, x0: number, z0: number, x1: number, z1: number): boolean {
  const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) / 0.2);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (isSolid(room, Math.floor(x0 + (x1 - x0) * t), Math.floor(z0 + (z1 - z0) * t))) return false;
  }
  return true;
}

/** Shortest walk between two cells (excluding the start), or null. */
export function findPath(room: Room, from: Cell, to: Cell, blocked: (c: number, r: number) => boolean): Cell[] | null {
  const key = (c: number, r: number): number => r * room.w + c;
  const prev = new Map<number, number>([[key(from[0], from[1]), -1]]);
  const queue: Cell[] = [from];
  for (let i = 0; i < queue.length; i++) {
    const [c, r] = queue[i];
    if (c === to[0] && r === to[1]) {
      const path: Cell[] = [];
      let k = key(c, r);
      while (prev.get(k) !== -1) {
        path.unshift([k % room.w, Math.floor(k / room.w)]);
        k = prev.get(k)!;
      }
      return path;
    }
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc;
      const nr = r + dr;
      if (prev.has(key(nc, nr)) || isSolid(room, nc, nr)) continue;
      if (blocked(nc, nr) && !(nc === to[0] && nr === to[1])) continue;
      if (nc < 0 || nc >= room.w || nr < 0 || nr >= room.d) continue;
      prev.set(key(nc, nr), key(c, r));
      queue.push([nc, nr]);
    }
  }
  return null;
}
