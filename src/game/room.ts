/**
 * Store rooms (Zelda-style, rendered isometrically): movement with corner assist, forgiving searching,
 * guards (spies + security bots), fitting rooms, wind-up toys, the listening booth and the GameStonk cave.
 * Pure rules: mutate GameState, emit events.
 */
import { Btn, isHeld, isPressed, type PadFrame } from '../core/input';
import { CAVE_TEXT, JOKE_ITEMS, STORE_LINES, TEXT } from './copy';
import { NUM_PACKAGES, storeById, type StoreId } from './layout';
import { ROOM_TEMPLATES, TILE, isSolidChar, parseRoom } from './rooms';
import {
  POINTS, POWER_NAMES, addScore, applyPower, banner, bubble, difficulty, jingle, losePowerOnDeath, maxBullets, popup,
  searchFrames, sfx, shotCooldown, walkSpeed,
} from './rules';
import type { Dir4, GameState, Guard, RoomState } from './types';

export const ROOM_HALF = 6;
export const GRACE_FRAMES = 90;
export const GUARD_AIM = 20;
export const HOLD_PACKAGE = 90;
export const HOLD_POWER = 50;
export const TRAP_STUN = 60;
export const CAVE_CHAR_FRAMES = 3;
const STORE = 'store' as const;

export const DIRS: Record<Dir4, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function tileAt(room: RoomState, tx: number, ty: number): string | undefined {
  return room.grid[ty]?.[tx];
}

export function solidAtPx(room: RoomState, x: number, y: number): boolean {
  return isSolidChar(tileAt(room, Math.floor(x / TILE), Math.floor(y / TILE)));
}

/** Does a box of half-size hs centred at (x, y) overlap anything solid? */
export function boxBlocked(room: RoomState, x: number, y: number, hs = ROOM_HALF): boolean {
  const x0 = x - hs, x1 = x + hs - 0.01, y0 = y - hs, y1 = y + hs - 0.01;
  return solidAtPx(room, x0, y0) || solidAtPx(room, x1, y0) || solidAtPx(room, x0, y1) || solidAtPx(room, x1, y1);
}

export function doorSpawn(room: RoomState): { x: number; y: number } {
  const doors: number[] = [];
  room.grid[room.h - 1].split('').forEach((ch, i) => ch === 'd' && doors.push(i));
  const cx = doors.length ? ((doors[0] + doors[doors.length - 1] + 1) / 2) * TILE : (room.w / 2) * TILE;
  return { x: cx, y: (room.h - 2) * TILE + TILE / 2 };
}

function makeGuards(room: RoomState, storeId: StoreId): Guard[] {
  const parsed = parseRoom(ROOM_TEMPLATES[storeId]!);
  const gs: Guard[] = [];
  const mk = (kind: 'spy' | 'bot', tx: number, ty: number): Guard => ({
    id: room.nextGuardId++,
    kind,
    x: tx * TILE + 8,
    y: ty * TILE + 8,
    dir: 'down',
    tx: tx * TILE + 8,
    ty: ty * TILE + 8,
    hp: kind === 'bot' ? 3 : 1,
    aim: 0,
    cd: 0,
    stun: 0,
    dead: 0,
    hit: 0,
    undies: 0,
    walkT: 0,
  });
  for (const s of parsed.spies) gs.push(mk('spy', s.tx, s.ty));
  for (const b of parsed.bots) {
    const g = mk('bot', b.tx, b.ty);
    g.dir = 'left';
    gs.push(g);
  }
  return gs;
}

export function createRoom(g: GameState, storeId: StoreId): RoomState {
  const tpl = ROOM_TEMPLATES[storeId];
  if (!tpl) throw new Error('store has no room: ' + storeId);
  const parsed = parseRoom(tpl);
  const room: RoomState = {
    storeId,
    w: parsed.w,
    h: parsed.h,
    grid: parsed.grid,
    fixtures: parsed.fixtures,
    player: {
      x: 0, y: 0, face: 'up', moving: false, walkT: 0, search: null, stun: 0, hold: null, invuln: 0, cooldown: 0, dead: 0, lastDir: null,
    },
    guards: [],
    bullets: [],
    toys: [],
    puffs: [],
    grace: GRACE_FRAMES,
    talk: 0,
    booth: false,
    cave: null,
    exiting: false,
    t: 0,
    nextGuardId: 100,
  };
  const sp = doorSpawn(room);
  room.player.x = sp.x;
  room.player.y = sp.y;
  room.guards = makeGuards(room, storeId);
  // first visit this game: guards hold still and deliver their lines
  if (!g.visited.includes(storeId)) {
    g.visited.push(storeId);
    const lines = STORE_LINES[storeId];
    if (lines?.length) {
      room.talk = 40 + lines.length * 60 + 40;
      room.grace = GRACE_FRAMES;
    }
  }
  if (storeId === 'gamestonk' && !g.eggDone) {
    room.cave = { phase: 'type', t: 0, item: g.rng.pick(JOKE_ITEMS).id, clerk: true };
  }
  return room;
}

export function fixtureCenter(f: { tx: number; ty: number }): { x: number; y: number } {
  return { x: f.tx * TILE + 8, y: f.ty * TILE + 8 };
}

/** Unopened searchable fixtures the agent is touching (front or either side), best first. */
export function touchingFixtures(g: GameState, room: RoomState): number[] {
  const persist = g.level!.rooms[room.storeId]!;
  const p = room.player;
  const reach = ROOM_HALF + 3;
  const [fx, fy] = DIRS[p.face];
  const out: { i: number; score: number }[] = [];
  room.fixtures.forEach((f, i) => {
    if (persist.opened[i]) return;
    const x0 = f.tx * TILE, y0 = f.ty * TILE;
    const overlap = p.x + reach > x0 && p.x - reach < x0 + TILE && p.y + reach > y0 && p.y - reach < y0 + TILE;
    if (!overlap) return;
    const c = fixtureCenter(f);
    const dx = c.x - p.x, dy = c.y - p.y;
    const len = Math.hypot(dx, dy) || 1;
    out.push({ i, score: (dx * fx + dy * fy) / len - len / 1000 });
  });
  return out.sort((a, b) => b.score - a.score).map((o) => o.i);
}

function faceToward(p: RoomState['player'], x: number, y: number): void {
  const dx = x - p.x, dy = y - p.y;
  if (Math.abs(dx) > Math.abs(dy)) p.face = dx < 0 ? 'left' : 'right';
  else p.face = dy < 0 ? 'up' : 'down';
}

function puff(room: RoomState, x: number, y: number, big: boolean): void {
  room.puffs.push({ x, y, t: 0, big });
}

function killRoomPlayer(g: GameState, room: RoomState, bullet: boolean): boolean {
  const p = room.player;
  if (p.dead > 0 || p.invuln > 0 || g.power.invincible > 0) return false;
  if (bullet && g.power.armor) {
    g.power.armor = false;
    p.invuln = 30;
    sfx(g, 'hurt');
    popup(g, STORE, p.x, p.y - 16, 'ARMOR!');
    return false;
  }
  p.dead = 1;
  p.search = null;
  p.hold = null;
  g.lives--;
  losePowerOnDeath(g.power);
  sfx(g, 'death');
  return true;
}

export function continueInRoom(g: GameState, room: RoomState): void {
  resetAfterDeath(g, room);
}

function resetAfterDeath(g: GameState, room: RoomState): void {
  const p = room.player;
  const sp = doorSpawn(room);
  p.x = sp.x;
  p.y = sp.y;
  p.face = 'up';
  p.dead = 0;
  p.invuln = 120;
  p.stun = 0;
  room.bullets = [];
  room.guards = makeGuards(room, room.storeId);
  room.toys = [];
  room.grace = GRACE_FRAMES;
  void g;
}

function startSearch(g: GameState, room: RoomState): boolean {
  const cands = touchingFixtures(g, room);
  if (!cands.length) return false;
  const i = cands[0];
  const c = fixtureCenter(room.fixtures[i]);
  faceToward(room.player, c.x, c.y);
  room.player.search = { fixture: i, t: 0, dur: searchFrames(g.power) };
  sfx(g, 'searchTick');
  return true;
}

function finishSearch(g: GameState, room: RoomState, i: number): void {
  const l = g.level!;
  const persist = l.rooms[room.storeId]!;
  const f = room.fixtures[i];
  const c = fixtureCenter(f);
  const p = room.player;
  // Forever 12 fitting room: 25% chance of a spy mid-change (real contents stay unsearched)
  if (f.kind === 'R' && !persist.surprised[i] && g.rng.chance(0.25)) {
    persist.surprised[i] = true;
    const spot = [[0, 1], [1, 0], [-1, 0], [0, -1]]
      .map(([dx, dy]) => ({ tx: f.tx + dx, ty: f.ty + dy }))
      .find((t) => !isSolidChar(tileAt(room, t.tx, t.ty))) ?? { tx: f.tx, ty: f.ty + 1 };
    const gd: Guard = {
      id: room.nextGuardId++, kind: 'spy', x: spot.tx * TILE + 8, y: spot.ty * TILE + 8, dir: 'down',
      tx: spot.tx * TILE + 8, ty: spot.ty * TILE + 8, hp: 1, aim: 0, cd: 60, stun: 0, dead: 0, hit: 0, undies: 70, walkT: 0,
    };
    room.guards.push(gd);
    bubble(g, STORE, gd.x, gd.y - 14, TEXT.occupied, 90, gd.id);
    sfx(g, 'shriek');
    // throws a shoe
    const dx = p.x - gd.x, dy = p.y - gd.y;
    const len = Math.hypot(dx, dy) || 1;
    room.bullets.push({ x: gd.x, y: gd.y, vx: (dx / len) * 2.2, vy: (dy / len) * 2.2, owner: 'shoe', dist: 0 });
    return;
  }
  persist.opened[i] = true;
  const content = persist.contents[i];
  switch (content.k) {
    case 'package':
      l.packages++;
      l.cleared[room.storeId] = true;
      p.hold = { sprite: 'package', t: HOLD_PACKAGE };
      addScore(g, POINTS.package);
      sfx(g, 'fanfare');
      banner(g, [`PACKAGE ${l.packages}/${NUM_PACKAGES}`], 'item', 120, 'package');
      popup(g, STORE, p.x, p.y - 24, String(POINTS.package));
      break;
    case 'power':
      p.hold = { sprite: 'pu_' + content.p, t: HOLD_POWER };
      applyPower(g, content.p);
      banner(g, [POWER_NAMES[content.p]], 'item', 100, 'pu_' + content.p);
      break;
    case 'trap':
      puff(room, c.x, c.y, true);
      p.stun = TRAP_STUN;
      sfx(g, 'trap');
      sfx(g, 'smoke');
      banner(g, [TEXT.trap], 'info', 90);
      break;
    default:
      puff(room, c.x, c.y, false);
      sfx(g, 'smoke');
      banner(g, [TEXT.nothing], 'info', 70);
      break;
  }
}

function moveRoomPlayer(room: RoomState, dir: Dir4, speed: number): boolean {
  const p = room.player;
  const [dx, dy] = DIRS[dir];
  let moved = false;
  for (let s = speed; s > 0; s -= 1) {
    const step = Math.min(1, s);
    const nx = p.x + dx * step, ny = p.y + dy * step;
    if (!boxBlocked(room, nx, ny) && !(ny + ROOM_HALF > room.h * TILE + 4)) {
      p.x = nx;
      p.y = ny;
      moved = true;
      continue;
    }
    // corner assist: slide toward the nearer free lane (up to 6 px off)
    const perp = dx !== 0 ? 'y' : 'x';
    const pos = perp === 'x' ? p.x : p.y;
    const centre = Math.floor(pos / TILE) * TILE + TILE / 2;
    for (const off of [centre - pos, centre + TILE - pos, centre - TILE - pos]) {
      if (Math.abs(off) > 7 || Math.abs(off) < 0.01) continue;
      const tx = perp === 'x' ? p.x + off : p.x + dx * step;
      const ty = perp === 'y' ? p.y + off : p.y + dy * step;
      if (!boxBlocked(room, tx, ty)) {
        const nudge = Math.sign(off) * Math.min(1, Math.abs(off));
        const nx2 = perp === 'x' ? p.x + nudge : p.x;
        const ny2 = perp === 'y' ? p.y + nudge : p.y;
        if (!boxBlocked(room, nx2, ny2)) {
          p.x = nx2;
          p.y = ny2;
          moved = true;
        }
        break;
      }
    }
    break;
  }
  return moved;
}

function fireRoom(g: GameState, room: RoomState): void {
  const p = room.player;
  const mine = room.bullets.filter((b) => b.owner === 'player').length;
  if (p.cooldown > 0 || mine >= maxBullets(g.power) * (g.power.weapon?.kind === 'spread' ? 3 : 1)) return;
  const [dx, dy] = DIRS[p.face];
  const spreads = g.power.weapon?.kind === 'spread' ? [-0.6, 0, 0.6] : [0];
  for (const s of spreads) {
    room.bullets.push({ x: p.x + dx * 8, y: p.y + dy * 8, vx: dx * 4 + (dy !== 0 ? s : 0), vy: dy * 4 + (dx !== 0 ? s : 0), owner: 'player', dist: 0 });
  }
  p.cooldown = shotCooldown(g.power);
  sfx(g, 'shot');
}

function clearLine(room: RoomState, x0: number, y0: number, x1: number, y1: number): boolean {
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 4);
  for (let i = 1; i < n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
    if (solidAtPx(room, x, y)) return false;
  }
  return true;
}

function tileFree(room: RoomState, tx: number, ty: number, self: Guard): boolean {
  const ch = tileAt(room, tx, ty);
  if (isSolidChar(ch) || ch === 'd' || ty >= room.h - 1) return false;
  return !room.guards.some((o) => o !== self && o.dead === 0 && Math.floor(o.tx / TILE) === tx && Math.floor(o.ty / TILE) === ty);
}

function updateGuards(g: GameState, room: RoomState, frozen: boolean): void {
  const p = room.player;
  const d = difficulty(g.loop, g.level!.alarm, g.blackFriday);
  for (const gd of room.guards) {
    if (gd.dead > 0) {
      gd.dead++;
      continue;
    }
    if (gd.hit > 0) gd.hit--;
    if (gd.undies > 0) {
      gd.undies--;
      continue;
    }
    if (frozen || room.talk > 0) continue;
    if (gd.stun > 0) {
      gd.stun--;
      continue;
    }
    if (gd.cd > 0) gd.cd--;
    const speed = gd.kind === 'bot' ? 0.6 : Math.min(1.2, d.spySpeed * 1.2);
    if (gd.kind === 'spy') {
      // aiming telegraph, then shoot along the line
      if (gd.aim > 0) {
        gd.aim--;
        if (gd.aim === 0) {
          const [dx, dy] = DIRS[gd.dir];
          room.bullets.push({ x: gd.x + dx * 8, y: gd.y + dy * 8, vx: dx * 2, vy: dy * 2, owner: 'enemy', dist: 0 });
          sfx(g, 'enemyShot');
          gd.cd = Math.max(60, Math.round(d.shootInterval * 0.8));
        }
        continue;
      }
      const alignedX = Math.abs(gd.x - p.x) < 5, alignedY = Math.abs(gd.y - p.y) < 5;
      if (room.grace <= 0 && gd.cd <= 0 && p.dead === 0 && (alignedX || alignedY) && clearLine(room, gd.x, gd.y, p.x, p.y)) {
        gd.dir = alignedX ? (p.y < gd.y ? 'up' : 'down') : p.x < gd.x ? 'left' : 'right';
        gd.aim = GUARD_AIM;
        continue;
      }
      // tile-by-tile movement favouring the player
      if (Math.abs(gd.x - gd.tx) < 0.01 && Math.abs(gd.y - gd.ty) < 0.01) {
        const tx = Math.floor(gd.x / TILE), ty = Math.floor(gd.y / TILE);
        const opts = (Object.keys(DIRS) as Dir4[]).filter((k) => tileFree(room, tx + DIRS[k][0], ty + DIRS[k][1], gd));
        if (opts.length) {
          let pick: Dir4;
          if (room.grace <= 0 && g.rng.chance(0.65)) {
            pick = opts.reduce((best, k) => {
              const dist = (k2: Dir4) => Math.abs((tx + DIRS[k2][0]) * TILE + 8 - p.x) + Math.abs((ty + DIRS[k2][1]) * TILE + 8 - p.y);
              return dist(k) < dist(best) ? k : best;
            });
          } else pick = g.rng.pick(opts);
          gd.dir = pick;
          gd.tx = (tx + DIRS[pick][0]) * TILE + 8;
          gd.ty = (ty + DIRS[pick][1]) * TILE + 8;
        }
      }
      const ddx = gd.tx - gd.x, ddy = gd.ty - gd.y;
      gd.x += Math.sign(ddx) * Math.min(Math.abs(ddx), speed);
      gd.y += Math.sign(ddy) * Math.min(Math.abs(ddy), speed);
      gd.walkT++;
    } else {
      // security bot: patrol back and forth
      const [dx, dy] = DIRS[gd.dir];
      const nx = gd.x + dx * speed, ny = gd.y + dy * speed;
      if (boxBlocked(room, nx, ny, 7) || ny > (room.h - 2) * TILE + 8) {
        gd.dir = gd.dir === 'left' ? 'right' : gd.dir === 'right' ? 'left' : gd.dir === 'up' ? 'down' : 'up';
      } else {
        gd.x = nx;
        gd.y = ny;
      }
      gd.walkT++;
    }
  }
  room.guards = room.guards.filter((gd) => gd.dead === 0 || gd.dead < 40);
}

function killGuard(g: GameState, room: RoomState, gd: Guard): void {
  gd.dead = 1;
  const pts = gd.kind === 'bot' ? POINTS.bot : POINTS.spyShot;
  addScore(g, pts);
  popup(g, STORE, gd.x, gd.y - 16, String(pts));
  sfx(g, gd.kind === 'bot' ? 'crush' : 'death');
  if (gd.kind === 'bot') puff(room, gd.x, gd.y, false);
}

function releaseToys(g: GameState, room: RoomState, fi: number, fromX: number, fromY: number): void {
  const persist = g.level!.rooms[room.storeId]!;
  if (persist.toysReleased[fi]) return;
  persist.toysReleased[fi] = true;
  const f = room.fixtures[fi];
  const c = fixtureCenter(f);
  // spawn on the free side facing the shooter
  const side = Math.abs(fromX - c.x) > Math.abs(fromY - c.y) ? [Math.sign(fromX - c.x), 0] : [0, Math.sign(fromY - c.y)];
  const sx = c.x + side[0] * TILE, sy = c.y + side[1] * TILE;
  const dirs: Dir4[] = ['left', 'down', 'right'];
  for (let k = 0; k < 3; k++) room.toys.push({ x: sx + (k - 1) * 3, y: sy + (k - 1) * 2, dir: dirs[k], t: 600 });
  sfx(g, 'blip');
  popup(g, STORE, sx, sy - 12, 'WIND-UP!');
}

function updateBullets(g: GameState, room: RoomState): void {
  const p = room.player;
  const persist = g.level!.rooms[room.storeId]!;
  const keep: typeof room.bullets = [];
  outer: for (const b of room.bullets) {
    b.x += b.vx;
    b.y += b.vy;
    b.dist += Math.hypot(b.vx, b.vy);
    if (b.dist > 400) continue;
    if (solidAtPx(room, b.x, b.y)) {
      if (b.owner === 'player') {
        const tx = Math.floor(b.x / TILE), ty = Math.floor(b.y / TILE);
        const fi = room.fixtures.findIndex((f) => f.tx === tx && f.ty === ty && f.kind === 'T');
        if (fi >= 0) releaseToys(g, room, fi, b.x - b.vx * 3, b.y - b.vy * 3);
      }
      continue;
    }
    if (b.owner === 'player') {
      for (const gd of room.guards) {
        if (gd.dead > 0 || Math.abs(gd.x - b.x) > 7 || Math.abs(gd.y - b.y) > 7) continue;
        gd.hp--;
        gd.hit = 8;
        if (gd.hp <= 0) killGuard(g, room, gd);
        else sfx(g, 'ping');
        continue outer;
      }
    } else if (Math.abs(p.x - b.x) < 6 && Math.abs(p.y - b.y) < 6 && p.dead === 0) {
      if (b.owner === 'shoe') {
        if (p.invuln <= 0) p.stun = Math.max(p.stun, 30);
        popup(g, STORE, p.x, p.y - 16, 'BONK!');
        sfx(g, 'hurt');
        continue;
      }
      if (p.invuln > 0) {
        keep.push(b);
        continue;
      }
      killRoomPlayer(g, room, true);
      continue;
    }
    keep.push(b);
  }
  room.bullets = keep;
  void persist;
}

function updateToys(g: GameState, room: RoomState): void {
  const persist = g.level!.rooms[room.storeId]!;
  for (const toy of room.toys) {
    toy.t--;
    const [dx, dy] = DIRS[toy.dir];
    const nx = toy.x + dx * 0.5, ny = toy.y + dy * 0.5;
    const ahead = { tx: Math.floor((nx + dx * 4) / TILE), ty: Math.floor((ny + dy * 4) / TILE) };
    const fi = room.fixtures.findIndex((f) => f.tx === ahead.tx && f.ty === ahead.ty);
    if (fi >= 0 && !persist.opened[fi] && persist.contents[fi].k === 'trap') {
      // sets off the trap: smoke stuns nearby guards
      persist.opened[fi] = true;
      const c = fixtureCenter(room.fixtures[fi]);
      puff(room, c.x, c.y, true);
      sfx(g, 'smoke');
      for (const gd of room.guards) if (gd.dead === 0 && Math.hypot(gd.x - c.x, gd.y - c.y) < 40) gd.stun = 150;
      toy.t = 0;
      continue;
    }
    if (boxBlocked(room, nx, ny, 3) || ny > (room.h - 2) * TILE + 10) {
      const turn: Record<Dir4, Dir4> = { up: 'right', right: 'down', down: 'left', left: 'up' };
      toy.dir = turn[toy.dir];
    } else {
      toy.x = nx;
      toy.y = ny;
    }
    for (const gd of room.guards) {
      if (gd.dead === 0 && Math.abs(gd.x - toy.x) < 9 && Math.abs(gd.y - toy.y) < 9 && gd.stun <= 0) {
        gd.stun = 120;
        gd.aim = 0;
        popup(g, STORE, gd.x, gd.y - 14, 'ZAP!');
      }
    }
  }
  room.toys = room.toys.filter((t) => t.t > 0);
}

function updateCave(g: GameState, room: RoomState): boolean {
  const cave = room.cave;
  if (!cave || cave.phase === 'done') return false;
  cave.t++;
  const total = CAVE_TEXT.join('').length;
  if (cave.phase === 'type') {
    if (cave.t % (CAVE_CHAR_FRAMES * 2) === 0 && cave.t / CAVE_CHAR_FRAMES <= total) sfx(g, 'blip');
    if (cave.t >= total * CAVE_CHAR_FRAMES + 50) {
      cave.phase = 'item';
      cave.t = 0;
    }
    return true; // guards and input frozen
  }
  if (cave.phase === 'item') {
    const p = room.player;
    const tx = Math.floor(p.x / TILE), ty = Math.floor(p.y / TILE);
    if (tileAt(room, tx, ty) === 'P') {
      cave.phase = 'got';
      cave.t = 0;
      const item = JOKE_ITEMS.find((j) => j.id === cave.item)!;
      p.hold = { sprite: item.sprite, t: 120 };
      jingle(g, 'itemget');
      banner(g, [TEXT.youGot + item.name], 'item', 150, item.sprite);
      addScore(g, POINTS.joke);
      g.jokes.push(item.id);
      g.eggDone = true;
      cave.clerk = false;
      const k = room.grid.findIndex((r) => r.includes('K'));
      if (k >= 0) puff(room, room.grid[k].indexOf('K') * TILE + 8, k * TILE + 8, true);
      sfx(g, 'smoke');
    }
    return false;
  }
  if (cave.phase === 'got' && cave.t > 130) cave.phase = 'done';
  return false;
}

export function pedestalItemVisible(room: RoomState): boolean {
  return !!room.cave && room.cave.phase === 'item';
}

/** One store step. Returns 'exit' when the agent walks out of the door, 'out' when out of lives. */
export function stepRoom(g: GameState, pad: PadFrame): 'exit' | 'out' | null {
  const room = g.level!.room!;
  const p = room.player;
  room.t++;
  if (p.invuln > 0) p.invuln--;
  if (p.cooldown > 0) p.cooldown--;
  for (const pf of room.puffs) pf.t++;
  room.puffs = room.puffs.filter((pf) => pf.t < 30);

  // first-visit dialogue
  if (room.talk > 0) {
    room.talk--;
    const lines = STORE_LINES[room.storeId] ?? [];
    lines.forEach((ln, i) => {
      if (room.t === 30 + i * 60) {
        const spies = room.guards.filter((gd) => gd.kind === 'spy');
        const bot = room.guards.find((gd) => gd.kind === 'bot');
        const who = ln.who === 'bot' ? bot : spies[ln.who] ?? spies[0] ?? bot;
        if (who) {
          bubble(g, STORE, who.x, who.y - 14, ln.text, 110, who.id);
          sfx(g, 'blip');
        }
      }
    });
  }

  const caveFrozen = updateCave(g, room);
  // the grace period only starts once dialogue / the cave scene is over
  if (room.grace > 0 && room.talk <= 0 && !caveFrozen) room.grace--;

  if (p.dead > 0) {
    p.dead++;
    updateGuards(g, room, true);
    if (p.dead > 90) {
      if (g.lives > 0) resetAfterDeath(g, room);
      else return 'out';
    }
    return null;
  }

  if (p.hold) {
    if (--p.hold.t <= 0) p.hold = null;
  } else if (p.stun > 0) {
    p.stun--;
  } else if (!caveFrozen) {
    // ---- searching ----
    const dirPressed = (['up', 'down', 'left', 'right'] as Dir4[]).find((d) => isPressed(pad, d === 'up' ? Btn.Up : d === 'down' ? Btn.Down : d === 'left' ? Btn.Left : Btn.Right));
    if (p.search) {
      if (isPressed(pad, Btn.A) || (dirPressed && dirPressed !== p.face)) {
        p.search = null; // cancelled
      } else {
        p.search.t++;
        if (p.search.t % 9 === 0) sfx(g, 'searchTick');
        if (p.search.t >= p.search.dur) {
          const i = p.search.fixture;
          p.search = null;
          finishSearch(g, room, i);
        }
      }
    }
    if (!p.search && !p.hold) {
      if (isPressed(pad, Btn.B)) startSearch(g, room);
    }
    if (!p.search && !p.hold && p.stun <= 0) {
      if (isPressed(pad, Btn.A) || (g.power.weapon?.kind === 'rapid' && isHeld(pad, Btn.A))) fireRoom(g, room);
      // ---- movement: vertical input has priority ----
      let dir: Dir4 | null = null;
      if (isHeld(pad, Btn.Up)) dir = 'up';
      else if (isHeld(pad, Btn.Down)) dir = 'down';
      else if (isHeld(pad, Btn.Left)) dir = 'left';
      else if (isHeld(pad, Btn.Right)) dir = 'right';
      p.moving = false;
      if (dir) {
        p.face = dir;
        p.moving = moveRoomPlayer(room, dir, walkSpeed(g.power));
        if (p.moving) p.walkT++;
      }
      // out through the door
      if (p.y >= (room.h - 1) * TILE + 2 && dir === 'down') {
        room.exiting = true;
        return 'exit';
      }
    }
  }

  // listening booth
  const tch = tileAt(room, Math.floor(p.x / TILE), Math.floor(p.y / TILE));
  if (tch === 'L' && !room.booth) {
    room.booth = true;
    banner(g, [TEXT.sideB], 'info', 150);
  }

  updateGuards(g, room, caveFrozen);
  updateToys(g, room);
  updateBullets(g, room);

  // contact
  for (const gd of room.guards) {
    if (gd.dead > 0 || gd.undies > 0) continue;
    if (Math.abs(gd.x - p.x) < 10 && Math.abs(gd.y - p.y) < 10) {
      if (g.power.invincible > 0) killGuard(g, room, gd);
      else if (room.talk <= 0 && room.grace <= 0 && !caveFrozen) killRoomPlayer(g, room, false);
    }
  }
  return null;
}

export function roomStoreName(room: RoomState): string {
  return storeById(room.storeId).name;
}
