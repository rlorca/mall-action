/** A tiny character-grid painter: builds sprite rows from shapes, for props too dull to type out by hand. */
export class Paint {
  private g: string[][];
  constructor(readonly w: number, readonly h: number) {
    this.g = Array.from({ length: h }, () => new Array<string>(w).fill('.'));
  }
  p(c: string, x: number, y: number): this {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.g[y]![x] = c;
    return this;
  }
  /** Filled rectangle. */
  r(c: string, x: number, y: number, w: number, h: number): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(c, x + i, y + j);
    return this;
  }
  /** Rectangle outline. */
  o(c: string, x: number, y: number, w: number, h: number): this {
    return this.r(c, x, y, w, 1).r(c, x, y + h - 1, w, 1).r(c, x, y, 1, h).r(c, x + w - 1, y, 1, h);
  }
  /** Disc around the middle of a pixel (or of the grid lines, with .5 centres). */
  d(c: string, cx: number, cy: number, r: number): this {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.3) this.p(c, x, y);
    return this;
  }
  l(c: string, x0: number, y0: number, x1: number, y1: number): this {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.p(c, Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n));
    return this;
  }
  /** Stamps typed rows on top. */
  s(rows: readonly string[], x: number, y: number): this {
    rows.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && this.p(c, x + i, y + j)));
    return this;
  }
  rows(): string[] {
    return this.g.map((r) => r.join(''));
  }
}
export const paint = (w: number, h: number): Paint => new Paint(w, h);
