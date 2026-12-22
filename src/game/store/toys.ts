/** KGB wind-up toys: they march, turn at walls, stun guards and spring traps. */
import { addPuff } from '../fx';
import { sfx } from '../common';
import { TILE } from './rooms';
import { blocked, CLOCKWISE, DIRS } from './collide';
import type { Dir4, Fixture, Game, StoreSession } from '../types';

export const TOY_SPEED = 0.8;
export const TOY_LIFE = 600;
export const TOY_STUN = 180;
export const TRAP_RADIUS = 48;

export function releaseToys(game: Game, S: StoreSession, shelf: Fixture): void {
  if (shelf.released) return;
  shelf.released = true;
  // March out from whichever side of the shelf is open floor.
  const sides: [number, number][] = [[0, 1], [0, -1], [-1, 0], [1, 0]];
  const open = sides
    .map(([dx, dy]) => ({ x: (shelf.tx + dx) * TILE + 8, y: (shelf.ty + dy) * TILE + 8 }))
    .find((p) => !blocked(S, p.x, p.y));
  if (!open) return;
  for (const dir of ['left', 'down', 'right'] as Dir4[]) S.toys.push({ x: open.x, y: open.y, dir, t: 0 });
  sfx(game, 'coins');
}

function springTraps(game: Game, S: StoreSession, x: number, y: number): void {
  const room = game.level!.rooms[S.id]!;
  for (const f of room.fixtures) {
    if (f.opened || f.content.type !== 'trap') continue;
    const fx = f.tx * TILE + 8;
    const fy = f.ty * TILE + 8;
    if (Math.abs(x - fx) > 18 || Math.abs(y - fy) > 18) continue;
    f.opened = true;
    addPuff(game.fx, fx, fy);
    sfx(game, 'smoke');
    for (const g of S.guards) {
      if (Math.hypot(g.x - fx, g.y - fy) <= TRAP_RADIUS) g.stun = TOY_STUN;
    }
  }
}

export function stepToys(game: Game, S: StoreSession): void {
  S.toys = S.toys.filter((toy) => {
    toy.t++;
    const [ux, uy] = DIRS[toy.dir];
    const nx = toy.x + ux * TOY_SPEED;
    const ny = toy.y + uy * TOY_SPEED;
    if (blocked(S, nx, ny)) toy.dir = CLOCKWISE[toy.dir];
    else {
      toy.x = nx;
      toy.y = ny;
    }
    for (const g of S.guards) {
      if (g.state !== 'die' && g.stun < TOY_STUN - 30 && Math.abs(g.x - toy.x) < 11 && Math.abs(g.y - toy.y) < 11) {
        g.stun = TOY_STUN;
        addPuff(game.fx, g.x, g.y - 8);
        sfx(game, 'ping');
      }
    }
    springTraps(game, S, toy.x, toy.y);
    if (toy.t < TOY_LIFE) return true;
    addPuff(game.fx, toy.x, toy.y);
    return false;
  });
}
