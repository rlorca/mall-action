/**
 * FLICKERSOFT studio splash — reusable, self-contained module (no game imports).
 *
 * Timeline (60 Hz frames):
 *   0..FLICKER_START   black
 *   FLICKER_START..SETTLE   letters flicker on ALTERNATE frames, neighbours out of phase
 *                           (an NES scene with too many sprites on one scanline)
 *   SETTLE             letters go solid, jingle fires, underline sweeps in
 *   PRESENTS           "PRESENTS" appears
 *   DONE               hand over to the title (about 3 s total)
 */
export const SPLASH_WORD = 'FLICKERSOFT';
export const SPLASH_TIMING = {
  flickerStart: 8,
  settle: 68,
  underlineEnd: 88,
  presents: 100,
  done: 190,
} as const;

/** Rainbow colours (NES-palette hexes) for the letters. */
export const SPLASH_COLORS = ['#f83800', '#fca044', '#f8b800', '#b8f818', '#58d854', '#00e8d8', '#3cbcfc', '#6888fc', '#9878f8', '#f878f8', '#f85898'];

export interface SplashInfo {
  /** visibility of each letter of SPLASH_WORD this frame */
  letters: boolean[];
  /** 0..1 underline sweep */
  underline: number;
  presents: boolean;
  /** true on the single frame the jingle should start */
  jingle: boolean;
  done: boolean;
}

/** Pure timing function: what the splash shows on frame f (f starts at 1). */
export function splashInfo(f: number): SplashInfo {
  const T = SPLASH_TIMING;
  const n = SPLASH_WORD.length;
  let letters: boolean[];
  if (f < T.flickerStart) letters = new Array(n).fill(false);
  else if (f < T.settle) letters = Array.from({ length: n }, (_, i) => (f + i) % 2 === 0);
  else letters = new Array(n).fill(true);
  return {
    letters,
    underline: f < T.settle ? 0 : Math.min(1, (f - T.settle) / (T.underlineEnd - T.settle)),
    presents: f >= T.presents,
    jingle: f === T.settle,
    done: f >= T.done,
  };
}

// 5x7 glyphs for the letters the splash needs.
const G: Record<string, string[]> = {
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
};

function glyph(ctx: CanvasRenderingContext2D, ch: string, x: number, y: number, s: number, color: string, shade?: string): void {
  const rows = G[ch];
  if (!rows) return;
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 5; i++) {
      if (rows[j][i] !== '1') continue;
      if (shade) {
        ctx.fillStyle = shade;
        ctx.fillRect(x + i * s + 1, y + j * s + 1, s, s);
      }
      ctx.fillStyle = color;
      ctx.fillRect(x + i * s, y + j * s, s, s);
    }
}

/** Draw splash frame f onto a 2D context of size w x h (pixel art; disable smoothing on the canvas). */
export function drawSplash(ctx: CanvasRenderingContext2D, f: number, w = 256, h = 240): void {
  const info = splashInfo(f);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  const s = 3;
  const adv = 6 * s;
  const total = SPLASH_WORD.length * adv - s;
  const x0 = Math.floor((w - total) / 2);
  const y0 = Math.floor(h / 2) - 24;
  SPLASH_WORD.split('').forEach((ch, i) => {
    if (!info.letters[i]) return;
    glyph(ctx, ch, x0 + i * adv, y0, s, SPLASH_COLORS[i % SPLASH_COLORS.length], '#202020');
  });
  if (info.underline > 0) {
    const uw = Math.round(total * info.underline);
    for (let k = 0; k < uw; k += 2) {
      ctx.fillStyle = SPLASH_COLORS[Math.floor((k / total) * SPLASH_COLORS.length) % SPLASH_COLORS.length];
      ctx.fillRect(x0 + k, y0 + 7 * s + 5, 2, 2);
    }
  }
  if (info.presents) {
    const word = 'PRESENTS';
    const ps = 1;
    const pw = word.length * 6 * ps - ps;
    word.split('').forEach((ch, i) => glyph(ctx, ch, Math.floor((w - pw) / 2) + i * 6 * ps, y0 + 7 * s + 18, ps, '#bcbcbc'));
  }
}
