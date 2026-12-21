import { C, DARKEN } from './palette';
import type { Sprite } from './sprite';

/** An indexed-colour framebuffer. Everything on screen is drawn here, then uploaded as one texture. */
export class Surface {
  readonly pix: Uint8Array;
  private ox = 0;
  private oy = 0;
  private cx0 = 0;
  private cy0 = 0;
  private cx1: number;
  private cy1: number;
  constructor(readonly w: number, readonly h: number) {
    this.pix = new Uint8Array(w * h).fill(C.black);
    this.cx1 = w;
    this.cy1 = h;
  }
  /** Translation added to every later draw (cameras). */
  origin(x: number, y: number): void {
    this.ox = Math.round(x);
    this.oy = Math.round(y);
  }
  /** Clip rectangle in screen coordinates; call without arguments to reset. */
  clip(x = 0, y = 0, w = this.w, h = this.h): void {
    this.cx0 = Math.max(0, Math.round(x));
    this.cy0 = Math.max(0, Math.round(y));
    this.cx1 = Math.min(this.w, Math.round(x + w));
    this.cy1 = Math.min(this.h, Math.round(y + h));
  }
  /** Narrows drawing to a rectangle in world coordinates while fn runs. */
  within(x: number, y: number, w: number, h: number, fn: () => void): void {
    const s = [this.cx0, this.cy0, this.cx1, this.cy1] as const;
    const nx = Math.round(x) + this.ox;
    const ny = Math.round(y) + this.oy;
    this.cx0 = Math.max(s[0], nx);
    this.cy0 = Math.max(s[1], ny);
    this.cx1 = Math.min(s[2], nx + w);
    this.cy1 = Math.min(s[3], ny + h);
    fn();
    [this.cx0, this.cy0, this.cx1, this.cy1] = s;
  }
  visible(x: number, y: number, w: number, h: number): boolean {
    const sx = x + this.ox;
    const sy = y + this.oy;
    return sx < this.cx1 && sy < this.cy1 && sx + w > this.cx0 && sy + h > this.cy0;
  }
  clear(c: number): void {
    this.pix.fill(c);
  }
  px(x: number, y: number, c: number): void {
    const sx = Math.round(x) + this.ox;
    const sy = Math.round(y) + this.oy;
    if (sx >= this.cx0 && sy >= this.cy0 && sx < this.cx1 && sy < this.cy1) this.pix[sy * this.w + sx] = c;
  }
  rect(x: number, y: number, w: number, h: number, c: number): void {
    const rx = Math.round(x) + this.ox;
    const ry = Math.round(y) + this.oy;
    const x0 = Math.max(rx, this.cx0);
    const x1 = Math.min(rx + Math.round(w), this.cx1);
    const y1 = Math.min(ry + Math.round(h), this.cy1);
    if (x1 <= x0) return;
    for (let yy = Math.max(ry, this.cy0); yy < y1; yy++) this.pix.fill(c, yy * this.w + x0, yy * this.w + x1);
  }
  frame(x: number, y: number, w: number, h: number, c: number): void {
    this.rect(x, y, w, 1, c);
    this.rect(x, y + h - 1, w, 1, c);
    this.rect(x, y, 1, h, c);
    this.rect(x + w - 1, y, 1, h, c);
  }
  box(x: number, y: number, w: number, h: number, fill: number, border: number): void {
    this.rect(x, y, w, h, fill);
    this.frame(x, y, w, h, border);
  }
  /** Checkerboard fill, the 8-bit way to mix two colours. */
  dither(x: number, y: number, w: number, h: number, c: number, phase = 0): void {
    for (let j = 0; j < h; j++) for (let i = (j + phase) & 1; i < w; i += 2) this.px(x + i, y + j, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: number): void {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
  }
  disc(cx: number, cy: number, r: number, c: number): void {
    for (let j = -Math.floor(r); j <= r; j++) {
      const half = Math.floor(Math.sqrt(Math.max(0, r * r - j * j)));
      this.rect(cx - half, cy + j, half * 2 + 1, 1, c);
    }
  }
  /** Draws a sprite with its top-left corner at x, y. `tint` paints every pixel one colour. */
  sprite(s: Sprite, x: number, y: number, flip = false, tint = -1): void {
    const bx = Math.round(x) + this.ox;
    const by = Math.round(y) + this.oy;
    if (bx >= this.cx1 || by >= this.cy1 || bx + s.w <= this.cx0 || by + s.h <= this.cy0) return;
    for (let j = 0; j < s.h; j++) {
      const sy = by + j;
      if (sy < this.cy0 || sy >= this.cy1) continue;
      for (let i = 0; i < s.w; i++) {
        const v = s.data[j * s.w + i]!;
        if (v === 0) continue;
        const sx = bx + (flip ? s.w - 1 - i : i);
        if (sx < this.cx0 || sx >= this.cx1) continue;
        this.pix[sy * this.w + sx] = tint >= 0 ? tint : s.colors[v - 1]!;
      }
    }
  }
  /** Darkens a world rectangle by a palette-fade level (0 to 4). */
  shade(x: number, y: number, w: number, h: number, level: number): void {
    const map = DARKEN[Math.max(0, Math.min(4, level))]!;
    const x0 = Math.max(Math.round(x) + this.ox, this.cx0);
    const x1 = Math.min(Math.round(x) + this.ox + w, this.cx1);
    const y0 = Math.max(Math.round(y) + this.oy, this.cy0);
    const y1 = Math.min(Math.round(y) + this.oy + h, this.cy1);
    for (let yy = y0; yy < y1; yy++)
      for (let i = yy * this.w + x0; i < yy * this.w + x1; i++) this.pix[i] = map[this.pix[i]!]!;
  }
}
