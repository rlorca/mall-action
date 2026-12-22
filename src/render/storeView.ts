/** The top-down store room and the message strip below it. */
import { C } from '../art/palette';
import { SPRITES } from '../art/registry';
import { TOP, TOPSPY } from '../art/characters';
import {
  BOOTH_PAD, DOORMAT, FITTING_CLOSED, FITTING_OPEN, THEME_TILES, TOY_SHELF, TOY_SHELF_OPEN,
} from '../art/tiles';
import { TEXT, CLERK_LINES } from '../game/copy';
import { storeDef } from '../game/mall/layout';
import { EGG, ROOMS, tileAt, TILE } from '../game/store/rooms';
import { findFixture } from '../game/store/store';
import { drawBubbles, drawPopups, drawPuffs } from './fxView';
import { ADVANCE } from '../art/font';
import type { Gfx } from './gfx';
import type { Fixture, Game, Guard, StoreSession } from '../game/types';

const TOP_Y = 16;

function fixtureAt(fixtures: Fixture[], tx: number, ty: number): Fixture | undefined {
  return fixtures.find((f) => f.tx === tx && f.ty === ty);
}

function room(g: Gfx, game: Game, S: StoreSession, ox: number, oy: number): void {
  const t = ROOMS[S.id]!;
  const theme = THEME_TILES[t.theme];
  const fixtures = game.level!.rooms[S.id]!.fixtures;
  for (let ty = 0; ty < t.rows.length; ty++) {
    for (let tx = 0; tx < t.rows[ty]!.length; tx++) {
      const ch = tileAt(t, tx, ty);
      const x = ox + tx * TILE;
      const y = oy + ty * TILE;
      g.tile(theme.floor, x, y);
      const f = fixtureAt(fixtures, tx, ty);
      if (ch === '#') g.tile(theme.wall, x, y);
      else if (ch === 'D') g.tile(DOORMAT, x, y);
      else if (ch === 'F') g.tile(f?.opened ? theme.fOpen : theme.f, x, y);
      else if (ch === 'G') g.tile(f?.opened ? theme.gOpen : theme.g, x, y);
      else if (ch === 'R') g.tile(f?.opened ? FITTING_OPEN : FITTING_CLOSED, x, y);
      else if (ch === 'T') g.tile(f?.opened ? TOY_SHELF_OPEN : TOY_SHELF, x, y);
      else if (ch === 'C') g.tile(theme.counter, x, y);
      else if (ch === 'X') g.tile(theme.decor, x, y);
      else if (ch === 'L') g.tile(BOOTH_PAD, x, y);
      // Soft shadow under the top wall.
      if (ch !== '#' && ty === 1) g.dither(x, y, TILE, 3, C.black, 2);
    }
  }
}

function radarMarks(g: Gfx, game: Game, S: StoreSession, ox: number, oy: number): void {
  if (!game.run!.powers.radar || Math.floor(game.frame / 12) % 2) return;
  for (const f of game.level!.rooms[S.id]!.fixtures) {
    if (f.opened || f.content.type !== 'package') continue;
    const x = ox + f.tx * TILE + 8;
    const y = oy + f.ty * TILE;
    g.rect(x - 4, y - 6, 9, 11, C.black);
    g.text('!', x - 2, y - 4, C.yellow);
  }
}

function eggScene(g: Gfx, game: Game, S: StoreSession, ox: number, oy: number): void {
  const egg = S.egg!;
  if (egg.phase !== 'gone') {
    for (const tv of EGG.tvs) g.sprite(SPRITES.demoTv!, Math.floor(game.frame / 4) + tv.tx, ox + tv.tx * TILE, oy + tv.ty * TILE);
    g.sprite(SPRITES.clerk!, 0, ox + EGG.clerk.x - 8, oy + EGG.clerk.y - 12);
  }
  if (egg.phase === 'wait') {
    g.sprite(SPRITES.pedestal!, 0, ox + EGG.pedestal.x - 8, oy + EGG.pedestal.y - 4);
    const icon = SPRITES[iconFor(egg.item)]!;
    g.sprite(icon, 0, ox + EGG.pedestal.x - 8, oy + EGG.pedestal.y - 18 + (Math.floor(game.frame / 20) % 2));
  }
  if (egg.phase === 'type') {
    const w = 20 * ADVANCE + 16;
    const x = Math.floor((256 - w) / 2);
    g.panel(x, oy + 78, w, 32, C.black, C.white);
    let left = egg.chars;
    CLERK_LINES.forEach((line, i) => {
      const shown = line.slice(0, Math.max(0, left));
      left -= line.length;
      g.text(shown, x + 8, oy + 85 + i * 11, C.white);
    });
  }
}

const ICONS: Record<string, string> = {
  'EXPIRED COUPON': 'coupon',
  'PRE-OWNED STRATEGY GUIDE': 'guide',
  'PET ROCK': 'petrock',
  'MOOD RING': 'moodring',
  '1 SHARE (DOWN 99%)': 'share',
};
function iconFor(item: string): string {
  return ICONS[item] ?? 'coupon';
}

function guard(g: Gfx, game: Game, gd: Guard, ox: number, oy: number): void {
  const x = Math.round(ox + gd.x - 8);
  const y = Math.round(oy + gd.y - 10);
  if (gd.state === 'die') {
    if (gd.t % 4 < 2) g.sprite(SPRITES.topSpy!, 0, x, y);
    g.sprite(SPRITES.puff!, Math.min(3, gd.t >> 2), x, y);
    return;
  }
  if (gd.kind === 'bot') {
    const colors = gd.flash > 0 && gd.flash % 4 < 2 ? [C.white, C.white, C.red] : undefined;
    g.anim(SPRITES.bot!, game.frame, x, y, { colors });
  } else if (gd.state === 'change') {
    g.sprite(SPRITES.changingSpy!, 0, x, y);
  } else {
    const moving = gd.x !== gd.tx || gd.y !== gd.ty;
    const frame = gd.state === 'aim' ? TOPSPY.aim[gd.dir]
      : TOPSPY[gd.dir][moving && gd.stun === 0 ? Math.floor(game.frame / 8) % 2 : 0]!;
    g.sprite(SPRITES.topSpy!, frame, x, y, { flip: gd.dir === 'left' });
    if (gd.state === 'aim' && Math.floor(gd.t / 5) % 2 === 0) g.text('!', x + 6, y - 8, C.red, { shadow: C.white });
  }
  if (gd.stun > 0) {
    const a = game.frame / 8;
    for (let i = 0; i < 3; i++) g.rect(x + 8 + Math.cos(a + i * 2.1) * 6, y - 2 + Math.sin(a + i * 2.1) * 2, 2, 2, C.yellow);
  }
}

function agent(g: Gfx, game: Game, S: StoreSession, ox: number, oy: number): void {
  const run = game.run!;
  const x = Math.round(ox + S.x - 8);
  const y = Math.round(oy + S.y - 10);
  if (S.death > 0) {
    if (S.death < 50 || S.death % 4 < 2) g.sprite(SPRITES.topAgent!, TOP.down[Math.floor(S.death / 4) % 2]!, x, y, { flip: Math.floor(S.death / 8) % 2 === 0 });
    g.sprite(SPRITES.puff!, Math.min(3, S.death >> 3), x, y);
    return;
  }
  if (S.invuln > 0 && Math.floor(S.invuln / 4) % 2 === 0) return;
  const colors = run.powers.star > 0 && Math.floor(game.frame / 4) % 2 ? [C.wine, C.gold, C.white] : undefined;
  if (S.hold || S.egg?.phase === 'hold') {
    g.sprite(SPRITES.topAgent!, TOP.hold, x, y, { colors });
    const icon = S.hold ? (S.hold.icon === 'package' ? 'package' : S.hold.icon) : iconFor(S.egg!.item);
    g.sprite(SPRITES[icon]!, 0, x, y - 15);
    return;
  }
  const step = S.walkT > 0 ? Math.floor(S.walkT / 8) % 2 : 0;
  g.sprite(SPRITES.topAgent!, TOP[S.dir][step]!, x, y, { flip: S.dir === 'left', colors });
  if (S.shootT > 4) {
    const dx = S.dir === 'left' ? -9 : S.dir === 'right' ? 9 : 0;
    const dy = S.dir === 'up' ? -9 : S.dir === 'down' ? 9 : 0;
    g.rect(x + 7 + dx, y + 9 + dy, 2, 2, C.yellow);
  }
  if (S.stun > 0) {
    g.text('?', x + 6, y - 8, C.yellow, { shadow: C.black });
  }
  if (run.powers.armor) g.rect(x + 5, y + 8, 6, 2, C.skyBlue);
}

function strip(g: Gfx, game: Game, S: StoreSession): void {
  const def = storeDef(S.id);
  const y = 192;
  g.rect(0, y, 256, 48, C.black);
  g.rect(0, y, 256, 1, C.lightGrey);
  g.text(def.name, 128, y + 5, C.gold, { align: 'center' });
  if (S.search) {
    g.text(TEXT.searching, 128, y + 18, C.white, { align: 'center' });
    g.box(78, y + 29, 100, 7, C.lightGrey);
    g.rect(80, y + 31, Math.round((96 * S.search.t) / S.search.dur), 3, C.lime);
  } else if (!S.hold && S.death === 0 && !S.egg && S.stun === 0 && findFixture(game, S)) {
    g.text(TEXT.pressSearch, 128, y + 20, Math.floor(game.frame / 20) % 2 ? C.white : C.cyan, { align: 'center' });
  }
  const cleared = !!game.level!.cleared[S.id];
  const status = def.role === 'shop' ? 'POWER-UP SHOP' : cleared ? 'PACKAGE SECURED' : 'PACKAGE HIDDEN HERE';
  g.text(status, 128, y + 38, def.role === 'shop' ? C.periwinkle : cleared ? C.green : C.peach, { align: 'center' });
}

export function drawStore(g: Gfx, game: Game, shakeX: number, shakeY: number): void {
  const S = game.store!;
  g.clear(C.black);
  const ox = -S.cam.x + shakeX;
  const oy = TOP_Y - S.cam.y + shakeY;
  room(g, game, S, ox, oy);
  if (S.egg) eggScene(g, game, S, ox, oy);
  radarMarks(g, game, S, ox, oy);

  for (const toy of S.toys) g.anim(SPRITES.toy!, game.frame, ox + toy.x - 6, oy + toy.y - 7, { flip: toy.dir === 'left' });
  const behind = S.guards.filter((gd) => gd.y <= S.y);
  const inFront = S.guards.filter((gd) => gd.y > S.y);
  for (const gd of behind) guard(g, game, gd, ox, oy);
  agent(g, game, S, ox, oy);
  for (const gd of inFront) guard(g, game, gd, ox, oy);

  for (const b of S.bullets) {
    const x = ox + b.x;
    const y = oy + b.y;
    if (b.shoe) g.anim(SPRITES.shoe!, game.frame, x - 4, y - 4);
    else if (b.owner === 'player') {
      g.rect(x - 1, y - 1, 3, 3, C.gold);
      g.rect(x, y, 1, 1, C.white);
    } else {
      g.rect(x - 2, y - 2, 4, 4, C.red);
      g.rect(x - 1, y - 1, 2, 2, C.white);
    }
  }
  if (S.search) {
    const f = game.level!.rooms[S.id]!.fixtures[S.search.i]!;
    const x = ox + f.tx * TILE;
    const y = oy + f.ty * TILE - 5;
    g.rect(x, y, 16, 4, C.black);
    g.rect(x + 1, y + 1, Math.round((14 * S.search.t) / S.search.dur), 2, C.lime);
  }
  const project = (x: number, y: number): [number, number] => [ox + x, oy + y];
  drawPuffs(g, game.fx, project);
  drawPopups(g, game.fx, project);
  drawBubbles(g, game.fx, project);
  strip(g, game, S);
}
