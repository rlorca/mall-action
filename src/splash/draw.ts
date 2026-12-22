/** Draws the splash onto any 2D canvas. Self-contained: own glyphs and colours. */
import { FLICKER_FRAMES, letterVisible, PRESENTS_AT, SPLASH_WORD, UNDERLINE_AT, type SplashState } from './splash';

/** 5x7 glyphs, only the letters this screen needs. */
const GLYPHS: Record<string, readonly number[]> = {
  C: [14, 17, 16, 16, 16, 17, 14],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  I: [14, 4, 4, 4, 4, 4, 14],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  N: [17, 17, 25, 21, 19, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
};

/** NES palette colours, one per letter, running through the rainbow. */
export const RAINBOW = [
  '#f83800', '#e45c10', '#fca044', '#f8b800', '#b8f818', '#58d854',
  '#00e8d8', '#3cbcfc', '#6888fc', '#9878f8', '#f878f8',
] as const;
export const SPLASH_WHITE = '#fcfcfc';
export const SPLASH_GREY = '#bcbcbc';

export interface Surface {
  fillStyle: string | CanvasGradient | CanvasPattern;
  fillRect(x: number, y: number, w: number, h: number): void;
}

function glyph(ctx: Surface, ch: string, x: number, y: number, scale: number, color: string): void {
  const rows = GLYPHS[ch];
  if (!rows) return;
  ctx.fillStyle = color;
  rows.forEach((bits, j) => {
    for (let i = 0; i < 5; i++) if (bits & (16 >> i)) ctx.fillRect(x + i * scale, y + j * scale, scale, scale);
  });
}

function word(ctx: Surface, text: string, width: number, y: number, scale: number, color: (i: number) => string, show: (i: number) => boolean): number {
  const advance = 6 * scale;
  const x0 = Math.floor((width - (text.length * advance - scale)) / 2);
  for (let i = 0; i < text.length; i++) {
    if (show(i)) glyph(ctx, text[i]!, x0 + i * advance, y, scale, color(i));
  }
  return x0;
}

export function drawSplash(ctx: Surface, s: SplashState, width: number, height: number): void {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
  const scale = 3;
  const y = Math.floor(height / 2) - 22;
  const x0 = word(ctx, SPLASH_WORD, width, y, scale, (i) => RAINBOW[i % RAINBOW.length]!, (i) => letterVisible(s.t, i));
  const wordWidth = SPLASH_WORD.length * 6 * scale - scale;
  if (s.t >= UNDERLINE_AT) {
    // The underline grows out from the middle.
    const half = Math.min(wordWidth / 2, (s.t - UNDERLINE_AT) * 10);
    ctx.fillStyle = SPLASH_WHITE;
    ctx.fillRect(Math.floor(x0 + wordWidth / 2 - half), y + 7 * scale + 4, Math.ceil(half * 2), 2);
  }
  if (s.t >= PRESENTS_AT) word(ctx, 'PRESENTS', width, y + 7 * scale + 16, 1, () => SPLASH_GREY, () => true);
  if (s.t >= FLICKER_FRAMES && s.t < FLICKER_FRAMES + 6) {
    ctx.fillStyle = SPLASH_WHITE;
    ctx.fillRect(x0 - 6, y - 4, 2, 2);
    ctx.fillRect(x0 + wordWidth + 4, y + 7 * scale, 2, 2);
  }
}
