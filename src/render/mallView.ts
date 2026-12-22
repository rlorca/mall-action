/** The side-scrolling mall. World coordinates are shifted by the camera and the HUD. */
import { C } from '../art/palette';
import { SPRITES } from '../art/registry';
import { AGENT, AGENT_COLORS, SPY } from '../art/characters';
import {
  ANCHOR_X, BOOTH, cableY, CAR_H, DECOR, ESCALATORS, FLOOR_Y, FOUNTAINS, JANITOR_FLOOR,
  KIOSKS, MALL_H, MALL_W, SHAFT_IDS, SHAFT_W, SHAFTS, STORES, WAGON, WALKER_FLOOR, WET_HALF, doorX,
  nearestFloor, FLOOR_NAMES,
} from '../game/mall/layout';
import { classify } from '../game/mall/elevator';
import { HANG } from '../game/mall/arrival';
import { drawStorefront } from './storefront';
import { drawBubbles, drawPopups, drawPuffs } from './fxView';
import type { Gfx } from './gfx';
import type { Game, Level, Spy } from '../game/types';

export const HUD_H = 16;
const WALLS = [C.black, C.lavender, C.mint, C.palePink, C.cream, C.grey];
const STRIPES: readonly [number, number][] = [[0, 0], [C.periwinkle, C.hotPink], [C.seafoam, C.purple], [C.pink, C.teal], [C.orange, C.teal], [C.darkGrey, C.gold]];

export interface View {
  x: number;
  y: number;
}

function sx(v: View, wx: number): number {
  return Math.round(wx - v.x);
}
function sy(v: View, wy: number): number {
  return Math.round(wy - v.y) + HUD_H;
}
function visible(v: View, wx: number, w: number): boolean {
  return wx + w >= v.x - 2 && wx <= v.x + 258;
}

function sky(g: Gfx, v: View, clock: number): void {
  const bands: [number, number][] = [[0, C.black], [20, C.darkBlue], [44, C.darkPurple], [62, C.purple], [72, C.plum]];
  for (let i = 0; i < bands.length; i++) {
    const [y, col] = bands[i]!;
    const end = bands[i + 1]?.[0] ?? 80;
    g.rect(0, sy(v, y), 256, end - y, col);
    if (i > 0) g.dither(0, sy(v, y), 256, 3, bands[i - 1]![1], 2);
  }
  for (let i = 0; i < 46; i++) {
    const wx = (i * 131) % MALL_W;
    const wy = (i * 37) % 52;
    if (!visible(v, wx, 1) || (Math.floor(clock / 24) + i) % 7 === 0) continue;
    g.rect(sx(v, wx), sy(v, wy), 1, 1, i % 5 === 0 ? C.yellow : C.white);
  }
  // A distant skyline behind the mall.
  for (let i = 0; i < 16; i++) {
    const wx = 40 + i * 48;
    const h = 8 + ((i * 29) % 18);
    if (!visible(v, wx, 30)) continue;
    g.rect(sx(v, wx), sy(v, 80 - h), 30, h, C.darkTeal);
    g.rect(sx(v, wx), sy(v, 80 - h), 30, 1, C.teal);
    for (let k = 0; k < 5; k++) {
      if ((i + k) % 3) g.rect(sx(v, wx + 4 + (k % 3) * 8), sy(v, 80 - h + 3 + Math.floor(k / 3) * 6), 2, 2, C.olive);
    }
  }
}

/** The tall dark building the zip line starts from. */
function skyscraper(g: Gfx, v: View, clock: number): void {
  if (!visible(v, 0, 40)) return;
  g.rect(sx(v, 0), sy(v, 0), 30, 80, C.black);
  g.rect(sx(v, 28), sy(v, 0), 2, 80, C.darkGrey);
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 4; col++) {
      const lit = (row * 5 + col * 3 + Math.floor(clock / 180)) % 4;
      g.rect(sx(v, 3 + col * 6), sy(v, 4 + row * 6), 3, 3, lit === 0 ? C.darkGrey : lit === 1 ? C.olive : C.yellow);
    }
  }
}

function zipCable(g: Gfx, v: View): void {
  for (let x = 28; x <= ANCHOR_X; x += 1) g.rect(sx(v, x), sy(v, cableY(x)), 1, 1, C.lightGrey);
  g.sprite(SPRITES.anchorPost!, 0, sx(v, ANCHOR_X - 5), sy(v, FLOOR_Y[0]! - 28));
}

function corridor(g: Gfx, v: View, floor: number): void {
  const fy = FLOOR_Y[floor]!;
  const top = sy(v, fy - 44);
  if (top > 240 || sy(v, fy + 4) < HUD_H) return;
  const wall = WALLS[floor]!;
  g.rect(0, top, 256, 44, wall);
  const [s1, s2] = STRIPES[floor]!;
  if (floor === 5) {
    // Concrete parking level with painted lines and signs.
    g.rect(0, top, 256, 4, C.darkGrey);
    for (let x = -((v.x % 40) + 40) % 40; x < 256; x += 40) g.rect(x, top + 4, 1, 40, C.darkGrey);
    g.rect(0, sy(v, fy - 9), 256, 2, C.gold);
    for (let wx = 232; wx < MALL_W; wx += 192) {
      if (!visible(v, wx, 16)) continue;
      g.rect(sx(v, wx), sy(v, fy - 36), 13, 13, C.blue);
      g.text('P', sx(v, wx + 4), sy(v, fy - 33), C.white);
    }
    return;
  }
  // Ceiling tiles and an 80s zigzag at hip height.
  g.rect(0, top, 256, 2, C.darkGrey);
  for (let x = -((v.x % 16) + 16) % 16; x < 256; x += 16) g.rect(x, top, 1, 2, C.black);
  g.rect(0, top + 2, 256, 1, C.white);
  const offset = ((v.x % 12) + 12) % 12;
  for (let x = -offset - 12; x < 256; x += 12) {
    for (let i = 0; i < 6; i++) {
      g.rect(x + i, sy(v, fy - 16) + i, 1, 2, s1);
      g.rect(x + 6 + i, sy(v, fy - 11) - i, 1, 2, s1);
    }
  }
  g.rect(0, sy(v, fy - 7), 256, 1, s2);
  g.rect(0, sy(v, fy - 3), 256, 3, C.darkGrey);
}

function slab(g: Gfx, v: View, floor: number): void {
  const y = sy(v, FLOOR_Y[floor]!);
  if (y > 240 || y + 4 < HUD_H) return;
  if (floor === 0) {
    g.rect(0, y, 256, 4, C.darkGrey);
    g.rect(0, y, 256, 1, C.lightGrey);
    for (let x = -((v.x % 24) + 24) % 24; x < 256; x += 24) g.rect(x, y + 1, 1, 3, C.black);
    return;
  }
  g.rect(0, y, 256, 4, floor === 5 ? C.darkGrey : C.brown);
  g.rect(0, y, 256, 1, floor === 5 ? C.lightGrey : C.white);
  for (let x = -((v.x % 16) + 16) % 16; x < 256; x += 16) g.rect(x, y + 1, 8, 2, floor === 5 ? C.grey : C.lightOrange);
}

function shafts(g: Gfx, v: View, L: Level): void {
  for (const id of SHAFT_IDS) {
    const s = SHAFTS[id];
    if (!visible(v, s.x, SHAFT_W)) continue;
    const x = sx(v, s.x);
    const car = L.cars[id];
    const top = FLOOR_Y[s.top]! - 44;
    const bottom = FLOOR_Y[s.bottom]!;
    g.rect(x, sy(v, top), SHAFT_W, bottom - top + 4, C.black);
    for (let y = top + 6; y < bottom; y += 12) g.rect(x + 2, sy(v, y), SHAFT_W - 4, 1, C.darkGrey);
    // Cable down to the car.
    g.rect(x + SHAFT_W / 2, sy(v, top), 1, Math.max(0, car.y - CAR_H - top), C.lightGrey);
    // A machine-room hut on the roof.
    if (s.top === 0) {
      g.rect(x - 4, sy(v, top - 6), SHAFT_W + 8, 6, C.darkGrey);
      g.rect(x - 4, sy(v, top - 6), SHAFT_W + 8, 1, C.lightGrey);
    }
    for (let floor = s.top; floor <= s.bottom; floor++) {
      const fy = FLOOR_Y[floor]!;
      // Door frame and floor indicator.
      g.rect(x - 2, sy(v, fy - 44), 2, 44, C.lightGrey);
      g.rect(x + SHAFT_W, sy(v, fy - 44), 2, 44, C.lightGrey);
      g.rect(x - 2, sy(v, fy - 44), SHAFT_W + 4, 9, C.darkGrey);
      g.tiny(id + ' ' + FLOOR_NAMES[nearestFloor(car.y)], x + SHAFT_W / 2, sy(v, fy - 42), C.red, 'center');
      if (classify(car, floor) === 'grate') {
        g.rect(x, sy(v, fy), SHAFT_W, 1, C.white);
        for (let i = 1; i < SHAFT_W; i += 3) g.rect(x + i, sy(v, fy) + 1, 1, 3, C.lightGrey);
        g.rect(x, sy(v, fy) + 3, SHAFT_W, 1, C.grey);
      }
    }
  }
}

function carBack(g: Gfx, v: View, L: Level, id: (typeof SHAFT_IDS)[number]): void {
  const s = SHAFTS[id];
  if (!visible(v, s.x, SHAFT_W)) return;
  const car = L.cars[id];
  const x = sx(v, s.x);
  const y = sy(v, car.y);
  const auto = s.auto;
  g.rect(x, y - CAR_H, SHAFT_W, CAR_H + 3, auto ? C.wine : C.olive);
  g.rect(x + 2, y - CAR_H + 4, SHAFT_W - 4, CAR_H - 4, auto ? C.peach : C.cream);
  g.rect(x + 2, y - 20, SHAFT_W - 4, 2, auto ? C.wine : C.olive);
  g.rect(x + 7, y - CAR_H + 1, SHAFT_W - 14, 3, C.white);
  g.rect(x, y - CAR_H, SHAFT_W, 1, C.white);
  g.rect(x, y, SHAFT_W, 3, C.lightGrey);
  g.rect(x, y + 2, SHAFT_W, 1, C.darkGrey);
}

/** Doors: folded back when stopped, a see-through gate while moving. */
function carFront(g: Gfx, v: View, L: Level, id: (typeof SHAFT_IDS)[number]): void {
  const s = SHAFTS[id];
  if (!visible(v, s.x, SHAFT_W)) return;
  const car = L.cars[id];
  const x = sx(v, s.x);
  const y = sy(v, car.y);
  if (car.moving) {
    for (let i = 1; i < SHAFT_W; i += 5) g.rect(x + i, y - CAR_H + 4, 1, CAR_H - 4, C.lightGrey);
    g.rect(x, y - CAR_H + 4, SHAFT_W, 1, C.lightGrey);
    g.rect(x, y - 24, SHAFT_W, 1, C.grey);
  } else {
    g.rect(x, y - CAR_H + 4, 2, CAR_H - 4, C.lightGrey);
    g.rect(x + SHAFT_W - 2, y - CAR_H + 4, 2, CAR_H - 4, C.lightGrey);
  }
}

function escalators(g: Gfx, v: View, clock: number): void {
  for (const e of ESCALATORS) {
    const x0 = e.lower.x;
    const y0 = FLOOR_Y[e.lower.floor]!;
    const x1 = e.upper.x;
    const y1 = FLOOR_Y[e.upper.floor]!;
    if (!visible(v, Math.min(x0, x1) - 8, Math.abs(x1 - x0) + 16)) continue;
    const span = Math.abs(x1 - x0);
    const at = (t: number): [number, number] => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    for (let i = 0; i <= span; i += 1) {
      const [x, y] = at(i / span);
      g.rect(sx(v, x), sy(v, y), 1, 6, C.darkGrey);
      g.rect(sx(v, x), sy(v, y) + 6, 1, 1, C.black);
      g.rect(sx(v, x), sy(v, y - 13), 1, 2, C.black);
      g.rect(sx(v, x), sy(v, y - 14), 1, 1, C.lightGrey);
      if (i % 14 === 0) g.rect(sx(v, x), sy(v, y - 12), 1, 12, C.grey);
    }
    for (let i = (Math.floor(clock / 3) % 8); i < span; i += 8) {
      const [x, y] = at(i / span);
      g.rect(sx(v, x) - 3, sy(v, y) - 1, 7, 2, C.lightGrey);
      g.rect(sx(v, x) - 3, sy(v, y) + 1, 7, 1, C.grey);
    }
    for (const [x, y] of [[x0, y0], [x1, y1]] as const) g.rect(sx(v, x) - 6, sy(v, y), 12, 2, C.gold);
  }
}

function furniture(g: Gfx, v: View, L: Level, clock: number): void {
  for (const d of DECOR) {
    if (!visible(v, d.x - 16, 32)) continue;
    const fy = sy(v, FLOOR_Y[d.floor]!);
    const art = SPRITES[d.kind]!;
    g.anim(art, clock, sx(v, d.x) - Math.floor(art.w / 2), fy - art.h);
  }
  KIOSKS.forEach((k, i) => {
    if (!visible(v, k.x - 10, 20)) return;
    g.sprite(SPRITES.kiosk!, L.kioskCool[i]! > 0 ? 1 : Math.floor(clock / 30), sx(v, k.x) - 8, sy(v, FLOOR_Y[k.floor]!) - 28);
  });
  if (visible(v, BOOTH.x - 13, 26)) {
    g.anim(SPRITES.booth!, clock, sx(v, BOOTH.x) - 13, sy(v, FLOOR_Y[BOOTH.floor]!) - 40);
  }
  FOUNTAINS.forEach((f, i) => {
    if (!visible(v, f.x - 22, 44)) return;
    const art = SPRITES.fountain!;
    g.sprite(art, L.fountainCool[i]! > 0 ? 0 : Math.floor(clock / art.rate), sx(v, f.x) - 22, sy(v, FLOOR_Y[f.floor]!) - 22);
  });
  if (visible(v, WAGON.x - 34, 68)) {
    g.sprite(SPRITES.wagon!, 0, sx(v, WAGON.x) - 34, sy(v, FLOOR_Y[WAGON.floor]!) - 29);
    if (L.packages >= 6 && Math.floor(clock / 16) % 2) {
      g.text('↓', sx(v, WAGON.x) - 2, sy(v, FLOOR_Y[WAGON.floor]!) - 40, C.lime);
    }
  }
}

function lights(g: Gfx, v: View, L: Level, clock: number): void {
  for (const lamp of L.lamps) {
    if (!visible(v, lamp.x - 8, 16)) continue;
    const fy = FLOOR_Y[lamp.floor]!;
    const x = sx(v, lamp.x);
    const art = lamp.kind === 'disco' ? SPRITES.disco! : SPRITES.lamp!;
    if (lamp.state === 'gone') {
      // Shards, and a stump of cord.
      g.rect(x, sy(v, fy - 44), 1, 5, C.black);
      for (const [dx, dy] of [[-6, -1], [-3, -2], [0, -1], [4, -1], [7, -2]] as const) g.rect(x + dx, sy(v, fy + dy), 2, 1, C.white);
      continue;
    }
    if (lamp.state === 'hang') g.rect(x, sy(v, fy - 44), 1, 18, C.black);
    const frame = lamp.kind === 'disco' ? (lamp.state === 'roll' ? Math.floor(lamp.x / 5) : Math.floor(clock / 10)) : 0;
    g.sprite(art, frame, x - 7, sy(v, lamp.y) - 14);
    if (lamp.kind === 'disco' && lamp.state === 'hang') {
      // Sparkles on the dance floor.
      const k = Math.floor(clock / 12) + lamp.x;
      g.rect(x + ((k * 7) % 29) - 14, sy(v, fy - 4 - ((k * 3) % 30)), 2, 2, k % 2 ? C.cyan : C.hotPink);
    }
  }
}

function spy(g: Gfx, v: View, s: Spy): void {
  if (!visible(v, s.x - 8, 16)) return;
  const art = SPRITES.spy!;
  let frame = SPY.stand;
  if (s.state === 'walk' || s.state === 'emerge') frame = SPY.walk[Math.floor(s.x / 5) % 4]!;
  else if (s.state === 'aim') frame = s.aimHigh ? SPY.aimHigh : SPY.aimLow;
  else if (s.state === 'duck') frame = SPY.duck;
  else if (s.state === 'die') {
    if (s.t > 12 && s.t % 4 < 2) return;
    frame = s.t < 10 ? SPY.die1 : SPY.die2;
  }
  const x = sx(v, s.x) - 8;
  const y = sy(v, FLOOR_Y[s.floor]!) - 24;
  g.sprite(art, frame, x, y, { flip: s.dir < 0 });
  if (s.state === 'aim' && Math.floor(s.t / 5) % 2 === 0) {
    g.text('!', sx(v, s.x) - 2, y - 7, C.red, { shadow: C.white });
  }
}

function playerFrame(L: Level): number {
  const p = L.player;
  const a = L.arrival;
  if (a) {
    if (a.phase === 'zip') return AGENT.hang;
    if (a.phase === 'drop') return AGENT.jump;
    if (a.phase === 'land') return AGENT.duck;
    return AGENT.selfie;
  }
  if (p.state === 'dying') return p.deathT < 24 ? AGENT.die1 : AGENT.die2;
  if (p.state === 'air') return p.kick ? AGENT.kick : p.shootT > 0 ? AGENT.shoot : AGENT.jump;
  if (p.slide !== 0 && p.kick) return AGENT.kick;
  if (p.duck) return p.shootT > 0 ? AGENT.duckShoot : AGENT.duck;
  if (p.shootT > 0) return AGENT.shoot;
  if (p.walkT > 0 && p.state === 'ground') return AGENT.walk[Math.floor(p.walkT / 6) % 4]!;
  return AGENT.stand;
}

function player(g: Gfx, v: View, game: Game, L: Level): void {
  const p = L.player;
  const run = game.run!;
  if (p.state === 'booth') return;
  if (p.invuln > 0 && p.state !== 'dying' && Math.floor(p.invuln / 4) % 2 === 0) return;
  let colors: readonly number[] | undefined;
  if (run.powers.star > 0) {
    const k = Math.floor(game.frame / 4) % 3;
    colors = k === 0 ? AGENT_COLORS : k === 1 ? [C.wine, C.gold, C.white] : [C.darkBlue, C.cyan, C.white];
  }
  const y = L.arrival?.phase === 'zip' ? p.y - HANG - 2 : p.y - 24;
  g.sprite(SPRITES.agent!, playerFrame(L), sx(v, p.x) - 8, sy(v, y), { flip: p.dir < 0, colors });
  if (run.powers.armor && p.state !== 'dying') g.rect(sx(v, p.x) - 3, sy(v, p.y) - 13, 6, 2, C.skyBlue);
  if (p.frozen > 0) {
    g.tiny('CUFFED', sx(v, p.x), sy(v, p.y) - 31, Math.floor(game.frame / 8) % 2 ? C.white : C.red, 'center');
  }
  if (run.powers.speed && p.walkT > 0 && game.frame % 6 < 3) {
    g.rect(sx(v, p.x) - p.dir * 10, sy(v, p.y) - 6, 3, 1, C.white);
    g.rect(sx(v, p.x) - p.dir * 12, sy(v, p.y) - 3, 4, 1, C.white);
  }
}

function people(g: Gfx, v: View, game: Game, L: Level): void {
  const jy = sy(v, FLOOR_Y[JANITOR_FLOOR]!);
  for (const w of L.wet) {
    g.rect(sx(v, w.x - WET_HALF), jy - 1, WET_HALF * 2, 2, C.skyBlue);
    for (let i = 3; i < WET_HALF * 2; i += 9) g.rect(sx(v, w.x - WET_HALF) + i, jy - 1, 3, 1, C.white);
    g.sprite(SPRITES.wetSign!, 0, sx(v, w.x + WET_HALF - 10), jy - 14);
  }
  g.sprite(SPRITES.janitor!, L.janitor.mop > 0 ? Math.floor(L.janitor.mop / 8) : Math.floor(L.janitor.x / 4),
    sx(v, L.janitor.x) - 8, jy - 24, { flip: L.janitor.dir < 0 });

  L.walkers.forEach((w, i) => {
    g.anim(SPRITES[i === 0 ? 'walkerPurple' : 'walkerTeal']!, game.frame + i * 5, sx(v, w.x) - 8,
      sy(v, FLOOR_Y[WALKER_FLOOR]!) - 24, { flip: w.dir < 0 });
  });

  const cop = L.cop;
  const cy = sy(v, FLOOR_Y[cop.floor]!);
  g.anim(SPRITES.cop!, cop.chase > 0 ? game.frame * 2 : game.frame, sx(v, cop.x) - 8, cy - 24, { flip: cop.dir < 0 });
  if (cop.chase > 0) g.rect(sx(v, cop.x) - 2, cy - 27, 4, 3, Math.floor(game.frame / 6) % 2 ? C.red : C.blue);
}

function things(g: Gfx, v: View, game: Game, L: Level): void {
  for (const c of L.coins) g.anim(c.gold ? SPRITES.goldCoin! : SPRITES.coin!, game.frame, sx(v, c.x) - 4, sy(v, c.y) - 8);
  for (const d of L.drops) {
    if (d.t > 420 && d.t % 8 < 4) continue;
    g.sprite(SPRITES[d.kind]!, 0, sx(v, d.x) - 8, sy(v, d.y) - 16);
  }
  for (const b of L.bullets) {
    const x = sx(v, b.x);
    const y = sy(v, b.y);
    if (b.owner === 'player') {
      g.rect(x - 2, y - 1, 5, 2, C.gold);
      g.rect(x + (b.vx > 0 ? 1 : -2), y - 1, 2, 2, C.white);
    } else {
      g.rect(x - 2, y - 1, 4, 3, C.red);
      g.rect(x - 1, y, 2, 1, C.white);
    }
  }
}

function darkness(g: Gfx, v: View, L: Level): void {
  for (const d of L.dark) {
    const fy = FLOOR_Y[d.floor]!;
    // Lights out: near black, fading back in at the end.
    if (d.t > 24) {
      g.dither(sx(v, d.x0), sy(v, fy - 44), d.x1 - d.x0, 44, C.black, 3);
      g.dither(sx(v, d.x0) + 1, sy(v, fy - 44), d.x1 - d.x0 - 1, 44, C.black, 2);
    } else g.dither(sx(v, d.x0), sy(v, fy - 44), d.x1 - d.x0, 44, C.black, d.t > 12 ? 3 : 2);
  }
}

export function drawMall(g: Gfx, game: Game, v: View): void {
  const L = game.level!;
  const clock = game.frame;
  g.clear(C.black);
  sky(g, v, clock);
  skyscraper(g, v, clock);
  for (let f = 1; f < FLOOR_Y.length; f++) corridor(g, v, f);
  zipCable(g, v);
  for (let f = 0; f < FLOOR_Y.length; f++) slab(g, v, f);
  if (v.y + 224 > MALL_H - 16) g.rect(0, sy(v, FLOOR_Y[5]! + 4), 256, 16, C.black);
  shafts(g, v, L);
  for (const s of STORES) {
    if (!visible(v, s.x, 80) || sy(v, FLOOR_Y[s.floor]!) < HUD_H - 4 || sy(v, FLOOR_Y[s.floor]! - 44) > 240) continue;
    const doorOpen = L.spies.some((p) => p.state === 'emerge' && p.floor === s.floor && p.x === doorX(s));
    drawStorefront(g, s, sx(v, s.x), sy(v, FLOOR_Y[s.floor]!), {
      clock, cleared: !!L.cleared[s.id], doorOpen, blackFriday: !!game.run?.blackFriday,
    });
  }
  furniture(g, v, L, clock);
  lights(g, v, L, clock);
  for (const id of SHAFT_IDS) carBack(g, v, L, id);
  escalators(g, v, clock);
  people(g, v, game, L);
  for (const s of L.spies) spy(g, v, s);
  player(g, v, game, L);
  for (const id of SHAFT_IDS) carFront(g, v, L, id);
  things(g, v, game, L);
  darkness(g, v, L);
  const project = (x: number, y: number): [number, number] => [sx(v, x), sy(v, y)];
  drawPuffs(g, game.fx, project);
  drawPopups(g, game.fx, project);
  drawBubbles(g, game.fx, project);
}
