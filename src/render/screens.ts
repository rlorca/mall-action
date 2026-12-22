/** Title, level clear, continue and game over. */
import { C } from '../art/palette';
import { SPRITES } from '../art/registry';
import { receiptSpy } from '../art/characters';
import { FONT, ADVANCE } from '../art/font';
import { TEXT } from '../game/copy';
import { STORES, STORE_W } from '../game/mall/layout';
import { CLEAR_PHASES, CONTINUE_SECONDS } from '../game/game';
import { drawStorefront } from './storefront';
import { drawSpygram } from './overlays';
import type { Gfx } from './gfx';
import type { Game } from '../game/types';

const pad6 = (n: number) => String(n).padStart(6, '0');

/** Large two-tone lettering: `top` for the upper half, `bottom` for the lower. */
function logoText(g: Gfx, text: string, cx: number, y: number, scale: number, top: number, bottom: number): void {
  const advance = 6 * scale;
  let x = Math.round(cx - (text.length * advance - scale) / 2);
  for (const ch of text) {
    const rows = FONT[ch]!;
    for (const [dx, dy, color] of [[2, 3, C.black], [1, 2, C.black], [0, 0, null]] as const) {
      rows.forEach((bits, j) => {
        for (let i = 0; i < 5; i++) {
          if (!(bits & (16 >> i))) continue;
          const c = color ?? (j < 2 ? C.yellow : j < 4 ? top : bottom);
          g.rect(x + i * scale + dx, y + j * scale + dy, scale, scale, c);
          if (color === null && j === 0) g.rect(x + i * scale, y, scale, 1, C.white);
        }
      });
    }
    x += advance;
  }
}

function nightSky(g: Gfx, clock: number): void {
  const bands: [number, number][] = [[0, C.black], [56, C.darkBlue], [112, C.darkPurple], [150, C.purple], [172, C.plum]];
  bands.forEach(([y, color], i) => {
    const end = bands[i + 1]?.[0] ?? 240;
    g.rect(0, y, 256, end - y, color);
    if (i > 0) {
      g.dither(0, y, 256, 6, bands[i - 1]![1], 2);
      g.dither(0, y + 6, 256, 5, bands[i - 1]![1], 1);
    }
  });
  for (let i = 0; i < 70; i++) {
    const x = (i * 97 + 13) % 256;
    const y = (i * 53 + 7) % 130;
    if ((Math.floor(clock / 20) + i) % 9 === 0) continue;
    g.rect(x, y, 1, 1, i % 6 === 0 ? C.yellow : i % 4 === 0 ? C.paleBlue : C.white);
  }
}

/** The row of real shopfronts sliding along the bottom of the title screen. */
function storefrontParade(g: Gfx, clock: number, floorY: number, blackFriday: boolean): void {
  const pitch = STORE_W + 2;
  const total = STORES.length * pitch;
  const scroll = Math.floor(clock * 0.5) % total;
  STORES.forEach((s, i) => {
    let x = i * pitch - scroll;
    if (x < -STORE_W) x += total;
    if (x > 256) return;
    drawStorefront(g, s, x, floorY, { clock, cleared: false, doorOpen: false, blackFriday });
  });
  g.rect(0, floorY, 256, 3, C.lightGrey);
  g.rect(0, floorY + 3, 256, 240 - floorY - 3, C.darkGrey);
  for (let x = -(Math.floor(clock * 0.5) % 24); x < 256; x += 24) g.rect(x, floorY + 6, 12, 2, C.grey);
}

export function drawTitle(g: Gfx, game: Game): void {
  const t = game.title;
  nightSky(g, t.t);
  // A moon behind the logo.
  g.rect(238, 6, 8, 8, C.cream);
  g.rect(240, 4, 4, 12, C.cream);
  g.rect(236, 8, 12, 4, C.cream);
  g.rect(242, 8, 2, 2, C.yellow);
  logoText(g, TEXT.title, 128, 24, 3, C.orange, C.red);
  g.text(TEXT.subtitle, 128, 53, C.cyan, { align: 'center', shadow: C.black });
  g.text(TEXT.highScore(pad6(game.hiScore)), 128, 70, C.gold, { align: 'center', shadow: C.black });
  if (Math.floor(t.t / 30) % 2 === 0) g.text(TEXT.pressStart, 128, 90, C.white, { align: 'center', shadow: C.black });
  g.text(TEXT.copyright, 128, 112, C.lavender, { align: 'center', shadow: C.black });
  if (t.blackFriday) {
    const flash = Math.floor(t.secretT / 6) % 2;
    g.rect(24, 128, 208, 40, C.black);
    g.box(24, 128, 208, 40, flash ? C.gold : C.red);
    g.text(TEXT.blackFriday, 128, 134, flash ? C.yellow : C.red, { align: 'center', scale: 2 });
    g.text(TEXT.seventyOff, 128, 156, flash ? C.white : C.gold, { align: 'center' });
  } else {
    g.text(TEXT.controls1, 128, 140, C.lightGrey, { align: 'center', shadow: C.black });
    g.text(TEXT.controls2, 128, 152, C.lightGrey, { align: 'center', shadow: C.black });
  }
  storefrontParade(g, t.t, 224, t.blackFriday);
}

function garage(g: Gfx, clock: number): void {
  g.rect(0, 0, 256, 240, C.black);
  g.rect(0, 100, 256, 96, C.darkGrey);
  g.rect(0, 100, 256, 6, C.grey);
  for (let i = 0; i < 4; i++) {
    const x = 20 + i * 72;
    g.rect(x, 106, 12, 90, C.lightGrey);
    g.rect(x + 8, 106, 4, 90, C.grey);
    for (let y = 170; y < 182; y += 4) g.rect(x, y, 12, 2, C.gold);
    // Strip lights.
    g.rect(x + 28, 108, 24, 3, (Math.floor(clock / 9) + i) % 13 === 0 ? C.grey : C.white);
  }
  g.rect(0, 196, 256, 44, C.grey);
  g.rect(0, 196, 256, 2, C.lightGrey);
  for (let x = -((clock * 0) % 40); x < 256; x += 40) g.rect(x + 6, 214, 20, 3, C.gold);
  g.rect(198, 116, 46, 13, C.blue);
  g.text('LEVEL P', 221, 119, C.white, { align: 'center' });
}

function tally(g: Gfx, game: Game): void {
  const c = game.clear!;
  const t = c.t;
  garage(g, t);
  // The wagon pulls away, with a spy waving a receipt in hot pursuit.
  const wx = -70 + Math.max(0, t - 30) * 1.15;
  g.anim(SPRITES.wagon!, t, wx, 176);
  if (t % 10 < 5) g.rect(wx - 6, 194, 4, 3, C.lightGrey);
  if (t % 14 < 7) g.rect(wx - 12, 188, 5, 4, C.grey);
  const sx = wx - 34 - Math.min(40, Math.max(0, t - 120) / 3);
  g.anim(receiptSpy, t, sx, 182);
  const wave = Math.floor(t / 6) % 2;
  g.rect(sx + 12 + wave, 180 - wave * 2, 6, 10, C.white);
  for (let i = 0; i < 4; i++) g.rect(sx + 13 + wave, 182 - wave * 2 + i * 2, 4, 1, C.grey);

  g.panel(36, 8, 184, 88, C.black, C.gold);
  if (t > 20) g.text(TEXT.missionComplete, 128, 16, C.gold, { align: 'center' });
  if (t > 50) g.text(TEXT.packagesTally(c.packages), 128, 32, C.white, { align: 'center' });
  if (t > 80) {
    const shown = Math.min(c.timeBonus, Math.floor((t - 80) / 2) * 50);
    g.text(TEXT.timeBonus(shown), 128, 44, C.cyan, { align: 'center' });
  }
  if (t > 150) g.text(TEXT.clearBonus(c.clearBonus), 128, 56, C.cyan, { align: 'center' });
  if (t > 180) g.text(TEXT.total(pad6(game.run!.score)), 128, 70, C.white, { align: 'center' });
  if (t > 200) g.text(TEXT.loop(game.run!.loop), 128, 82, C.lime, { align: 'center' });
  g.text(TEXT.skipHint, 250, 228, C.white, { align: 'right', shadow: C.black });
}

function newspaper(g: Gfx, game: Game): void {
  const c = game.clear!;
  g.rect(0, 0, 256, 240, C.black);
  // The page spins in for a moment.
  const grow = Math.min(1, c.t / 20);
  const w = Math.round(224 * grow);
  const h = Math.round(220 * grow);
  g.rect(128 - w / 2, 118 - h / 2, w, h, C.cream);
  if (grow < 1) return;
  g.box(18, 10, 220, 216, C.darkBrown);
  g.text(TEXT.dailyExtra, 128, 14, C.wine, { align: 'center' });
  g.rect(22, 24, 212, 1, C.black);
  g.text(TEXT.dailyMall, 128, 28, C.black, { align: 'center', scale: 2 });
  g.rect(22, 45, 212, 2, C.black);
  g.text(TEXT.dailyPrice, 128, 50, C.darkBrown, { align: 'center' });
  g.rect(22, 60, 212, 1, C.black);
  c.headline.forEach((line, i) => g.text(line, 128, 67 + i * 12, C.black, { align: 'center' }));
  // A grainy photo of the getaway.
  g.rect(60, 108, 136, 60, C.grey);
  g.dither(60, 108, 136, 34, C.lightGrey, 2);
  g.rect(60, 150, 136, 18, C.darkGrey);
  g.sprite(SPRITES.wagon!, 0, 104, 126, { colors: [C.black, C.grey, C.white] });
  g.sprite(SPRITES.agent!, 0, 76, 130, { colors: [C.black, C.darkGrey, C.white] });
  g.box(60, 108, 136, 60, C.black);
  for (let col = 0; col < 2; col++) {
    for (let row = 0; row < 8; row++) {
      const width = 88 - ((row * 17 + col * 29) % 30);
      g.rect(30 + col * 106, 176 + row * 6, width, 2, C.grey);
    }
  }
  g.text(TEXT.skipHint, 232, 229, C.white, { align: 'right' });
}

export function drawClear(g: Gfx, game: Game): void {
  const c = game.clear!;
  if (c.phase === 'tally') tally(g, game);
  else if (c.phase === 'paper') newspaper(g, game);
  else {
    g.rect(0, 0, 256, 240, C.darkPurple);
    g.dither(0, 0, 256, 240, C.black, 2);
    drawSpygram(g, c.post, Math.min(c.t, CLEAR_PHASES.post), 'garage');
    g.text(TEXT.skipHint, 250, 229, C.white, { align: 'right', shadow: C.black });
  }
}

export function drawContinue(g: Gfx, game: Game): void {
  const c = game.cont!;
  const run = game.run!;
  g.clear(C.black);
  const count = Math.max(0, CONTINUE_SECONDS - 1 - Math.floor(Math.max(0, c.t - 1) / 60));
  g.text(TEXT.continueQ, 128, 46, C.white, { align: 'center', scale: 2 });
  g.text(String(count), 128, 84, count <= 3 ? C.red : C.yellow, { align: 'center', scale: 7 });
  g.text(TEXT.continuesLeft(run.continues), 128, 154, C.cyan, { align: 'center' });
  if (Math.floor(c.t / 20) % 2 === 0) g.text(TEXT.continueHint, 128, 176, C.white, { align: 'center' });
  g.text(TEXT.score(pad6(run.score)), 128, 204, C.grey, { align: 'center' });
}

/** Typewriter announcement while the shutters come down over the mall. */
export function drawClosing(g: Gfx, game: Game): void {
  const t = game.over!.t;
  const bottom = Math.min(224, Math.floor(Math.max(0, t - 60) * 1.4));
  if (bottom > 0) {
    g.rect(0, 16, 256, bottom, C.grey);
    for (let y = 16; y < 16 + bottom; y += 6) {
      g.rect(0, y + 4, 256, 2, C.darkGrey);
      g.rect(0, y, 256, 1, C.lightGrey);
    }
    g.rect(0, 16 + bottom - 4, 256, 4, C.darkGrey);
    g.rect(116, 16 + bottom - 3, 24, 2, C.gold);
    for (const x of [64, 128, 192]) g.rect(x, 16, 1, bottom - 4, C.darkGrey);
  }
  const chars = Math.floor(Math.max(0, t - 40) / 4);
  const lines = [TEXT.attention, TEXT.mallClosed] as const;
  if (t > 40) {
    g.panel(48, 100, 160, 34, C.black, C.gold);
    let left = chars;
    lines.forEach((line, i) => {
      const x = 128 - (line.length * ADVANCE - 1) / 2;
      g.text(line.slice(0, Math.max(0, left)), x, 107 + i * 12, C.white);
      left -= line.length;
    });
  }
}

export function drawGameOver(g: Gfx, game: Game): void {
  g.clear(C.black);
  g.text(TEXT.gameOver, 128, 70, C.red, { align: 'center', scale: 3 });
  g.text(TEXT.score(pad6(game.run!.score)), 128, 120, C.white, { align: 'center' });
  g.text(TEXT.highScore(pad6(game.hiScore)), 128, 136, C.gold, { align: 'center' });
  if (game.over!.t > 60 && Math.floor(game.over!.t / 24) % 2 === 0) {
    g.text(TEXT.pressStart, 128, 180, C.grey, { align: 'center' });
  }
}
