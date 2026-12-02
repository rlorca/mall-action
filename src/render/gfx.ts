/**
 * Rendering helpers: sprite/tile -> canvas -> THREE texture caches, palette variants, pixel text.
 * Every colour still comes from the NES master palette: "shading" is done by stepping palette entries
 * one luminance row down (like NES palette fades), never by blending.
 */
import * as THREE from 'three';
import { SPRITES, TILES, type Sprite, type Tile } from '../art/index';
import { FONT, TINY, type Font } from '../art/font';
import { paletteCss, paletteRGB } from '../core/palette';

/** One NES luminance row darker (0x3_ -> 0x2_ ... 0x0_ -> black). */
export function darker(idx: number, steps = 1): number {
  let i = idx;
  for (let s = 0; s < steps; s++) i = i >= 0x10 ? i - 0x10 : 0x0f;
  return i;
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

const spriteCanvasCache = new Map<string, HTMLCanvasElement>();

/** Canvas for one sprite frame, optional palette override and darkening. */
export function spriteCanvas(name: string, frame = 0, pal?: readonly number[], dark = 0): HTMLCanvasElement {
  const s = SPRITES[name];
  const key = `${name}|${frame % (s?.frames.length ?? 1)}|${pal?.join(',') ?? ''}|${dark}`;
  let c = spriteCanvasCache.get(key);
  if (c) return c;
  if (!s) {
    c = makeCanvas(8, 8);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#f0f';
    ctx.fillRect(0, 0, 8, 8);
    spriteCanvasCache.set(key, c);
    return c;
  }
  c = makeCanvas(s.w, s.h);
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(s.w, s.h);
  const f = s.frames[frame % s.frames.length];
  const p = (pal ?? s.pal).map((x) => darker(x, dark));
  for (let i = 0; i < f.length; i++) {
    const v = f[i];
    if (!v) continue;
    const [r, gg, b] = paletteRGB(p[v - 1]);
    img.data[i * 4] = r;
    img.data[i * 4 + 1] = gg;
    img.data[i * 4 + 2] = b;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  spriteCanvasCache.set(key, c);
  return c;
}

export function spriteInfo(name: string): Sprite | undefined {
  return SPRITES[name];
}

/** Animation frame for a sprite at time t (frames). */
export function animFrame(name: string, t: number): number {
  const s = SPRITES[name];
  if (!s) return 0;
  return Math.floor(t / s.rate) % s.frames.length;
}

function prep(tex: THREE.Texture, repeat = false): THREE.Texture {
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.NoColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

const spriteTexCache = new Map<string, THREE.Texture>();
export function spriteTexture(name: string, frame = 0, pal?: readonly number[], dark = 0): THREE.Texture {
  const s = SPRITES[name];
  const key = `${name}|${frame % (s?.frames.length ?? 1)}|${pal?.join(',') ?? ''}|${dark}`;
  let t = spriteTexCache.get(key);
  if (!t) {
    t = prep(new THREE.CanvasTexture(spriteCanvas(name, frame, pal, dark)));
    spriteTexCache.set(key, t);
  }
  return t;
}

const tileCanvasCache = new Map<string, HTMLCanvasElement>();
export function tileCanvas(name: string, dark = 0): HTMLCanvasElement {
  const key = `${name}|${dark}`;
  let c = tileCanvasCache.get(key);
  if (c) return c;
  const t: Tile | undefined = TILES[name];
  c = makeCanvas(t?.w ?? 16, t?.h ?? 16);
  const ctx = c.getContext('2d')!;
  if (!t) {
    ctx.fillStyle = '#808';
    ctx.fillRect(0, 0, 16, 16);
  } else {
    const img = ctx.createImageData(t.w, t.h);
    const pal = t.pal.map((x) => darker(x, dark));
    for (let i = 0; i < t.data.length; i++) {
      const [r, gg, b] = paletteRGB(pal[t.data[i] & 3]);
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = gg;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  tileCanvasCache.set(key, c);
  return c;
}

const tileTexCache = new Map<string, THREE.Texture>();
/** Repeating texture for a tile; `dark` steps the palette down for shaded faces. */
export function tileTexture(name: string, dark = 0): THREE.Texture {
  const key = `${name}|${dark}`;
  let t = tileTexCache.get(key);
  if (!t) {
    t = prep(new THREE.CanvasTexture(tileCanvas(name, dark)), true);
    tileTexCache.set(key, t);
  }
  return t;
}

/** Arbitrary canvas-drawn texture (facades, signs, sky), cached by key. */
const customTexCache = new Map<string, THREE.Texture>();
export function customTexture(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, repeat = false): THREE.Texture {
  let t = customTexCache.get(key);
  if (t) return t;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  t = prep(new THREE.CanvasTexture(c), repeat);
  customTexCache.set(key, t);
  return t;
}

/** Flat colour (palette index) as a 1x1 texture-less material colour. */
export function palColor(idx: number): THREE.Color {
  const [r, g, b] = paletteRGB(idx);
  return new THREE.Color(r / 255, g / 255, b / 255);
}

// ---------------------------------------------------------------- text
const glyphCache = new Map<string, HTMLCanvasElement>();
function glyphCanvas(font: Font, ch: string, color: string): HTMLCanvasElement | null {
  const g = font.glyphs[ch] ?? font.glyphs[ch.toUpperCase()];
  if (!g) return null;
  const key = `${font.glyphW}|${ch}|${color}`;
  let c = glyphCache.get(key);
  if (c) return c;
  c = makeCanvas(font.glyphW, font.glyphH);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = color;
  g.forEach((row, y) => row.forEach((on, x) => on && ctx.fillRect(x, y, 1, 1)));
  glyphCache.set(key, c);
  return c;
}

export interface TextOpts {
  font?: Font;
  color?: number;
  shadow?: number | null;
  align?: 'left' | 'center' | 'right';
  scale?: number;
}

export function measure(text: string, font: Font = FONT, scale = 1): number {
  return text.length ? (text.length * font.cellW - (font.cellW - font.glyphW)) * scale : 0;
}

/** Draw pixel text; colours are NES palette indices. Returns the drawn width. */
export function drawText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, opts: TextOpts = {}): number {
  const font = opts.font ?? FONT;
  const scale = opts.scale ?? 1;
  const w = measure(text, font, scale);
  let x0 = Math.round(x);
  if (opts.align === 'center') x0 = Math.round(x - w / 2);
  else if (opts.align === 'right') x0 = Math.round(x - w);
  const y0 = Math.round(y);
  const color = paletteCss(opts.color ?? 0x30);
  const shadow = opts.shadow === undefined ? 0x0f : opts.shadow;
  const passes: [number, string][] = shadow === null ? [[0, color]] : [[1, paletteCss(shadow)], [0, color]];
  for (const [off, col] of passes) {
    for (let i = 0; i < text.length; i++) {
      const gc = glyphCanvas(font, text[i], col);
      if (!gc) continue;
      ctx.drawImage(gc, x0 + i * font.cellW * scale + off * scale, y0 + off * scale, font.glyphW * scale, font.glyphH * scale);
    }
  }
  return w;
}

export { FONT, TINY };

export function fillPal(ctx: CanvasRenderingContext2D, idx: number, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = paletteCss(idx);
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Draw a sprite onto a 2D context (pixel-exact), optionally mirrored. */
export function drawSprite(ctx: CanvasRenderingContext2D, name: string, frame: number, x: number, y: number, flip = false, pal?: readonly number[], scale = 1): void {
  const c = spriteCanvas(name, frame, pal);
  if (flip) {
    ctx.save();
    ctx.translate(Math.round(x) + c.width * scale, Math.round(y));
    ctx.scale(-1, 1);
    ctx.drawImage(c, 0, 0, c.width * scale, c.height * scale);
    ctx.restore();
  } else ctx.drawImage(c, Math.round(x), Math.round(y), c.width * scale, c.height * scale);
}
