import { centerText, drawTiny, tinyWidth } from '../core/font';
import { C } from '../core/palette';
import type { Surface } from '../core/surface';
import { SCREEN_W } from '../game/layout';
import type { Bubble, Popup } from '../game/mall';
import type { Banner } from '../game/run';

export function drawPopups(g: Surface, list: readonly Popup[]): void {
  for (const p of list) {
    const x = p.x - tinyWidth(p.text) / 2;
    const y = p.y - p.t / 3;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) drawTiny(g, p.text, x + dx, y + dy, C.black);
    drawTiny(g, p.text, x, y, p.text.startsWith('-') ? C.salmon : (p.t >> 2) & 1 ? C.white : C.yellow);
  }
}
/** Where a bubble goes, in view coordinates: always fully on screen. */
export function bubbleBox(b: Bubble, camX: number, camY: number, viewH: number): { x: number; y: number; w: number; h: number; tail: number } {
  const w = tinyWidth(b.text) + 9;
  const h = 12;
  const sx = b.x - camX;
  const x = Math.round(Math.max(2, Math.min(SCREEN_W - 2 - w, sx - w / 2)));
  const y = Math.round(Math.max(2, Math.min(viewH - h - 6, b.y - camY - h)));
  return { x, y, w, h, tail: Math.round(Math.max(x + 3, Math.min(x + w - 6, sx - 1))) };
}
/** Places all bubbles, stacking any that would cover an earlier one. */
export function layoutBubbles(list: readonly Bubble[], camX: number, camY: number, viewH: number): ReturnType<typeof bubbleBox>[] {
  const out: ReturnType<typeof bubbleBox>[] = [];
  for (const b of list) {
    const q = bubbleBox(b, camX, camY, viewH);
    const clash = (y: number): boolean => out.some((o) => q.x < o.x + o.w && o.x < q.x + q.w && y < o.y + o.h + 2 && o.y < y + q.h + 2);
    for (let d = 0; d < 6; d++) {
      const spot = [q.y - d * 14, q.y + d * 14].find((y) => y >= 2 && y <= viewH - q.h - 6 && !clash(y));
      if (spot === undefined) continue;
      q.y = spot;
      break;
    }
    out.push(q);
  }
  return out;
}
/** Bubbles are drawn in view coordinates (origin at the top-left corner of the playfield). */
export function drawBubbles(g: Surface, list: readonly Bubble[], camX: number, camY: number, viewH: number): void {
  const boxes = layoutBubbles(list, camX, camY, viewH);
  for (const [i, b] of list.entries()) {
    const q = boxes[i]!;
    g.rect(q.x + 1, q.y, q.w - 2, q.h, C.black);
    g.rect(q.x, q.y + 1, q.w, q.h - 2, C.black);
    g.rect(q.x + 1, q.y + 1, q.w - 2, q.h - 2, C.white);
    g.rect(q.tail, q.y + q.h - 1, 3, 1, C.white);
    g.rect(q.tail - 1, q.y + q.h - 1, 1, 2, C.black);
    g.rect(q.tail, q.y + q.h, 2, 1, C.white);
    g.rect(q.tail, q.y + q.h + 1, 2, 1, C.black);
    g.rect(q.tail + 2, q.y + q.h, 1, 1, C.black);
    drawTiny(g, b.text, q.x + 5, q.y + 4, C.black);
  }
}
const STYLE: Record<Banner['kind'], readonly [number, number, number]> = {
  info: [C.black, C.white, C.white], floor: [C.navy, C.sky, C.white], pa: [C.dteal, C.lgreen, C.white],
  item: [C.dblue, C.yellow, C.yellow], alarm: [C.maroon, C.red, C.white],
};
export function drawBanner(g: Surface, b: Banner, y: number): void {
  const [bg, edge, ink] = STYLE[b.kind];
  const w = Math.max(...b.lines.map((l) => l.length)) * 8 + 13;
  const h = b.lines.length * 10 + 7;
  const x = Math.round((SCREEN_W - w) / 2);
  g.box(x, y, w, h, bg, C.black);
  g.frame(x + 1, y + 1, w - 2, h - 2, b.kind === 'alarm' && (b.t >> 3) & 1 ? C.yellow : edge);
  b.lines.forEach((l, i) => centerText(g, l, SCREEN_W / 2, y + 4 + i * 10, ink));
}
/** Sky for the roof and the title: dithered bands of night with fixed stars. */
export function nightSky(g: Surface, y0: number, h: number, w: number, t: number): void {
  const bands = [C.black, C.night, C.purpleNight, C.dviolet, C.plum, C.crimson];
  const step = h / bands.length;
  bands.forEach((c, i) => {
    g.rect(0, y0 + i * step, w, step + 1, c);
    if (i) g.dither(0, y0 + i * step - 4, w, 4, c, i & 1);
  });
  for (let i = 0; i < w / 9; i++) {
    const x = (i * 97 + 13) % w;
    const y = y0 + ((i * 53 + 7) % Math.max(1, Math.floor(h * 0.6)));
    if ((t >> 4) % 7 !== i % 7) g.px(x, y, i % 3 ? C.light : C.white);
  }
}
