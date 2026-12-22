/**
 * Tiny indexed bitmaps: 0 is transparent, 1..n select a colour from a sprite's
 * palette. Sprites use at most three colours; background tiles may use four.
 */
export class Bitmap {
  readonly w: number;
  readonly h: number;
  readonly px: Uint8Array;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h);
  }

  get(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.px[y * this.w + x]!;
  }

  set(x: number, y: number, c: number): this {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c;
    return this;
  }

  rect(x: number, y: number, w: number, h: number, c: number): this {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c);
    return this;
  }

  /** One-pixel outline of a rectangle. */
  box(x: number, y: number, w: number, h: number, c: number): this {
    this.rect(x, y, w, 1, c);
    this.rect(x, y + h - 1, w, 1, c);
    this.rect(x, y, 1, h, c);
    this.rect(x + w - 1, y, 1, h, c);
    return this;
  }

  disc(cx: number, cy: number, r: number, c: number): this {
    for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++) {
      for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++) {
        if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= r * r + 0.3) this.set(i, j, c);
      }
    }
    return this;
  }

  ring(cx: number, cy: number, r: number, c: number): this {
    const steps = Math.ceil(r * 8);
    for (let k = 0; k < steps; k++) {
      const a = (k / steps) * Math.PI * 2;
      this.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r, c);
    }
    return this;
  }

  line(x0: number, y0: number, x1: number, y1: number, c: number): this {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) this.set(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, c);
    return this;
  }

  /** Stamp ASCII rows ('.' or ' ' leaves the pixel, '0' clears, '1'..'4' paint). */
  art(x: number, y: number, rows: readonly string[]): this {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i]!;
        if (ch === '.' || ch === ' ') continue;
        const v = Number(ch);
        if (!Number.isInteger(v)) throw new Error('bad pixel "' + ch + '" in ' + row);
        this.set(x + i, y + j, v);
      }
    });
    return this;
  }

  blit(src: Bitmap, x: number, y: number): this {
    for (let j = 0; j < src.h; j++) {
      for (let i = 0; i < src.w; i++) {
        const v = src.px[j * src.w + i]!;
        if (v) this.set(x + i, y + j, v);
      }
    }
    return this;
  }

  clone(): Bitmap {
    const b = new Bitmap(this.w, this.h);
    b.px.set(this.px);
    return b;
  }

  mirror(): Bitmap {
    const b = new Bitmap(this.w, this.h);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) b.px[y * this.w + x] = this.px[y * this.w + (this.w - 1 - x)]!;
    }
    return b;
  }

  /** Distinct non-transparent colour slots in use. */
  slots(): number[] {
    return [...new Set(this.px)].filter((v) => v !== 0).sort();
  }
}

/** Build a bitmap from exact ASCII rows; every row must be `w` characters wide. */
export function fromRows(w: number, h: number, rows: readonly string[]): Bitmap {
  if (rows.length !== h) throw new Error(`expected ${h} rows, got ${rows.length}: ${rows.join('/')}`);
  for (const r of rows) {
    if (r.length !== w) throw new Error(`row "${r}" is ${r.length} wide, expected ${w}`);
  }
  return new Bitmap(w, h).art(0, 0, rows);
}
