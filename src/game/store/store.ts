/** One 60th of a second inside a store. */
import { chance, pick } from '../../core/rng';
import type { Button, Pad } from '../../core/input';
import { addBubble, addPuff, showBanner } from '../fx';
import { award, gainLife, sfx } from '../common';
import { JOKE_ITEMS, POWERUP_NAMES, STORE_LINES, TEXT } from '../copy';
import { applyPower, fireCooldown, maxBullets, searchFrames, tickPowers, walkSpeed } from '../powerups';
import { POINTS } from '../scoring';
import { doorX, FLOOR_Y, storeDef, TARGET_COUNT } from '../mall/layout';
import { isSolidTile, roomSize, tileAt, TILE } from './rooms';
import { DIRS, HALF, OPPOSITE, template, walkWithAssist, blocked, CLOCKWISE } from './collide';
import { fittingSpyShriek, killGuard, makeGuard, stepGuards } from './guards';
import { hurtInStore } from './hurt';
import { releaseToys, stepToys } from './toys';
import { stepEgg } from './egg';
import { raiseAlarm } from '../mall/mall';
import { difficulty } from '../difficulty';
import type { Dir4, Fixture, Game, StoreBullet, StoreId, StoreSession } from '../types';

export const VIEW_ROOM_W = 256;
export const VIEW_ROOM_H = 176;
export const TOUCH = 4;
export const INTRO_FRAMES = 150;
export const INTRO_SECOND_LINE = 60;
export const FITTING_SPY_CHANCE = 0.25;
export const TRAP_STUN = 60;
export const PLAYER_BULLET_SPEED = 4;

/** Where the agent stands on walking in: just inside the door, facing up. */
export function entryPoint(S: StoreSession): { x: number; y: number } {
  const { w, h } = roomSize(template(S));
  return { x: (w / 2) * TILE, y: (h - 1) * TILE - HALF - 1 };
}

function spawnGuards(game: Game, S: StoreSession): void {
  const room = game.level!.rooms[S.id]!;
  const keepDead = storeDef(S.id).role === 'shop';
  S.guards = template(S).guards
    .map((spawn, i) => (keepDead && room.dead[i] ? null : makeGuard(S, spawn, i)))
    .filter((g) => g !== null);
  if (!keepDead) room.dead.fill(false);
}

function introLines(game: Game, S: StoreSession): void {
  const run = game.run!;
  if (run.visited[S.id]) return;
  run.visited[S.id] = true;
  const lines = STORE_LINES[S.id];
  if (!lines) return;
  const used = new Set<number>();
  let spoke = false;
  lines.forEach((line, i) => {
    const speaker = S.guards.find((g) => g.kind === line.who && !used.has(g.id))
      ?? S.guards.find((g) => g.kind === line.who) ?? S.guards[0];
    if (!speaker) return;
    used.add(speaker.id);
    spoke = true;
    addBubble(game.fx, line.text, speaker.x, speaker.y - 14, { type: 'guard', id: speaker.id }, 90, i * INTRO_SECOND_LINE);
  });
  if (spoke) S.intro = INTRO_FRAMES;
}

export function createStoreSession(game: Game, id: StoreId): StoreSession {
  const S: StoreSession = {
    id, x: 0, y: 0, dir: 'up', walkT: 0, shootT: 0, cooldown: 0, search: null, stun: 0, hold: null,
    guards: [], bullets: [], toys: [], egg: null, intro: 0, booth: false, invuln: 0, death: 0,
    cam: { x: 0, y: 0 }, nextId: 1,
  };
  Object.assign(S, entryPoint(S));
  spawnGuards(game, S);
  const run = game.run!;
  if (id === 'gamestonk' && !run.eggSeen) {
    run.eggSeen = true;
    run.visited[id] = true;
    S.egg = { phase: 'type', t: 0, chars: 0, item: pick(game.rng, JOKE_ITEMS) };
  } else introLines(game, S);
  updateRoomCamera(S);
  return S;
}

export function updateRoomCamera(S: StoreSession): void {
  const { w, h } = roomSize(template(S));
  S.cam.x = Math.round(Math.max(0, Math.min(w * TILE - VIEW_ROOM_W, S.x - VIEW_ROOM_W / 2)));
  S.cam.y = Math.round(Math.max(0, Math.min(h * TILE - VIEW_ROOM_H, S.y - VIEW_ROOM_H / 2)));
}

/** Coming back to life just inside the door, with the guards back at their posts. */
export function respawnInStore(game: Game, S: StoreSession): void {
  Object.assign(S, entryPoint(S));
  const room = game.level!.rooms[S.id]!;
  const posts = template(S).guards;
  S.guards = S.guards
    .filter((g) => g.index >= 0 && g.state !== 'die' && !room.dead[g.index])
    .map((g) => ({ ...makeGuard(S, posts[g.index]!, g.index), hp: g.hp }));
  S.bullets = [];
  S.toys = [];
  S.search = null;
  S.hold = null;
  S.stun = 0;
  S.intro = 0;
  S.death = 0;
  S.invuln = 120;
  S.dir = 'up';
  game.fx.bubbles = [];
  updateRoomCamera(S);
}

function searchable(f: Fixture): boolean {
  return !f.opened;
}

/** The closed fixture the agent is touching: in front first, then the sides, then behind. */
export function findFixture(game: Game, S: StoreSession): { i: number; dir: Dir4 } | null {
  const room = game.level!.rooms[S.id]!;
  const order: Dir4[] = [S.dir, CLOCKWISE[S.dir], OPPOSITE[CLOCKWISE[S.dir]], OPPOSITE[S.dir]];
  for (const dir of order) {
    const [ux, uy] = DIRS[dir];
    // A thin strip just outside that side of the agent.
    const l = ux > 0 ? S.x + HALF : ux < 0 ? S.x - HALF - TOUCH : S.x - HALF;
    const r = ux > 0 ? S.x + HALF + TOUCH : ux < 0 ? S.x - HALF : S.x + HALF;
    const u = uy > 0 ? S.y + HALF : uy < 0 ? S.y - HALF - TOUCH : S.y - HALF;
    const d = uy > 0 ? S.y + HALF + TOUCH : uy < 0 ? S.y - HALF : S.y + HALF;
    let best = -1;
    let bestOverlap = 2.5;
    room.fixtures.forEach((f, i) => {
      if (!searchable(f)) return;
      const ox = Math.min(r, (f.tx + 1) * TILE) - Math.max(l, f.tx * TILE);
      const oy = Math.min(d, (f.ty + 1) * TILE) - Math.max(u, f.ty * TILE);
      const along = ux !== 0 ? ox : oy;
      const across = ux !== 0 ? oy : ox;
      if (along > 0 && across > bestOverlap) {
        best = i;
        bestOverlap = across;
      }
    });
    if (best >= 0) return { i: best, dir };
  }
  return null;
}

function revealFittingSpy(game: Game, S: StoreSession, f: Fixture): boolean {
  const spots: [number, number][] = [[0, 1], [1, 0], [-1, 0], [0, -1]];
  for (const [dx, dy] of spots) {
    const x = (f.tx + dx) * TILE + 8;
    const y = (f.ty + dy) * TILE + 8;
    if (blocked(S, x, y) || (Math.abs(x - S.x) < 12 && Math.abs(y - S.y) < 12)) continue;
    const g = makeGuard(S, { kind: 'spy', x: f.tx + dx, y: f.ty + dy }, -1);
    g.state = 'change';
    g.grace = 0;
    S.guards.push(g);
    fittingSpyShriek(game, g);
    return true;
  }
  return false;
}

function resolveSearch(game: Game, S: StoreSession, i: number): void {
  const L = game.level!;
  const run = game.run!;
  const f = L.rooms[S.id]!.fixtures[i]!;
  const fx = f.tx * TILE + 8;
  const fy = f.ty * TILE + 8;

  if (f.type === 'fitting' && !f.revealed && chance(game.rng, FITTING_SPY_CHANCE)) {
    f.revealed = true;
    if (revealFittingSpy(game, S, f)) return;
  }
  f.opened = true;
  const c = f.content;
  switch (c.type) {
    case 'package': {
      L.packages++;
      L.cleared[S.id] = true;
      award(game, POINTS.package, fx, fy);
      S.hold = { t: 100, icon: 'package', label: TEXT.packageFound(L.packages) };
      showBanner(game.fx, [TEXT.packageFound(L.packages)], 140, 'item');
      sfx(game, 'fanfare');
      if (L.packages === TARGET_COUNT) showBanner(game.fx, [TEXT.packageFound(L.packages), TEXT.allFound], 200, 'item');
      break;
    }
    case 'power': {
      if (applyPower(run.powers, c.kind)) gainLife(game);
      else sfx(game, 'powerup');
      award(game, POINTS.powerup, fx, fy);
      S.hold = { t: 50, icon: c.kind, label: POWERUP_NAMES[c.kind] };
      showBanner(game.fx, [POWERUP_NAMES[c.kind]], 100, 'item');
      break;
    }
    case 'trap':
      S.stun = TRAP_STUN;
      addPuff(game.fx, fx, fy);
      addPuff(game.fx, S.x, S.y - 8);
      showBanner(game.fx, [TEXT.trap], 90, 'alarm');
      sfx(game, 'smoke');
      break;
    case 'nothing':
      addPuff(game.fx, fx, fy);
      showBanner(game.fx, [TEXT.nothing], 60);
      sfx(game, 'tick');
      break;
  }
  if (S.hold) S.dir = 'down';
}

export function storeShoot(game: Game, S: StoreSession, pad: Pad): void {
  const run = game.run!;
  const weapon = run.powers.weapon?.kind;
  if (!(pad.pressed.a || (weapon === 'rapid' && pad.held.a)) || S.cooldown > 0) return;
  const live = S.bullets.filter((b) => b.owner === 'player').length;
  if (live >= maxBullets(run.powers) - (weapon === 'spread' ? 2 : 0)) return;
  const [ux, uy] = DIRS[S.dir];
  const spread = weapon === 'spread' ? [-0.7, 0, 0.7] : [0];
  for (const s of spread) {
    S.bullets.push({
      x: S.x + ux * 6, y: S.y - 1 + uy * 6,
      vx: ux * PLAYER_BULLET_SPEED + (uy !== 0 ? s : 0),
      vy: uy * PLAYER_BULLET_SPEED + (ux !== 0 ? s : 0),
      owner: 'player', shoe: false,
    });
  }
  S.cooldown = fireCooldown(run.powers);
  S.shootT = 10;
  sfx(game, 'shot');
}

function stepBullet(game: Game, S: StoreSession, b: StoreBullet): boolean {
  const t = template(S);
  b.x += b.vx;
  b.y += b.vy;
  const tx = Math.floor(b.x / TILE);
  const ty = Math.floor(b.y / TILE);
  const { w, h } = roomSize(t);
  if (tx < 0 || ty < 0 || tx >= w || ty >= h) return false;
  const tile = tileAt(t, tx, ty);
  if (isSolidTile(tile)) {
    if (b.owner === 'player' && tile === 'T') {
      const shelf = game.level!.rooms[S.id]!.fixtures.find((f) => f.tx === tx && f.ty === ty);
      if (shelf) releaseToys(game, S, shelf);
    }
    if (!b.shoe) addPuff(game.fx, b.x - b.vx, b.y - b.vy);
    return false;
  }
  if (b.owner === 'player') {
    for (const g of S.guards) {
      if (g.state === 'die' || Math.abs(b.x - g.x) > 8 || Math.abs(b.y - g.y) > 8) continue;
      if (g.kind === 'bot' && --g.hp > 0) {
        g.flash = 10;
        sfx(game, 'ping');
      } else killGuard(game, S, g);
      return false;
    }
    return true;
  }
  if (Math.abs(b.x - S.x) <= 6 && Math.abs(b.y - (S.y - 1)) <= 7) {
    return !hurtInStore(game, b.shoe ? 'shoe' : 'bullet');
  }
  return true;
}

function contacts(game: Game, S: StoreSession): void {
  if (S.death > 0) return;
  for (const g of S.guards) {
    if (g.state === 'die' || g.state === 'change' || g.stun > 0) continue;
    if (Math.abs(g.x - S.x) >= 11 || Math.abs(g.y - S.y) >= 11) continue;
    if (game.run!.powers.star > 0) {
      if (g.kind === 'spy') killGuard(game, S, g);
    } else hurtInStore(game, g.kind === 'bot' ? 'bot' : 'touch');
  }
}

/** Is the agent walking out through the door? */
function atExit(S: StoreSession, pad: Pad): boolean {
  const { h } = roomSize(template(S));
  return pad.held.down && S.y >= h * TILE - HALF - 1.5;
}

function move(game: Game, S: StoreSession, pad: Pad): void {
  // Vertical input wins when both are held.
  const dir: Dir4 | null = pad.held.up ? 'up' : pad.held.down ? 'down' : pad.held.left ? 'left' : pad.held.right ? 'right' : null;
  if (!dir) {
    S.walkT = 0;
    return;
  }
  S.dir = dir;
  S.walkT++;
  walkWithAssist(S, dir, walkSpeed(game.run!.powers));
}

const DIRECTION_BUTTONS: readonly (Button & Dir4)[] = ['up', 'down', 'left', 'right'];

function act(game: Game, S: StoreSession, pad: Pad): void {
  if (S.stun > 0) {
    S.stun--;
    return;
  }
  if (S.search) {
    const s = S.search;
    const turned = DIRECTION_BUTTONS.some((d) => pad.pressed[d] && d !== s.dir);
    if (pad.pressed.a) {
      S.search = null;
      storeShoot(game, S, pad);
    } else if (turned) {
      S.search = null;
    } else {
      if (++s.t % 9 === 1) sfx(game, 'tick');
      if (s.t >= s.dur) {
        S.search = null;
        resolveSearch(game, S, s.i);
      }
    }
    return;
  }
  if (pad.pressed.b) {
    const found = findFixture(game, S);
    if (found) {
      S.dir = found.dir;
      S.walkT = 0;
      S.search = { i: found.i, t: 0, dur: searchFrames(game.run!.powers), dir: found.dir };
      return;
    }
  }
  storeShoot(game, S, pad);
  move(game, S, pad);
}

function boothCheck(game: Game, S: StoreSession): void {
  if (S.booth) return;
  if (tileAt(template(S), Math.floor(S.x / TILE), Math.floor(S.y / TILE)) === 'L') {
    S.booth = true;
    showBanner(game.fx, [TEXT.sideB], 150);
    sfx(game, 'blip');
  }
}

export function stepStore(game: Game, pad: Pad): void {
  const S = game.store!;
  const L = game.level!;
  const run = game.run!;
  L.t++;
  tickPowers(run.powers);
  if (!L.alarm && L.t >= difficulty(run.loop, false, run.blackFriday).alarmAt) raiseAlarm(game, L);
  if (S.invuln > 0) S.invuln--;
  if (S.shootT > 0) S.shootT--;
  if (S.cooldown > 0) S.cooldown--;
  if (S.death > 0) {
    S.death++;
    return;
  }
  if (S.hold) {
    if (--S.hold.t <= 0) S.hold = null;
    return;
  }
  if (S.egg && stepEgg(game, S)) return;
  if (S.intro > 0) S.intro--;

  act(game, S, pad);
  boothCheck(game, S);
  if (atExit(S, pad) && !S.search) {
    game.fade = { t: 0, to: { type: 'exitStore' } };
    sfx(game, 'door');
    return;
  }
  const frozen = S.intro > 0 || (S.egg !== null && S.egg.phase !== 'gone');
  stepGuards(game, S, frozen);
  S.bullets = S.bullets.filter((b) => stepBullet(game, S, b));
  stepToys(game, S);
  contacts(game, S);
  updateRoomCamera(S);
}

/** Back out of the door into the mall, at the same spot. */
export function leaveStore(game: Game): void {
  const L = game.level!;
  const S = game.store!;
  const def = storeDef(S.id);
  const p = L.player;
  p.x = doorX(def);
  p.floor = def.floor;
  p.y = FLOOR_Y[def.floor]!;
  p.state = 'ground';
  p.car = null;
  p.roof = null;
  p.duck = false;
  p.kick = false;
  p.slide = 0;
  p.invuln = Math.max(p.invuln, 60);
  p.safe = { floor: def.floor, x: p.x };
  L.bullets = [];
  // A lamp outage is long over by the time you come back out.
  L.dark = [];
  L.spies = L.spies.filter((s) => s.floor !== def.floor || Math.abs(s.x - p.x) > 48);
  L.spawnT = Math.max(L.spawnT, 120);
  game.fx.bubbles = [];
  game.fx.popups = [];
  game.fx.puffs = [];
  game.store = null;
}
