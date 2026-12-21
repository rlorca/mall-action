import { THEMES } from '../art/fixtures';
import { spr } from '../art/registry';
import { centerText, centerTiny, drawText, drawTiny } from '../core/font';
import { C } from '../core/palette';
import { hash } from '../core/rng';
import type { Surface } from '../core/surface';
import { CLERK_LINE, FLOOR_NAMES, T } from '../game/copy';
import type { Game } from '../game/game';
import { HUD_H, SCREEN_W } from '../game/layout';
import { TILE } from '../game/rooms';
import type { Agent, Dir, Guard, Store } from '../game/store';
import { wrapText } from '../game/text';
import { drawBubbles, drawPopups } from './common';

const ROOM_H = 176;
export const STRIP_Y = HUD_H + ROOM_H;

export function drawStore(g: Surface, game: Game): void {
  const s = game.store!;
  const camX = Math.round(s.camX);
  const camY = Math.round(s.camY);
  g.clip(0, HUD_H, SCREEN_W, ROOM_H);
  g.origin(-camX, HUD_H - camY);
  drawTiles(g, s, game);
  drawEgg(g, s);
  for (const y of s.toys) if (y.t < 640 || (y.t >> 2) & 1) g.sprite(spr('toy', y.t / 8), y.x - 5, y.y - 6, y.dir === 'left');
  // Painter's order: whoever stands lower is drawn later.
  const cast: { y: number; draw: () => void }[] = s.guards.map((q) => ({ y: q.y, draw: () => drawGuard(g, q) }));
  cast.push({ y: s.a.y, draw: () => drawAgent(g, s.a, game) });
  cast.sort((a, b) => a.y - b.y).forEach((q) => q.draw());
  for (const b of s.shots) {
    if (b.kind === 'shoe') g.sprite(spr('shoe'), b.x - 3, b.y - 2, (b.t >> 3) % 2 === 0);
    else if (b.kind === 'enemy') g.sprite(spr('enemyBullet'), b.x - 2, b.y - 1);
    else {
      g.rect(b.x - 1, b.y - 1, 3, 3, C.orange);
      g.px(b.x, b.y, C.white);
    }
  }
  for (const p of s.puffs) {
    const f = Math.floor((p.t / (p.big ? 40 : 24)) * 3);
    g.sprite(spr('puff', f), p.x - 8, p.y - 8);
    if (p.big) for (const [dx, dy] of [[-9, -5], [8, -8], [-6, 8], [9, 6]] as const) g.sprite(spr('puff', f), p.x - 8 + dx * (0.6 + p.t / 30), p.y - 8 + dy * (0.6 + p.t / 30));
  }
  const q = s.a.search;
  if (q) {
    const fx = s.room.fixtures[q.fx]!;
    const y = fx.ty * TILE - 5;
    g.box(fx.tx * TILE - 2, y, 20, 5, C.black, C.white);
    g.rect(fx.tx * TILE - 1, y + 1, Math.round((18 * q.t) / q.total), 3, C.lime);
  }
  drawPopups(g, s.popups);
  g.origin(0, HUD_H);
  drawBubbles(g, s.bubbles, camX, camY, ROOM_H);
  g.origin(0, 0);
  g.clip();
  drawPrompt(g, s, game);
}

function drawFloorTile(g: Surface, s: Store, x: number, y: number, tx: number, ty: number): void {
  const th = THEMES[s.def.theme!];
  const [a, b] = th.floorColors;
  switch (th.floor) {
    case 'check':
      g.rect(x, y, 16, 16, a);
      g.rect(x, y, 8, 8, b);
      g.rect(x + 8, y + 8, 8, 8, b);
      break;
    case 'grid':
      g.rect(x, y, 16, 16, a);
      g.rect(x, y, 16, 1, b);
      g.rect(x, y, 1, 16, b);
      break;
    case 'wood':
      g.rect(x, y, 16, 16, a);
      for (let i = 0; i < 16; i += 4) g.rect(x, y + i, 16, 1, b);
      g.rect(x + ((ty * 5 + tx * 3) % 14), y, 1, 4, b);
      g.rect(x + ((ty * 3 + tx * 7) % 14), y + 8, 1, 4, b);
      break;
    case 'dots':
      g.rect(x, y, 16, 16, a);
      g.rect(x + 3, y + 3, 2, 2, b);
      g.rect(x + 11, y + 11, 2, 2, b);
      if (s.def.theme === 'novelty' && hash(tx, ty) % 4 === 0) g.rect(x + (hash(tx, ty, 1) % 13), y + (hash(tx, ty, 2) % 13), 1, 1, [C.lime, C.orchid, C.aqua, C.yellow][hash(tx, ty, 3) & 3]!);
      break;
    case 'tile':
      g.rect(x, y, 16, 16, a);
      g.rect(x + 15, y, 1, 16, b);
      g.rect(x, y + 15, 16, 1, b);
      g.rect(x + 1, y + 1, 3, 1, C.white);
      break;
  }
}
function drawWall(g: Surface, s: Store, x: number, y: number, ty: number): void {
  const th = THEMES[s.def.theme!];
  g.rect(x, y, 16, 16, th.wall);
  if (ty === 0) {
    g.rect(x, y, 16, 3, th.trim);
    g.rect(x + 7, y + 3, 1, 10, th.trim);
    g.rect(x, y + 13, 16, 3, C.black);
  } else {
    g.rect(x, y, 16, 1, th.trim);
    g.rect(x, y + 8, 16, 1, th.trim);
    g.rect(x + 4, y, 1, 8, th.trim);
    g.rect(x + 12, y + 8, 1, 8, th.trim);
  }
}
function drawTiles(g: Surface, s: Store, game: Game): void {
  const th = THEMES[s.def.theme!];
  let i = -1;
  s.room.tiles.forEach((row, ty) => {
    [...row].forEach((ch, tx) => {
      const x = tx * TILE;
      const y = ty * TILE;
      const searchable = 'FXT'.includes(ch);
      if (searchable) i++;
      if (ch === '#') return drawWall(g, s, x, y, ty);
      drawFloorTile(g, s, x, y, tx, ty);
      const open = searchable && s.state.opened[i];
      if (searchable) g.rect(x, y + 15, 16, 1, C.black);
      if (ch === 'F') g.sprite(th.fixtures[(tx + ty) % th.fixtures.length]![open ? 1 : 0], x, y);
      else if (ch === 'X') g.sprite(spr(open ? 'fittingOpen' : 'fitting'), x, y);
      else if (ch === 'T') g.sprite(spr(open ? 'toyShelfOpen' : s.state.released[i] ? 'toyShelfGap' : 'toyShelf'), x, y);
      else if (ch === 'C') g.sprite(th.counter, x, y);
      else if (ch === 'd') {
        g.rect(x + 2, y + 14, 12, 2, C.black);
        g.sprite(spr('plant'), x, y + 1);
      } else if (ch === 'M') {
        g.sprite(spr('demoTv'), x, y);
        for (let j = 0; j < 8; j++) for (let k = 0; k < 12; k++) g.px(x + 2 + k, y + 2 + j, [C.black, C.sky, C.white, C.dblue][hash(k + tx * 31, j, Math.floor(s.t / 5)) & 3]!);
      } else if (ch === 'P') g.sprite(spr('pedestal'), x, y);
      else if (ch === 'L') {
        g.rect(x, y, 16, 16, s.inBooth ? [C.hotpink, C.azure, C.lime][(s.t >> 3) % 3]! : C.crimson);
        g.frame(x, y, 16, 16, C.yellow);
        g.rect(x + 7, y + 3, 1, 8, C.white);
        g.rect(x + 8, y + 3, 3, 2, C.white);
        g.rect(x + 4, y + 10, 4, 3, C.white);
      } else if (ch === 'D') {
        g.rect(x, y, 16, 16, C.black);
        g.rect(x, y + 4, 16, 10, C.crimson);
        g.rect(x, y + 6, 16, 1, C.salmon);
        g.rect(x, y + 11, 16, 1, C.salmon);
      }
      if (searchable && !open && game.run.power.radar && s.state.contents[i] === 'package' && (s.t >> 3) & 1) {
        g.box(x + 4, y + 1, 8, 13, C.red, C.black);
        drawText(g, '!', x + 4, y + 4, C.white);
      }
      if (i === s.reachable && searchable && (s.t >> 3) & 1) g.frame(x, y, 16, 16, C.white);
    });
  });
  centerTiny(g, 'EXIT', s.room.doorX, s.room.rows * TILE - 11, C.white);
}
function drawEgg(g: Surface, s: Store): void {
  const e = s.egg;
  const k = s.room.clerk;
  if (!e || !k || e.phase === 'gone') return;
  g.sprite(spr('clerk'), k.tx * TILE, k.ty * TILE);
  const p = s.room.pedestal!;
  if (e.phase === 'offer') {
    g.sprite(spr('joke' + s.jokeIndex), p.tx * TILE, p.ty * TILE - 4 - ((e.t >> 4) & 1));
    return;
  }
  const lines = wrapText(CLERK_LINE, 21);
  g.box(34, 40, 188, 12 + lines.length * 11, C.black, C.white);
  let left = e.chars;
  lines.forEach((l, i) => {
    drawText(g, l.slice(0, Math.max(0, left)), 44, 47 + i * 11, C.white);
    left -= l.length + 1;
  });
}
const sheet = (dir: Dir): string => (dir === 'up' ? 'Up' : dir === 'down' ? 'Down' : 'Side');
function drawAgent(g: Surface, a: Agent, game: Game): void {
  const x = Math.round(a.x) - 8;
  const y = Math.round(a.y) - 10;
  if (a.dying) {
    const d = (['down', 'left', 'up', 'right'] as const)[(a.dying >> 3) % 4]!;
    if (a.dying < 56 || a.dying & 2) g.sprite(spr('storeAgent' + sheet(d)), x, y, d === 'left', a.dying > 48 ? C.grey : -1);
    return;
  }
  if (a.hold) {
    g.sprite(spr('storeAgentHold'), x, y);
    const what = a.hold.what === 'joke' ? 'joke' + game.run.eggItem : a.hold.what;
    g.sprite(spr(what), x, y - 15);
    if ((a.hold.t >> 2) & 1) for (const [dx, dy] of [[-10, -14], [10, -18], [-7, -26], [8, -28]] as const) g.rect(a.x + dx, y + 14 + dy, 2, 2, C.yellow);
    return;
  }
  if (a.inv > 0 && (a.inv >> 2) & 1) return;
  const cinna = game.run.power.cinna;
  const tint = cinna > 0 && (cinna >> 2) & 1 ? [C.white, C.yellow, C.lorange][(cinna >> 3) % 3]! : -1;
  const shakeX = a.search ? (a.search.t >> 2) & 1 : 0;
  g.sprite(spr('storeAgent' + sheet(a.dir), a.walking ? a.anim / 7 : 0), x + shakeX, y, a.dir === 'left', tint);
  if (a.shootT) gun(g, a.x, a.y, a.dir, C.black);
  if (a.stun) stars(g, a.x, y - 2, a.stun);
}
function gun(g: Surface, x: number, y: number, dir: Dir, c: number): void {
  if (dir === 'left') g.rect(x - 11, y, 5, 2, c);
  else if (dir === 'right') g.rect(x + 6, y, 5, 2, c);
  else if (dir === 'up') g.rect(x + 3, y - 12, 2, 5, c);
  else g.rect(x - 4, y + 3, 2, 5, c);
}
function stars(g: Surface, x: number, y: number, t: number): void {
  for (let i = 0; i < 3; i++) {
    const a = t / 7 + (i * Math.PI * 2) / 3;
    g.rect(x + Math.cos(a) * 8 - 1, y + Math.sin(a) * 2, 2, 2, C.yellow);
  }
}
function drawGuard(g: Surface, q: Guard): void {
  const x = Math.round(q.x) - 8;
  const y = Math.round(q.y) - 10;
  if (q.state === 'dying') {
    if (q.t > 14 && q.t & 2) return;
    return g.sprite(q.kind === 'bot' ? spr('bot') : spr('storeSpyDown'), x, y + Math.min(4, q.t >> 2), false, q.t < 6 ? C.white : C.grey);
  }
  if (q.state === 'shriek') return g.sprite(spr('storeSpyShriek'), x + ((q.t >> 1) & 1), y + 2);
  if (q.kind === 'bot') g.sprite(spr('bot', q.anim / 8), x, y, false, q.hurt && (q.hurt >> 1) & 1 ? C.white : -1);
  else {
    g.sprite(spr('storeSpy' + sheet(q.dir), q.state === 'aim' ? 0 : q.anim / 8), x, y, q.dir === 'left');
    if (q.state === 'aim') {
      gun(g, q.x, q.y, q.dir, C.black);
      if ((q.t >> 2) & 1) {
        const [dx, dy] = { left: [-12, 0], right: [11, 0], up: [3, -13], down: [-4, 8] }[q.dir];
        g.rect(q.x + dx! - 1, q.y + dy! - 1, 3, 3, C.yellow);
      }
    }
  }
  if (q.stun) stars(g, q.x, y - 2, q.stun);
}
/** The strip under the room: where am I, what can I do. */
function drawPrompt(g: Surface, s: Store, game: Game): void {
  const y = STRIP_Y;
  g.rect(0, y, SCREEN_W, 48, C.black);
  g.rect(0, y, SCREEN_W, 2, THEMES[s.def.theme!].wall);
  centerText(g, s.def.name, SCREEN_W / 2, y + 8, C.yellow);
  drawTiny(g, FLOOR_NAMES[s.def.floor]!, 6, y + 9, C.grey);
  const q = s.a.search;
  if (q) {
    centerText(g, T.searching, SCREEN_W / 2, y + 21, C.white);
    g.box(68, y + 33, 120, 8, C.dark, C.white);
    g.rect(69, y + 34, Math.round((118 * q.t) / q.total), 6, C.lime);
  } else if (s.reachable >= 0) {
    if ((game.t >> 4) % 4) centerText(g, T.search, SCREEN_W / 2, y + 24, C.white);
  } else if (s.state.cleared) centerText(g, T.exit, SCREEN_W / 2, y + 24, C.lgreen);
}
