/** Popups, puffs, speech bubbles and banners. */
import { C } from '../art/palette';
import { SPRITES } from '../art/registry';
import { PUFF_FRAMES, type Fx } from '../game/fx';
import { ADVANCE } from '../art/font';
import type { Gfx } from './gfx';

export type Project = (x: number, y: number) => [number, number];

export function drawPuffs(g: Gfx, fx: Fx, project: Project): void {
  for (const p of fx.puffs) {
    const [x, y] = project(p.x, p.y);
    g.sprite(SPRITES.puff!, Math.min(3, Math.floor((p.t / PUFF_FRAMES) * 4)), x - 8, y - 8);
  }
}

export function drawPopups(g: Gfx, fx: Fx, project: Project): void {
  for (const p of fx.popups) {
    const [x, y] = project(p.x, p.y);
    const half = g.textWidth(p.text) / 2;
    const cx = Math.max(half + 2, Math.min(254 - half, x));
    g.text(p.text, cx, Math.max(18, y - Math.floor(p.t / 2)), p.text.startsWith('-') ? C.red : C.white, {
      align: 'center', shadow: C.black,
    });
  }
}

export function drawBubbles(g: Gfx, fx: Fx, project: Project): void {
  const placed: { x: number; y: number; w: number }[] = [];
  for (const b of fx.bubbles) {
    if (b.delay > 0) continue;
    const [ax, ay] = project(b.x, b.y);
    // Off-screen speakers keep quiet.
    if (ax < -20 || ax > 276 || ay < 0 || ay > 260) continue;
    const w = b.text.length * ADVANCE + 7;
    const x = Math.max(1, Math.min(255 - w, ax - Math.floor(w / 2)));
    let y = Math.max(18, ay - 13);
    // Stack bubbles that would overlap.
    for (const o of placed) {
      if (x < o.x + o.w && x + w > o.x && Math.abs(y - o.y) < 12) y = o.y - 12 >= 18 ? o.y - 12 : o.y + 13;
    }
    placed.push({ x, y, w });
    g.rect(x + 1, y, w - 2, 11, C.white);
    g.rect(x, y + 1, w, 9, C.white);
    g.text(b.text, x + 4, y + 2, C.black);
    const tip = Math.max(x + 3, Math.min(x + w - 6, ax - 1));
    g.rect(tip, y + 11, 3, 1, C.white);
    g.rect(tip + 1, y + 12, 1, 1, C.white);
  }
}

export function drawBanner(g: Gfx, fx: Fx, top: number, clock: number): void {
  const b = fx.banner;
  if (!b) return;
  const longest = Math.max(...b.lines.map((l) => l.length));
  const w = Math.min(252, longest * ADVANCE + 14);
  const h = b.lines.length * 10 + 7;
  const x = Math.floor((256 - w) / 2);
  const border = b.kind === 'alarm' ? (Math.floor(clock / 8) % 2 ? C.red : C.white)
    : b.kind === 'pa' ? C.gold : b.kind === 'item' ? C.lime : C.lightGrey;
  g.panel(x, top, w, h, C.black, border);
  b.lines.forEach((line, i) => g.text(line, 128, top + 5 + i * 10, b.kind === 'pa' ? C.yellow : C.white, { align: 'center' }));
}
