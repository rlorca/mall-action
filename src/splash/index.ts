// The FLICKERSOFT studio splash. Self-contained: no imports from any game, so
// every future FLICKERSOFT title can drop this folder in. See README.md.
import { GLYPH_H, GLYPH_W, LETTERS, rowsOf } from './glyphs';

/** Timings in 60 Hz frames. */
export const SPLASH_TIMING = {
  /** The name flickers like an NES scene with too many sprites on a line. */
  flickerFrames: 60,
  presentsAt: 108,
  endAt: 186,
} as const;

export const RAINBOW = [
  '#ff4d5e', '#ff9a3c', '#ffe14d', '#7ee05a', '#43d6e8', '#4d7dff', '#a461ff', '#ff62c0',
] as const;

/**
 * While flickering, a letter shows only on alternate frames and neighbouring
 * letters are out of phase. Afterwards everything is solid.
 */
export function letterVisible(frame: number, index: number): boolean {
  if (frame >= SPLASH_TIMING.flickerFrames) return true;
  return (frame + index) % 2 === 0;
}

export type SplashEvent = 'jingle';

export interface SplashOptions {
  name?: string;
  presents?: string;
}

export interface Splash {
  readonly frame: number;
  readonly done: boolean;
  /** Advance one frame. `skip` is true when any button was pressed. */
  update(skip: boolean): SplashEvent[];
  /** Paint into a width x height area of a 2D canvas. */
  draw(ctx: CanvasRenderingContext2D, width: number, height: number): void;
}

function word(
  ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, size: number,
  colour: (index: number) => string | null,
): void {
  const advance = (GLYPH_W + 1) * size;
  let x = Math.round(cx - (text.length * advance - size) / 2);
  Array.from(text).forEach((ch, i) => {
    const fill = colour(i);
    if (fill) {
      rowsOf(LETTERS[ch] ?? LETTERS[' ']).forEach((bits, row) => {
        for (let col = 0; col < GLYPH_W; col++) {
          if (!(bits & (1 << (GLYPH_W - 1 - col)))) continue;
          ctx.fillStyle = '#2a1650';
          ctx.fillRect(x + col * size + Math.ceil(size / 3), y + row * size + Math.ceil(size / 3), size, size);
          ctx.fillStyle = fill;
          ctx.fillRect(x + col * size, y + row * size, size, size);
        }
      });
    }
    x += advance;
  });
}

export function createSplash(options: SplashOptions = {}): Splash {
  const name = (options.name ?? 'FLICKERSOFT').toUpperCase();
  const presents = (options.presents ?? 'PRESENTS').toUpperCase();
  let frame = 0;
  let done = false;
  return {
    get frame() {
      return frame;
    },
    get done() {
      return done;
    },
    update(skip) {
      if (done) return [];
      if (skip) {
        done = true;
        return [];
      }
      frame++;
      if (frame >= SPLASH_TIMING.endAt) done = true;
      return frame === SPLASH_TIMING.flickerFrames ? ['jingle'] : [];
    },
    draw(ctx, width, height) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, width, height);
      const size = Math.max(1, Math.floor((width * 0.86) / (name.length * (GLYPH_W + 1))));
      const y = Math.round(height / 2 - (GLYPH_H * size) / 2 - size * 3);
      word(ctx, name, width / 2, y, size, (i) => (letterVisible(frame, i) ? RAINBOW[i % RAINBOW.length] : null));
      if (frame >= SPLASH_TIMING.flickerFrames) {
        const grow = Math.min(1, (frame - SPLASH_TIMING.flickerFrames) / 14);
        const w = (name.length * (GLYPH_W + 1) - 1) * size * grow;
        const lineY = y + (GLYPH_H + 2) * size;
        ctx.fillStyle = '#fff';
        ctx.fillRect(Math.round(width / 2 - w / 2), lineY, Math.round(w), Math.max(1, Math.round(size / 1.5)));
      }
      if (frame >= SPLASH_TIMING.presentsAt) {
        const small = Math.max(1, Math.round(size / 2));
        word(ctx, presents, width / 2, y + (GLYPH_H + 6) * size, small, () => '#d8d6e8');
      }
    },
  };
}

interface Note {
  freq: number;
  at: number;
  length: number;
}

/** A rising original fanfare, in seconds and hertz. */
export const SPLASH_JINGLE: readonly Note[] = [
  { freq: 523.25, at: 0, length: 0.09 },
  { freq: 659.25, at: 0.09, length: 0.09 },
  { freq: 783.99, at: 0.18, length: 0.09 },
  { freq: 698.46, at: 0.27, length: 0.09 },
  { freq: 880, at: 0.36, length: 0.09 },
  { freq: 1046.5, at: 0.48, length: 0.45 },
];

/** Play the jingle on any Web Audio context. */
export function playSplashJingle(audio: BaseAudioContext, destination: AudioNode): void {
  const start = audio.currentTime + 0.01;
  for (const voice of [{ mul: 1, type: 'square', vol: 0.12 }, { mul: 0.5, type: 'triangle', vol: 0.2 }] as const) {
    for (const note of SPLASH_JINGLE) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = voice.type;
      osc.frequency.value = note.freq * voice.mul;
      gain.gain.setValueAtTime(voice.vol, start + note.at);
      gain.gain.exponentialRampToValueAtTime(0.001, start + note.at + note.length);
      osc.connect(gain).connect(destination);
      osc.start(start + note.at);
      osc.stop(start + note.at + note.length + 0.02);
    }
  }
}
