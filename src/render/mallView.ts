import { spr } from '../art/registry';
import { centerTiny, drawTiny } from '../core/font';
import { C } from '../core/palette';
import { hash } from '../core/rng';
import type { Surface } from '../core/surface';
import { ARRIVAL_POSTS, FLOOR_NAMES, T } from '../game/copy';
import type { Game } from '../game/game';
import {
  BENCHES, BOOTH, CEIL, ESCALATORS, FLOORS, FOUNTAINS, HUD_H, KIOSKS, LEVEL_H, LEVEL_W, PILLARS, PLANTS, SCREEN_W, SHAFTS, SHAFT_W, STORES,
  VIEW_H, WAGON, WALL, ZIP, doorX, floorY, storeDef,
} from '../game/layout';
import { SLIP_W, type Mall, type Player, type Spy } from '../game/mall';
import { drawBubbles, drawPopups, nightSky } from './common';
import { drawStorefront } from './storefronts';
import { drawSpygram } from './spygram';

/** Per floor: wall, wall pattern, skirting. */
const WALLS: readonly (readonly [number, number, number])[] = [
  [C.black, C.black, C.black], [C.lviolet, C.violet, C.dviolet], [C.teal, C.dteal, C.dteal], [C.violet, C.dviolet, C.purpleNight],
  [C.lorange, C.orange, C.wood], [C.dgrey, C.dark, C.dark],
];

export function drawMall(g: Surface, game: Game): void {
  const m = game.mall;
  const t = m.t;
  const shake = game.run.shake;
  const sx = shake ? ((t >> 1) & 1 ? 2 : -2) : 0;
  const sy = shake ? ((t >> 2) & 1 ? 1 : -1) : 0;
  const camX = Math.round(m.camX);
  const camY = Math.round(m.camY);
  g.clip(0, HUD_H, SCREEN_W, VIEW_H);
  g.origin(-camX + sx, HUD_H - camY + sy);
  drawBackdrop(g, t);
  for (let f = 1; f < FLOORS; f++) drawFloor(g, f);
  drawFurniture(g, m, t);
  for (const s of STORES)
    drawStorefront(g, s, s.x, floorY(s.floor), t, {
      cleared: game.run.stores.get(s.id)?.cleared ?? false, doorOpen: m.doorOpen.get(s.id) ?? 0, sale: game.run.blackFriday, radar: game.run.power.radar,
    });
  for (const e of ESCALATORS) drawEscalator(g, e, t);
  for (const w of m.wet) drawWet(g, w.x, w.t, t);
  SHAFTS.forEach((_, i) => drawShaft(g, m, i));
  drawLamps(g, m, t);
  if (m.p.mode === 'booth') drawBoothInUse(g, t);

  for (const s of m.spies) drawSpy(g, s);
  drawPeople(g, m);
  for (const d of m.drops) if (d.t < 480 || (d.t >> 2) & 1) g.sprite(spr(d.id), d.x - 8, d.y - 17 - ((d.t >> 3) & 1));
  for (const c of m.coins) if (c.t < 400 || (c.t >> 2) & 1) g.sprite(spr(c.gold ? 'goldCoin' : 'coin', c.t / 5), c.x - (c.gold ? 5 : 3), c.y - (c.gold ? 7 : 3));
  drawPlayer(g, m, game);
  SHAFTS.forEach((_, i) => drawCarFront(g, m, i));
  for (const b of m.bullets) g.sprite(spr(b.mine ? 'bullet' : 'enemyBullet'), b.x - 2, b.y - (b.mine ? 0 : 1));
  for (const s of m.shards)
    for (let i = 0; i < 10; i++) {
      const a = (hash(i, s.x) % 100) / 50 - 1;
      g.rect(s.x + a * s.t * 1.4, s.y - 3 - (hash(i, 3) % 10) + s.t * 0.4 - (10 - s.t) * 0.3, 2, 1, i & 1 ? C.white : s.disco ? C.orchid : C.yellow);
    }
  for (const d of m.dark) g.shade(d.x0, floorY(d.floor) - CEIL, d.x1 - d.x0, CEIL, d.t < 12 ? 1 : 2);
  drawPopups(g, m.popups);

  g.origin(0, HUD_H);
  drawBubbles(g, m.bubbles, camX, camY, VIEW_H);
  if (m.kioskPanel) drawKioskPanel(g, m, game);
  if (m.stripT > 0) drawStrip(g, m.stripT);
  if (m.p.mode === 'selfie') drawSpygram(g, ARRIVAL_POSTS[m.post]!, m.p.t, 'roof');
  g.origin(0, 0);
  g.clip();
}

function drawBackdrop(g: Surface, t: number): void {
  nightSky(g, 0, floorY(0), LEVEL_W, t);
  g.disc(560, 24, 11, C.lyellow);
  g.disc(565, 21, 9, C.night);
  // Distant skyline.
  for (let i = 0; i < 26; i++) {
    const w = 18 + (hash(i, 1) % 20);
    const h = 10 + (hash(i, 2) % 26);
    const x = i * 30 + 44;
    g.rect(x, 96 - h, w, h, C.ink);
    for (let k = 0; k < 5; k++) if (hash(i, k, 9) & 1) g.px(x + 3 + (hash(i, k) % (w - 5)), 96 - h + 3 + (hash(k, i) % Math.max(1, h - 5)), C.yellow);
  }
  // The skyscraper the zip line starts from.
  g.rect(0, 0, 36, 96, C.dark);
  g.rect(36, 0, 2, 96, C.ink);
  for (let y = 4; y < 92; y += 8) for (let x = 3; x < 34; x += 8) g.rect(x, y, 5, 4, hash(x, y) % 3 ? C.ink : hash(x, y, 1) % 2 ? C.lyellow : C.yellow);
  g.line(ZIP.x0, ZIP.y0, ZIP.x1, ZIP.y1, C.light);
  // Anchor post, roof clutter and the big neon sign.
  const r = floorY(0);
  g.rect(ZIP.postX - 1, ZIP.y1 - 3, 3, r - ZIP.y1 + 3, C.light);
  g.rect(ZIP.postX - 4, r - 3, 9, 3, C.grey);
  for (const x of [232, 392, 700]) {
    g.box(x, r - 16, 30, 16, C.light, C.dark);
    g.box(x + 3, r - 13, 11, 10, C.dark, C.black);
    g.rect(x + 3, r - 9 + ((t >> 2) % 3), 11, 1, C.light);
    g.rect(x + 18, r - 12, 9, 1, C.dark);
    g.rect(x + 18, r - 9, 9, 1, C.dark);
  }
  const lit = t % 200 > 8 && t % 200 !== 14;
  g.rect(520, r - 14, 2, 14, C.dark);
  g.rect(616, r - 14, 2, 14, C.dark);
  g.box(508, r - 40, 122, 27, C.ink, C.dgrey);
  const NEON = ['#...#..###..#....#...', '##.##.#...#.#....#...', '#.#.#.#####.#....#...', '#...#.#...#.#....#...', '#...#.#...#.####.####'];
  NEON.forEach((row, y) => [...row].forEach((c, x) => c === '#' && g.rect(516 + x * 5, r - 37 + y * 4, 5, 4, lit ? (y < 2 ? C.pink : C.hotpink) : C.maroon)));
}
function slab(g: Surface, f: number): void {
  const y = floorY(f);
  g.rect(0, y, LEVEL_W, 1, f === 0 ? C.light : C.white);
  g.rect(0, y + 1, LEVEL_W, 2, f === 0 ? C.grey : C.silver);
  g.rect(0, y + 3, LEVEL_W, 1, C.black);
}
function drawFloor(g: Surface, f: number): void {
  const y = floorY(f);
  const top = y - CEIL;
  if (!g.visible(0, top, LEVEL_W, CEIL + 8)) return;
  const [wall, pat, skirt] = WALLS[f]!;
  g.rect(0, top, LEVEL_W, CEIL, wall);
  if (f === 5) {
    for (let x = 0; x < LEVEL_W; x += 24) g.rect(x, top + 14, 1, 24, pat);
    g.rect(0, top + 13, LEVEL_W, 1, pat);
    g.rect(0, y - 10, LEVEL_W, 2, C.yellow);
    for (const x of PILLARS) {
      g.rect(x - 7, top, 14, CEIL, C.light);
      g.rect(x + 4, top, 3, CEIL, C.grey);
      for (let i = 0; i < 14; i += 4) g.rect(x - 7, y - 16 + i, 14, 2, i & 4 ? C.black : C.yellow);
      centerTiny(g, 'P' + (1 + (x % 7)), x - 1, top + 12, C.maroon);
    }
    for (let x = 60; x < LEVEL_W; x += 96) {
      g.rect(x - 14, top + 2, 28, 2, C.dark);
      g.rect(x - 12, top + 4, 24, 1, C.white);
    }
  } else {
    for (let x = 4; x < LEVEL_W; x += 16) for (let yy = top + 8; yy < y - 10; yy += 12) g.rect(x + ((yy - top) % 24 ? 8 : 0), yy, 2, 2, pat);
    g.rect(0, y - 8, LEVEL_W, 1, pat);
    g.rect(0, y - 7, LEVEL_W, 7, skirt);
    g.rect(0, top, LEVEL_W, 2, skirt);
  }
  for (const x of [0, LEVEL_W - WALL]) {
    g.rect(x, top, WALL, CEIL, C.dgrey);
    for (let i = 0; i < CEIL; i += 6) g.rect(x, top + i, WALL, 1, C.dark);
    centerTiny(g, FLOOR_NAMES[f]!, x + 8, y - 30, C.yellow);
  }
  if (f === 1) slab(g, 0);
  slab(g, f);
  if (f === 5) g.rect(0, y + 4, LEVEL_W, LEVEL_H - y, C.dark);
}
function drawFurniture(g: Surface, m: Mall, t: number): void {
  for (const p of PLANTS) g.sprite(spr('plant'), p.x - 8, floorY(p.floor) - 14);
  for (const b of BENCHES) g.sprite(spr('bench'), b.x - 15, floorY(b.floor) - 12);
  KIOSKS.forEach((k, i) => {
    g.sprite(spr('kiosk', m.kiosks[i]!.cooldown ? 0 : t / 20), k.x - 9, floorY(k.floor) - 30);
    drawTiny(g, '?', k.x - 1, floorY(k.floor) - 36, C.white);
  });
  FOUNTAINS.forEach((f, i) => g.sprite(spr('fountain', m.fountains[i]!.cooldown ? 0 : t / 6), f.x - 20, floorY(f.floor) - 24));
  g.sprite(spr('booth'), BOOTH.x - 14, floorY(BOOTH.floor) - 38);
  centerTiny(g, 'PHOTO', BOOTH.x + 0.5, floorY(BOOTH.floor) - 34, C.crimson);
  g.sprite(spr('wagon'), WAGON.x - 28, floorY(5) - 24);
}
function drawBoothInUse(g: Surface, t: number): void {
  const y = floorY(BOOTH.floor);
  g.rect(BOOTH.x - 11, y - 27, 13, 25, C.maroon);
  for (let i = 0; i < 13; i += 3) g.rect(BOOTH.x - 11 + i, y - 27, 2, 25, C.hotpink);
  g.rect(BOOTH.x - 9, y - 4, 4, 3, C.black);
  g.rect(BOOTH.x - 4, y - 4, 4, 3, C.black);
  if (t % 60 < 5) g.rect(BOOTH.x - 12, y - 36, 24, 34, C.white);
}
function drawEscalator(g: Surface, e: (typeof ESCALATORS)[number], t: number): void {
  const y0 = floorY(e.lower);
  const y1 = floorY(e.upper);
  if (!g.visible(Math.min(e.bottomX, e.topX) - 12, y1 - 16, 100, 66)) return;
  const n = 72;
  const dir = Math.sign(e.topX - e.bottomX);
  g.rect(e.topX - 12, y1, 24, 4, C.black);
  for (let i = 0; i <= n; i++) {
    const x = e.bottomX + dir * i;
    const y = y0 - (i / n) * (y0 - y1);
    g.rect(x, y, 1, Math.min(9, y0 - y + 1), C.dark);
    if (y + 9 < y0) g.rect(x, y + 9, 1, 1, C.black);
    const step = (i + Math.floor(t / 2)) % 8;
    g.rect(x, y - (step < 4 ? 1 : 0), 1, 3, step === 0 ? C.yellow : C.light);
    if (y - 13 > y1 - 14) g.rect(x, y - 13, 1, 2, C.crimson);
    if (i % 12 === 0) g.rect(x, y - 11, 1, 10, C.grey);
  }
  for (const [x, y] of [[e.bottomX, y0], [e.topX, y1]] as const) {
    g.rect(x - 10, y, 20, 1, C.yellow);
    g.rect(x - 8, y + 1, 16, 1, C.black);
  }
  const up = (t >> 4) & 1;
  drawTiny(g, '↑', e.bottomX - dir * 12 - 1, y0 - 24 - up, C.yellow);
}
function drawWet(g: Surface, x: number, left: number, t: number): void {
  const y = floorY(4);
  if (left < 60 && (left >> 2) & 1) return;
  g.rect(x, y, SLIP_W, 2, C.sky);
  g.rect(x + 3, y - 1, SLIP_W - 6, 1, C.lsky);
  for (let i = 0; i < 4; i++) g.rect(x + 5 + i * 11 + ((t >> 4) & 1), y, 4, 1, C.white);
  g.sprite(spr('wetSign'), x + SLIP_W / 2 - 4, y - 9);
}
function drawShaft(g: Surface, m: Mall, i: number): void {
  const s = SHAFTS[i]!;
  const car = m.cars[i]!;
  const y0 = floorY(s.top) - CEIL;
  const y1 = floorY(s.bottom);
  if (!g.visible(s.x, y0 - 6, SHAFT_W, y1 - y0 + 6)) return;
  if (s.top === 0) {
    g.rect(s.x - 4, y0 - 4, SHAFT_W + 8, 5, C.dgrey);
    g.rect(s.x - 4, y0 - 4, SHAFT_W + 8, 1, C.light);
  }
  g.rect(s.x, y0, SHAFT_W, y1 - y0, C.ink);
  for (let y = y0; y < y1; y += 8) {
    g.rect(s.x, y, 2, 1, C.dark);
    g.rect(s.x + SHAFT_W - 2, y, 2, 1, C.dark);
  }
  g.rect(s.x + 14, y0, 1, car.y - CEIL - y0, C.grey);
  g.rect(s.x + 17, y0, 1, car.y - CEIL - y0, C.dgrey);
  // Car interior.
  const top = car.y - CEIL;
  g.rect(s.x, top, SHAFT_W, CEIL, C.black);
  g.rect(s.x + 1, top + 3, SHAFT_W - 2, CEIL - 3, s.auto ? C.teal : C.tan);
  g.rect(s.x + 3, top + 5, SHAFT_W - 6, CEIL - 12, s.auto ? C.aqua : C.lorange);
  g.rect(s.x + 1, top, SHAFT_W - 2, 3, C.light);
  g.rect(s.x + 10, top + 5, 12, 2, C.white);
  g.rect(s.x + 3, car.y - 16, SHAFT_W - 6, 1, C.brown);
  g.rect(s.x, car.y, SHAFT_W, 3, C.light);
  // Openings: grates, pits and frames.
  for (let f = s.top; f <= s.bottom; f++) {
    const y = floorY(f);
    g.rect(s.x - 3, y - CEIL, 3, CEIL, C.dgrey);
    g.rect(s.x + SHAFT_W, y - CEIL, 3, CEIL, C.dgrey);
    g.rect(s.x - 3, y - CEIL, 1, CEIL, C.light);
    g.rect(s.x + SHAFT_W + 2, y - CEIL, 1, CEIL, C.dark);
    const d = car.y - y;
    if (d < -0.5) {
      g.rect(s.x, y, SHAFT_W, 1, C.light);
      for (let k = 1; k < SHAFT_W; k += 4) g.rect(s.x + k, y + 1, 2, 2, C.grey);
    } else if (d > 0.5 && f < s.bottom) for (const x of [s.x - 3, s.x + SHAFT_W]) for (let k = 0; k < 4; k++) g.rect(x, y + k, 3, 1, k & 1 ? C.black : C.yellow);
    // Call light and shaft letter.
    const lit = car.called && car.target === f;
    g.rect(s.x - 7, y - 20, 3, 5, C.black);
    g.px(s.x - 6, y - 18, lit ? (m.t >> 2 & 1 ? C.yellow : C.red) : C.maroon);
    if (f > 0) drawTiny(g, s.name, s.x - 7, y - 28, C.white);
  }
}
/** Doors slide shut over whoever is inside while the car moves. */
function drawCarFront(g: Surface, m: Mall, i: number): void {
  const s = SHAFTS[i]!;
  const car = m.cars[i]!;
  const top = car.y - CEIL;
  if (!car.dir) {
    g.rect(s.x, top + 3, 2, CEIL - 3, C.silver);
    g.rect(s.x + SHAFT_W - 2, top + 3, 2, CEIL - 3, C.silver);
    return;
  }
  for (const [x, w] of [[s.x, 11], [s.x + 21, 11]] as const) {
    g.rect(x, top + 3, w, CEIL - 3, C.silver);
    g.rect(x, top + 3, 1, CEIL - 3, C.white);
    g.rect(x + w - 1, top + 3, 1, CEIL - 3, C.grey);
  }
  // A glass strip in the middle keeps the passenger in view.
  for (let y = top + 4; y < car.y; y += 6) g.rect(s.x + 11, y, 10, 1, C.grey);
}
function drawLamps(g: Surface, m: Mall, t: number): void {
  for (const l of m.lamps) {
    if (l.state === 'gone') continue;
    const top = floorY(l.floor) - CEIL;
    const name = l.disco ? 'disco' : 'lamp';
    const h = l.disco ? 13 : 11;
    if (l.state === 'hang') {
      g.rect(l.x, top, 1, CEIL - 14 - h, C.black);
      g.sprite(spr(name, t / 12), l.x - 6, l.y - h);
      if (l.disco) {
        const k = (t >> 3) % 4;
        for (let i = 0; i < 4; i++) if ((i + k) & 1) g.rect(l.x - 22 + ((i * 13 + k * 5) % 46), top + 6 + ((i * 11 + k * 7) % 30), 2, 1, [C.pink, C.yellow, C.aqua, C.lime][i]!);
      }
    } else g.sprite(spr(name, l.x / 3), l.x - 6, l.y - h);
  }
}
function drawPlayer(g: Surface, m: Mall, game: Game): void {
  const p = m.p;
  const x = p.x - 8;
  const y = Math.round(p.y) - 24;
  if (p.mode === 'booth' || (m.enterStore && game.fade > 8)) return;
  if (p.inv > 0 && (p.inv >> 2) & 1) return;
  const cinna = game.run.power.cinna;
  const tint = cinna > 0 && (cinna >> 2) & 1 ? [C.white, C.yellow, C.lorange][(cinna >> 3) % 3]! : -1;
  const [name, frame] = playerFrame(p, m);
  g.sprite(spr(name, frame), x, y, p.face < 0, tint);
  if (p.mode === 'frozen') centerTiny(g, '*  *', p.x + Math.sin(p.t / 6) * 3, y - 4, C.yellow);
}
function playerFrame(p: Player, m: Mall): [string, number] {
  switch (p.mode) {
    case 'zip': return p.air ? ['agentJump', 0] : ['agentHang', 0];
    case 'land': return ['agentDuck', 0];
    case 'selfie': return ['agentSelfie', 0];
    case 'dying': return p.t < 22 ? ['agentDie', 0] : ['agentDie', 1];
    case 'frozen': return ['agentStand', 0];
    default:
  }
  if (m.enterStore) return ['agentBack', 0];
  if (p.kick && (p.air || p.slide)) return ['agentKick', 0];
  if (p.air) return p.shootT ? ['agentShoot', 0] : ['agentJump', 0];
  if (p.duck) return p.shootT ? ['agentDuckShoot', 0] : ['agentDuck', 0];
  if (p.slide) return ['agentJump', 0];
  if (p.walking) return p.shootT ? ['agentWalkShoot', p.anim / 7] : ['agentWalk', p.anim / 7];
  return p.shootT ? ['agentShoot', 0] : ['agentStand', 0];
}
function drawSpy(g: Surface, s: Spy): void {
  const x = s.x - 8;
  const y = Math.round(s.y) - 24;
  const flip = s.dir < 0;
  if (s.state === 'dying') {
    if (s.t > 16 && s.t & 2) return;
    return g.sprite(spr(s.crushed ? 'spyFlat' : 'spyDie', s.t < 12 ? 0 : 1), x, y, flip);
  }
  if (s.state === 'emerge') {
    // Steps out of the dark doorway: rises into view.
    return g.within(s.x - 9, s.y - 28, 18, 28, () => {
      g.sprite(spr('spyStand'), x, y, flip);
      if (s.t < 16) g.dither(s.x - 9, s.y - 28, 18, 28, C.black, s.t & 1);
    });
  }
  if (s.state === 'aim' || s.state === 'recoil') {
    g.sprite(spr(s.high ? 'spyShoot' : 'spyDuckShoot'), x, y, flip);
    // The telegraph: a glint on the muzzle before the shot.
    if (s.state === 'aim' && (s.t >> 2) & 1) g.rect(s.x + s.dir * 9 - 1, s.y - (s.high ? 16 : 6) - 1, 3, 3, C.yellow);
    return;
  }
  if (s.state === 'duck') return g.sprite(spr('spyDuck'), x, y, flip);
  g.sprite(s.walking ? spr('spyWalk', s.anim / 8) : spr('spyStand'), x, y, flip);
}
function drawPeople(g: Surface, m: Mall): void {
  const j = m.janitor;
  const jy = floorY(4);
  g.sprite(spr('janitor', j.mopping ? 1 : j.x / 5), j.x - 8, jy - 24, j.dir < 0);
  const sway = j.mopping ? Math.round(Math.sin(j.mopping / 6) * 4) : 0;
  g.sprite(spr('mop'), j.x + j.dir * 9 - 4 + sway, jy - 17);
  m.walkers.forEach((w, i) => {
    const y = floorY(3) - 24 - (w.hey > 30 ? 2 : 0);
    g.sprite(spr(i ? 'walkerB' : 'walkerA', w.anim / 7), w.x - 8, y, w.dir < 0);
  });
  const c = m.cop;
  const cy = floorY(c.floor);
  g.sprite(spr('cop'), c.x - 8, cy - 24 - ((c.anim >> 4) & 1 && c.chase ? 1 : 0), c.dir < 0);
  if (c.chase && (c.anim >> 2) & 1) g.rect(c.x - 1, cy - 27, 3, 2, C.red);
  if (c.ping) g.sprite(spr('shard'), c.x - 4, cy - 28);
}
function drawKioskPanel(g: Surface, m: Mall, game: Game): void {
  const k = m.kioskPanel!;
  const [x, y, w, h] = [48, 34, 160, 92];
  g.box(x, y, w, h, C.navy, C.black);
  g.frame(x + 1, y + 1, w - 2, h - 2, C.sky);
  centerTiny(g, T.kiosk, SCREEN_W / 2, y + 6, C.white);
  const sx = 144 / LEVEL_W;
  for (let f = 1; f < FLOORS; f++) {
    const fy = y + 16 + f * 11;
    g.rect(x + 8, fy, 144, 1, C.sky);
    drawTiny(g, FLOOR_NAMES[f]!, x + 3, fy - 6, C.light);
  }
  for (const s of SHAFTS) g.rect(x + 8 + s.x * sx, y + 16 + s.top * 11, 5, (s.bottom - s.top) * 11, C.dblue);
  for (const s of STORES) {
    const hot = s.id === k.target;
    const done = s.role !== 'target' || game.run.stores.get(s.id)?.cleared;
    g.rect(x + 9 + s.x * sx, y + 16 + s.floor * 11 - 7, 14, 6, hot ? ((k.t >> 3) & 1 ? C.yellow : C.red) : done ? C.dgrey : C.crimson);
  }
  if ((k.t >> 3) & 1) g.rect(x + 7 + m.p.x * sx, y + 16 + k.floor * 11 - 5, 3, 5, C.lgreen);
  const target = k.target ? storeDef(k.target) : null;
  centerTiny(g, target ? FLOOR_NAMES[target.floor] + ': ' + target.name : T.kioskAll, SCREEN_W / 2, y + h - 11, C.yellow);
  if (target) {
    const tx = x + 9 + doorX(target) * sx;
    g.frame(tx - 9, y + 16 + target.floor * 11 - 9, 18, 10, C.yellow);
  }
}
/** The booth's four poses, developed top to bottom. */
function drawStrip(g: Surface, left: number): void {
  const t = 200 - left;
  const x = SCREEN_W - 46;
  const y = Math.max(20, 210 - t * 8);
  g.rect(x - 2, y - 2, 36, 138, C.black);
  g.rect(x, y, 32, 134, C.white);
  const poses = ['agentStand', 'agentSelfie', 'agentKick', 'agentBack'];
  poses.forEach((p, i) => {
    const fy = y + 3 + i * 33;
    g.rect(x + 3, fy, 26, 29, t > 30 + i * 20 ? [C.azure, C.hotpink, C.lime, C.lorange][i]! : C.grey);
    if (t > 30 + i * 20) g.sprite(spr(p), x + 8, fy + 4, i === 2);
  });
}
