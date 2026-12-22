/** Drawing on the 256x240 frame. All colours come from the master palette. */
import { hex, C } from '../art/palette';
import { ADVANCE, FONT, GLYPH_H, GLYPH_W, TINY, TINY_ADVANCE } from '../art/font';
import type { Bitmap } from '../art/bitmap';
import type { Sprite } from '../art/sprite';
import type { Tile } from '../art/tiles';

export const SCREEN_W = 256;
export const SCREEN_H = 240;

export interface SpriteOptions {
  flip?: boolean;
  /** Replace the sprite's palette (e.g. flashing when invincible). */
  colors?: readonly number[];
  scale?: number;
}

export interface TextOptions {
  advance?: number;
  scale?: number;
  shadow?: number;
  align?: 'left' | 'center' | 'right';
}

export class Gfx {
  readonly ctx: CanvasRenderingContext2D;
  private cache = new WeakMap<Bitmap, Map<string, HTMLCanvasElement>>();

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    ctx.imageSmoothingEnabled = false;
  }

  rect(x: number, y: number, w: number, h: number, color: number): void {
    this.ctx.fillStyle = hex(color);
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  box(x: number, y: number, w: number, h: number, color: number): void {
    this.rect(x, y, w, 1, color);
    this.rect(x, y + h - 1, w, 1, color);
    this.rect(x, y, 1, h, color);
    this.rect(x + w - 1, y, 1, h, color);
  }

  clear(color: number = C.black): void {
    this.rect(0, 0, SCREEN_W, SCREEN_H, color);
  }

  /** Cached canvas of a bitmap in a given palette. */
  private image(bmp: Bitmap, colors: readonly number[], flip: boolean): HTMLCanvasElement {
    let byKey = this.cache.get(bmp);
    if (!byKey) this.cache.set(bmp, (byKey = new Map()));
    const key = colors.join(',') + (flip ? 'f' : '');
    let canvas = byKey.get(key);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = bmp.w;
      canvas.height = bmp.h;
      const c = canvas.getContext('2d')!;
      for (let y = 0; y < bmp.h; y++) {
        for (let x = 0; x < bmp.w; x++) {
          const v = bmp.get(flip ? bmp.w - 1 - x : x, y);
          if (!v) continue;
          c.fillStyle = hex(colors[v - 1] ?? C.magenta);
          c.fillRect(x, y, 1, 1);
        }
      }
      byKey.set(key, canvas);
    }
    return canvas;
  }

  sprite(s: Sprite, frame: number, x: number, y: number, opts: SpriteOptions = {}): void {
    const bmp = s.frames[((frame % s.frames.length) + s.frames.length) % s.frames.length]!;
    const img = this.image(bmp, opts.colors ?? s.colors, opts.flip ?? false);
    const k = opts.scale ?? 1;
    this.ctx.drawImage(img, Math.round(x), Math.round(y), img.width * k, img.height * k);
  }

  /** An animated sprite, advancing at its own rate. */
  anim(s: Sprite, clock: number, x: number, y: number, opts: SpriteOptions = {}): void {
    this.sprite(s, s.rate ? Math.floor(clock / s.rate) : 0, x, y, opts);
  }

  tile(t: Tile, x: number, y: number): void {
    this.ctx.drawImage(this.image(t.bmp, t.colors, false), Math.round(x), Math.round(y));
  }

  /** NES-style dimming: a checkerboard (or sparser) pattern of one colour. */
  dither(x: number, y: number, w: number, h: number, color: number = C.black, density: 1 | 2 | 3 = 2): void {
    x = Math.round(x);
    y = Math.round(y);
    this.ctx.fillStyle = hex(color);
    for (let j = 0; j < h; j++) {
      for (let i = (j % 2); i < w; i += 2) {
        if (density === 1 && j % 2) continue;
        this.ctx.fillRect(x + i, y + j, 1, 1);
      }
      if (density === 3 && j % 2) this.ctx.fillRect(x, y + j, w, 1);
    }
  }

  private glyph(ch: string, x: number, y: number, color: number, scale: number): void {
    const rows = FONT[ch] ?? FONT['?']!;
    this.ctx.fillStyle = hex(color);
    for (let j = 0; j < GLYPH_H; j++) {
      const bits = rows[j]!;
      for (let i = 0; i < GLYPH_W; i++) {
        if (bits & (16 >> i)) this.ctx.fillRect(x + i * scale, y + j * scale, scale, scale);
      }
    }
  }

  textWidth(str: string, opts: TextOptions = {}): number {
    const scale = opts.scale ?? 1;
    const advance = opts.advance ?? ADVANCE;
    return str.length ? ((str.length - 1) * advance + GLYPH_W) * scale : 0;
  }

  text(str: string, x: number, y: number, color: number = C.white, opts: TextOptions = {}): void {
    const scale = opts.scale ?? 1;
    const advance = (opts.advance ?? ADVANCE) * scale;
    const width = this.textWidth(str, opts);
    let left = Math.round(opts.align === 'center' ? x - width / 2 : opts.align === 'right' ? x - width : x);
    y = Math.round(y);
    for (const ch of str.toUpperCase()) {
      if (opts.shadow !== undefined) this.glyph(ch, left + scale, y + scale, opts.shadow, scale);
      this.glyph(ch, left, y, color, scale);
      left += advance;
    }
  }

  /** The 3x5 sign font. */
  tiny(str: string, x: number, y: number, color: number, align: 'left' | 'center' = 'left'): void {
    const width = str.length * TINY_ADVANCE - 1;
    let left = Math.round(align === 'center' ? x - width / 2 : x);
    y = Math.round(y);
    this.ctx.fillStyle = hex(color);
    for (const ch of str.toUpperCase()) {
      const rows = TINY[ch] ?? TINY['?']!;
      for (let j = 0; j < 5; j++) {
        const bits = Number(rows[j]);
        for (let i = 0; i < 3; i++) if (bits & (4 >> i)) this.ctx.fillRect(left + i, y + j, 1, 1);
      }
      left += TINY_ADVANCE;
    }
  }

  /** A boxed panel. */
  panel(x: number, y: number, w: number, h: number, fill: number = C.black, border: number = C.white): void {
    this.rect(x, y, w, h, fill);
    this.box(x + 1, y + 1, w - 2, h - 2, border);
  }
}
