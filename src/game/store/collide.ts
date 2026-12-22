/** Tile collision for the 12x12 footprint everyone uses inside a store. */
import { EGG, isSolidTile, ROOMS, roomSize, tileAt, TILE, type RoomTemplate } from './rooms';
import type { Dir4, StoreSession } from '../types';

export const HALF = 6;

export function template(S: StoreSession): RoomTemplate {
  return ROOMS[S.id]!;
}

/** Is this room pixel solid? Below the bottom row only the doorway is open. */
export function solidAt(S: StoreSession, x: number, y: number): boolean {
  const t = template(S);
  const tx = Math.floor(x / TILE);
  const ty = Math.floor(y / TILE);
  const { w, h } = roomSize(t);
  if (ty >= h) return tx < w / 2 - 1 || tx > w / 2;
  if (S.egg && S.egg.phase !== 'gone') {
    if (EGG.tvs.some((p) => p.tx === tx && p.ty === ty)) return true;
    if (EGG.clerkTiles.some((p) => p.tx === tx && p.ty === ty)) return true;
  }
  return isSolidTile(tileAt(t, tx, ty));
}

export function blocked(S: StoreSession, x: number, y: number): boolean {
  const l = x - HALF;
  const r = x + HALF - 0.01;
  const u = y - HALF;
  const d = y + HALF - 0.01;
  return solidAt(S, l, u) || solidAt(S, r, u) || solidAt(S, l, d) || solidAt(S, r, d);
}

export const DIRS: Record<Dir4, readonly [number, number]> = {
  up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0],
};
export const CLOCKWISE: Record<Dir4, Dir4> = { up: 'right', right: 'down', down: 'left', left: 'up' };
export const OPPOSITE: Record<Dir4, Dir4> = { up: 'down', down: 'up', left: 'right', right: 'left' };

export function dirToward(dx: number, dy: number): Dir4 {
  if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'up' : 'down';
}

/** Furthest corner the agent will be nudged around, in pixels. */
const ASSIST = 8;

/**
 * Walk the agent, Zelda-style: if a corner is in the way but a gap is close by,
 * slide sideways into it.
 */
export function walkWithAssist(S: StoreSession, dir: Dir4, speed: number): void {
  const [ux, uy] = DIRS[dir];
  let left = speed;
  while (left > 0.001) {
    const step = Math.min(0.5, left);
    left -= step;
    const nx = S.x + ux * step;
    const ny = S.y + uy * step;
    if (!blocked(S, nx, ny)) {
      S.x = nx;
      S.y = ny;
      continue;
    }
    // Perpendicular axis.
    const px = ux === 0 ? 1 : 0;
    const py = uy === 0 ? 1 : 0;
    assist: for (let off = 1; off <= ASSIST; off++) {
      for (const s of [-1, 1]) {
        if (blocked(S, S.x + px * off * s + ux, S.y + py * off * s + uy)) continue;
        if (blocked(S, S.x + px * s * step, S.y + py * s * step)) continue;
        S.x += px * s * step;
        S.y += py * s * step;
        break assist;
      }
    }
  }
}
