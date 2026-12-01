// Crisp 2D drawing in logical screen pixels (480 x 360).
import { UI_H, UI_W } from '../core/constants';
import { ADVANCE, GLYPH_H, glyph, textWidth } from './font';

export interface TextStyle {
  size?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  /** Drop shadow colour; false for none. */
  shadow?: string | false;
  /** Colour of the lower rows, for two-tone lettering. */
  lower?: string;
}

export class Painter {
  readonly ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  clear(): void {
    this.ctx.clearRect(0, 0, UI_W, UI_H);
  }

  rect(x: number, y: number, w: number, h: number, color: string, alpha = 1): void {
    const c = this.ctx;
    if (alpha !== 1) c.globalAlpha = alpha;
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
    if (alpha !== 1) c.globalAlpha = 1;
  }

  /** A filled box with a border. */
  panel(x: number, y: number, w: number, h: number, fill: string, border: string, thick = 2, alpha = 1): void {
    this.rect(x, y, w, h, border, alpha);
    this.rect(x + thick, y + thick, w - thick * 2, h - thick * 2, fill, alpha);
  }

  gradient(x: number, y: number, w: number, h: number, stops: Array<[number, string]>): void {
    const g = this.ctx.createLinearGradient(0, y, 0, y + h);
    for (const [at, color] of stops) g.addColorStop(at, color);
    this.ctx.fillStyle = g;
    this.ctx.fillRect(x, y, w, h);
  }

  private glyphs(text: string, x: number, y: number, size: number, color: string, lower?: string): void {
    const c = this.ctx;
    c.fillStyle = color;
    let current = color;
    let cx = x;
    for (const ch of text) {
      const rows = glyph(ch);
      for (let row = 0; row < GLYPH_H; row++) {
        const bits = rows[row];
        if (!bits) continue;
        const want = lower && row >= 4 ? lower : color;
        if (want !== current) {
          c.fillStyle = want;
          current = want;
        }
        // Merge runs of lit pixels into one rectangle.
        let run = -1;
        for (let col = 0; col <= 5; col++) {
          const on = col < 5 && (bits & (16 >> col)) !== 0;
          if (on && run < 0) run = col;
          if (!on && run >= 0) {
            c.fillRect(cx + run * size, y + row * size, (col - run) * size, size);
            run = -1;
          }
        }
      }
      cx += ADVANCE * size;
    }
  }

  /** Draw a line of pixel text. Returns its width. */
  text(text: string, x: number, y: number, style: TextStyle = {}): number {
    const size = style.size ?? 1;
    const width = textWidth(text, size);
    const left = style.align === 'center' ? Math.round(x - width / 2) : style.align === 'right' ? x - width : x;
    if (style.shadow !== false) {
      const offset = Math.max(1, Math.round(size / 2));
      this.glyphs(text, left + offset, y + offset, size, style.shadow ?? 'rgba(8,4,20,0.9)');
    }
    this.glyphs(text, left, y, size, style.color ?? '#fff', style.lower);
    return width;
  }

  /** Draw small bitmap art: each string is a row, each letter a colour key. */
  sprite(rows: readonly string[], x: number, y: number, size: number, colours: Record<string, string>): void {
    rows.forEach((row, r) => {
      for (let col = 0; col < row.length; col++) {
        const colour = colours[row[col]];
        if (colour) this.rect(x + col * size, y + r * size, size, size, colour);
      }
    });
  }

  clip(x: number, y: number, w: number, h: number, draw: () => void): void {
    const c = this.ctx;
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    draw();
    c.restore();
  }
}
