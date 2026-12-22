/** Store guards: tile-walking spies with guns and patrolling security bots. */
import { chance, int, pick } from '../../core/rng';
import { addBubble } from '../fx';
import { award, sfx } from '../common';
import { TEXT } from '../copy';
import { difficulty, BASE_SPY_SPEED } from '../difficulty';
import { POINTS } from '../scoring';
import { isSolidTile, roomSize, tileAt, TILE, type GuardSpawn } from './rooms';
import { blocked, DIRS, dirToward, OPPOSITE, template, solidAt } from './collide';
import type { Dir4, Game, Guard, StoreSession } from '../types';

export const GRACE_FRAMES = 90;
export const AIM_FRAMES = 30;
export const CHANGE_FRAMES = 34;
export const DIE_FRAMES = 24;
export const BOT_HP = 3;
export const LINE_UP = 6;
export const GUARD_BULLET_SPEED = 2;
export const SHOE_SPEED = 1.6;

export function makeGuard(S: StoreSession, spawn: GuardSpawn, index: number): Guard {
  const x = spawn.x * TILE + 8;
  const y = spawn.y * TILE + 8;
  return {
    id: S.nextId++, index, kind: spawn.kind, x, y, dir: spawn.axis === 'h' ? 'left' : 'down', tx: x, ty: y,
    axis: spawn.axis ?? 'h', hp: spawn.kind === 'bot' ? BOT_HP : 1, state: 'walk', t: 0, cool: 0, stun: 0,
    grace: GRACE_FRAMES, flash: 0,
  };
}

export function killGuard(game: Game, S: StoreSession, g: Guard): void {
  if (g.state === 'die') return;
  g.state = 'die';
  g.t = 0;
  award(game, POINTS.spyShot, g.x, g.y - 8);
  sfx(game, 'hurt');
  const room = game.level!.rooms[S.id]!;
  if (g.index >= 0) room.dead[g.index] = true;
}

/** Nothing solid between two points on the same row or column. */
export function clearPath(S: StoreSession, x0: number, y0: number, x1: number, y1: number): boolean {
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 4);
  for (let k = 1; k < n; k++) {
    if (solidAt(S, x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n)) return false;
  }
  return true;
}

function walkableTile(S: StoreSession, tx: number, ty: number): boolean {
  const t = template(S);
  // Guards stay out of the doorway so nobody is ambushed on the way in.
  if (ty >= roomSize(t).h - 1) return false;
  return !isSolidTile(tileAt(t, tx, ty)) && !solidAt(S, tx * TILE + 8, ty * TILE + 8);
}

function chooseTile(game: Game, S: StoreSession, g: Guard): void {
  const cx = Math.floor(g.x / TILE);
  const cy = Math.floor(g.y / TILE);
  const options: { dir: Dir4; tx: number; ty: number }[] = [];
  for (const dir of ['up', 'down', 'left', 'right'] as const) {
    const tx = cx + DIRS[dir][0];
    const ty = cy + DIRS[dir][1];
    if (!walkableTile(S, tx, ty)) continue;
    const taken = S.guards.some((o) => o !== g && o.state !== 'die'
      && Math.floor(o.tx / TILE) === tx && Math.floor(o.ty / TILE) === ty);
    if (!taken) options.push({ dir, tx, ty });
  }
  if (!options.length) return;
  let choice = options[int(game.rng, options.length)]!;
  if (chance(game.rng, 0.6)) {
    const cost = (o: { tx: number; ty: number }) => Math.abs(o.tx * TILE + 8 - S.x) + Math.abs(o.ty * TILE + 8 - S.y);
    choice = options.reduce((a, b) => (cost(b) < cost(a) ? b : a));
  } else {
    const onward = options.filter((o) => o.dir !== OPPOSITE[g.dir]);
    if (onward.length) choice = pick(game.rng, onward);
  }
  g.dir = choice.dir;
  g.tx = choice.tx * TILE + 8;
  g.ty = choice.ty * TILE + 8;
}

function fire(game: Game, S: StoreSession, g: Guard): void {
  const [ux, uy] = DIRS[g.dir];
  S.bullets.push({
    x: g.x + ux * 8, y: g.y + uy * 8, vx: ux * GUARD_BULLET_SPEED, vy: uy * GUARD_BULLET_SPEED,
    owner: 'guard', shoe: false,
  });
  sfx(game, 'enemyShot');
}

function throwShoe(game: Game, S: StoreSession, g: Guard): void {
  const dx = S.x - g.x;
  const dy = S.y - g.y;
  const d = Math.hypot(dx, dy) || 1;
  S.bullets.push({ x: g.x, y: g.y, vx: (dx / d) * SHOE_SPEED, vy: (dy / d) * SHOE_SPEED, owner: 'guard', shoe: true });
  g.dir = dirToward(dx, dy);
  sfx(game, 'jump');
}

export function fittingSpyShriek(game: Game, g: Guard): void {
  addBubble(game.fx, TEXT.occupied, g.x, g.y - 14, { type: 'guard', id: g.id }, 70);
  sfx(game, 'shriek');
}

function stepSpy(game: Game, S: StoreSession, g: Guard): void {
  const run = game.run!;
  const d = difficulty(run.loop, game.level!.alarm, run.blackFriday);
  if (g.state === 'change') {
    if (++g.t >= CHANGE_FRAMES) {
      throwShoe(game, S, g);
      g.state = 'walk';
      g.cool = 90;
      g.grace = 0;
    }
    return;
  }
  if (g.state === 'aim') {
    if (++g.t >= AIM_FRAMES) {
      fire(game, S, g);
      g.state = 'walk';
      g.cool = d.shootInterval - AIM_FRAMES;
    }
    return;
  }
  const dx = S.x - g.x;
  const dy = S.y - g.y;
  if (g.grace === 0 && g.cool === 0 && S.death === 0 && (Math.abs(dx) <= LINE_UP || Math.abs(dy) <= LINE_UP)
    && clearPath(S, g.x, g.y, S.x, S.y)) {
    g.state = 'aim';
    g.t = 0;
    g.dir = dirToward(dx, dy);
    return;
  }
  if (Math.abs(g.x - g.tx) < 0.01 && Math.abs(g.y - g.ty) < 0.01) chooseTile(game, S, g);
  const speed = 0.5 * (d.spySpeed / BASE_SPY_SPEED);
  g.x += Math.max(-speed, Math.min(speed, g.tx - g.x));
  g.y += Math.max(-speed, Math.min(speed, g.ty - g.y));
  if (g.x !== g.tx) g.dir = g.tx < g.x ? 'left' : 'right';
  else if (g.y !== g.ty) g.dir = g.ty < g.y ? 'up' : 'down';
}

function stepBot(S: StoreSession, g: Guard): void {
  const speed = 0.7;
  if (g.axis === 'h' && g.dir !== 'left' && g.dir !== 'right') g.dir = 'left';
  if (g.axis === 'v' && g.dir !== 'up' && g.dir !== 'down') g.dir = 'down';
  const [ux, uy] = DIRS[g.dir];
  const nx = g.x + ux * speed;
  const ny = g.y + uy * speed;
  if (blocked(S, nx, ny)) g.dir = OPPOSITE[g.dir];
  else {
    g.x = nx;
    g.y = ny;
  }
}

export function stepGuards(game: Game, S: StoreSession, frozen: boolean): void {
  for (const g of S.guards) {
    if (g.state === 'die') {
      g.t++;
      continue;
    }
    if (g.flash > 0) g.flash--;
    if (g.cool > 0) g.cool--;
    if (g.stun > 0) {
      g.stun--;
      if (g.state === 'aim') g.state = 'walk';
      continue;
    }
    if (frozen) continue;
    if (g.grace > 0) g.grace--;
    if (g.kind === 'spy') stepSpy(game, S, g);
    else stepBot(S, g);
  }
  S.guards = S.guards.filter((g) => !(g.state === 'die' && g.t >= DIE_FRAMES));
}
