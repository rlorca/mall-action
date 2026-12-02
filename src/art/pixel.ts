/**
 * Pixel-art pipeline (pure, no DOM).
 *
 * A Sprite is an indexed bitmap: each pixel is 0 (transparent) or 1..3, looked up in a 3-entry
 * NES palette triple — exactly like an NES sprite. A Tile is the same but may use 1..4 and has no
 * transparency (background tiles), with a 4-entry palette.
 *
 * The renderer converts these to RGBA textures; tests check sizes and colour counts.
 */
import { paletteRGB } from '../core/palette';

export interface Sprite {
  w: number;
  h: number;
  /** NES palette indices for pixel values 1, 2, 3 */
  pal: readonly [number, number, number];
  /** one Uint8Array (w*h) per frame, values 0..3 */
  frames: Uint8Array[];
  /** frames per animation step (60 Hz frames) */
  rate: number;
}

export interface Tile {
  w: number;
  h: number;
  /** NES palette indices for pixel values 0..3 */
  pal: readonly [number, number, number, number];
  data: Uint8Array;
}

/** Mutable indexed canvas with simple drawing primitives, for procedural pixel art. */
export class Pix {
  readonly data: Uint8Array;
  constructor(readonly w: number, readonly h: number, fill = 0) {
    this.data = new Uint8Array(w * h).fill(fill);
  }
  get(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.data[y * this.w + x];
  }
  set(x: number, y: number, c: number): this {
    x |= 0;
    y |= 0;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = c;
    return this;
  }
  rect(x: number, y: number, w: number, h: number, c: number): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }
  frame(x: number, y: number, w: number, h: number, c: number): this {
    this.hline(x, x + w - 1, y, c).hline(x, x + w - 1, y + h - 1, c);
    this.vline(x, y, y + h - 1, c).vline(x + w - 1, y, y + h - 1, c);
    return this;
  }
  hline(x0: number, x1: number, y: number, c: number): this {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) this.set(x, y, c);
    return this;
  }
  vline(x: number, y0: number, y1: number, c: number): this {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) this.set(x, y, c);
    return this;
  }
  line(x0: number, y0: number, x1: number, y1: number, c: number): this {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  }
  disc(cx: number, cy: number, r: number, c: number): this {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.set(cx + x, cy + y, c);
    return this;
  }
  ring(cx: number, cy: number, r: number, c: number): this {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = x * x + y * y;
        if (d <= r * r + r * 0.6 && d >= (r - 1) * (r - 1) + (r - 1) * 0.6) this.set(cx + x, cy + y, c);
      }
    return this;
  }
  /** Stamp ASCII rows: '.' or ' ' = skip, '0'..'3' = value, other chars via legend. */
  rows(x: number, y: number, rows: readonly string[], legend: Record<string, number> = {}): this {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const v = ch in legend ? legend[ch] : parseInt(ch, 10);
        if (!Number.isNaN(v)) this.set(x + i, y + j, v);
      }
    });
    return this;
  }
  /** Replace every pixel of value a with b. */
  swap(a: number, b: number): this {
    for (let i = 0; i < this.data.length; i++) if (this.data[i] === a) this.data[i] = b;
    return this;
  }
  /** Draw 1-px outline (value c) around all non-zero pixels, into transparent neighbours. */
  outline(c: number): this {
    const src = this.data.slice();
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (src[y * this.w + x]) continue;
        const n = (xx: number, yy: number) => xx >= 0 && yy >= 0 && xx < this.w && yy < this.h && src[yy * this.w + xx] !== 0;
        if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) this.data[y * this.w + x] = c;
      }
    return this;
  }
  clone(): Pix {
    const p = new Pix(this.w, this.h);
    p.data.set(this.data);
    return p;
  }
  flipX(): Pix {
    const p = new Pix(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) p.data[y * this.w + x] = this.data[y * this.w + (this.w - 1 - x)];
    return p;
  }
  /** Copy non-zero pixels from another Pix at offset. */
  blit(src: Pix, dx: number, dy: number): this {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const v = src.data[y * src.w + x];
      if (v) this.set(dx + x, dy + y, v);
    }
    return this;
  }
}

/** Parse fixed-size ASCII art into a Pix (rows must be exactly w chars, h rows). */
export function parseRows(w: number, h: number, rows: readonly string[]): Pix {
  if (rows.length !== h) throw new Error(`expected ${h} rows, got ${rows.length}`);
  const p = new Pix(w, h);
  rows.forEach((r, j) => {
    if (r.length !== w) throw new Error(`row ${j} has width ${r.length}, expected ${w}: "${r}"`);
  });
  p.rows(0, 0, rows);
  return p;
}

export function sprite(pal: readonly [number, number, number], frames: Pix[], rate = 8): Sprite {
  if (!frames.length) throw new Error('sprite needs frames');
  const { w, h } = frames[0];
  for (const f of frames) if (f.w !== w || f.h !== h) throw new Error('frame size mismatch');
  return { w, h, pal, frames: frames.map((f) => f.data), rate };
}

export function tile(pal: readonly [number, number, number, number], p: Pix): Tile {
  return { w: p.w, h: p.h, pal, data: p.data };
}

/** Distinct non-transparent values used across all frames. */
export function colorsUsed(s: Sprite): Set<number> {
  const set = new Set<number>();
  for (const f of s.frames) for (const v of f) if (v) set.add(v);
  return set;
}

/** Convert a sprite frame to RGBA bytes (alpha 0 for transparent). */
export function spriteToRGBA(s: Sprite, frame = 0, palOverride?: readonly number[]): Uint8ClampedArray {
  const pal = palOverride ?? s.pal;
  const out = new Uint8ClampedArray(s.w * s.h * 4);
  const f = s.frames[frame % s.frames.length];
  for (let i = 0; i < f.length; i++) {
    const v = f[i];
    if (!v) continue;
    const [r, g, b] = paletteRGB(pal[v - 1]);
    out[i * 4] = r;
    out[i * 4 + 1] = g;
    out[i * 4 + 2] = b;
    out[i * 4 + 3] = 255;
  }
  return out;
}

export function tileToRGBA(t: Tile): Uint8ClampedArray {
  const out = new Uint8ClampedArray(t.w * t.h * 4);
  for (let i = 0; i < t.data.length; i++) {
    const [r, g, b] = paletteRGB(t.pal[t.data[i] & 3]);
    out[i * 4] = r;
    out[i * 4 + 1] = g;
    out[i * 4 + 2] = b;
    out[i * 4 + 3] = 255;
  }
  return out;
}
