/**
 * The FLICKERSOFT studio splash. Self-contained: no imports, no canvas, no audio, no timers.
 * Step it 60 times a second, draw it through a one-method target. See README.md.
 */
export interface SplashTarget<Colour> {
  rect(x: number, y: number, w: number, h: number, colour: Colour): void;
}
export interface SplashOptions<Colour> {
  width?: number;
  height?: number;
  /** One colour per letter, repeated if there are fewer than eleven. */
  rainbow: readonly Colour[];
  background: Colour;
  text: Colour;
  /** Called once, on the frame the letters settle. */
  onJingle?: () => void;
}
export const WORD = 'FLICKERSOFT';
/** Timeline, in 60 Hz frames. */
export const TIMING = { flicker: 12, settle: 74, underline: 90, presents: 108, done: 186 } as const;

export interface JingleNote { at: number; note: string; frames: number; voice: 'lead' | 'harmony' | 'bass' }
/** An original five-note sting. `at` is in frames after the letters settle. */
export const JINGLE: readonly JingleNote[] = [
  { at: 0, note: 'G4', frames: 5, voice: 'lead' }, { at: 6, note: 'B4', frames: 5, voice: 'lead' }, { at: 12, note: 'D5', frames: 5, voice: 'lead' },
  { at: 18, note: 'A5', frames: 9, voice: 'lead' }, { at: 30, note: 'G5', frames: 40, voice: 'lead' },
  { at: 18, note: 'F#5', frames: 9, voice: 'harmony' }, { at: 30, note: 'B4', frames: 40, voice: 'harmony' },
  { at: 0, note: 'G2', frames: 16, voice: 'bass' }, { at: 18, note: 'D3', frames: 9, voice: 'bass' }, { at: 30, note: 'G2', frames: 44, voice: 'bass' },
];

/** 7x7 letters, one byte per row, bit 6 leftmost. Only what the two words need. */
const LETTERS: Record<string, readonly number[]> = {
  F: [0x7f, 0x7f, 0x60, 0x7e, 0x7e, 0x60, 0x60], L: [0x60, 0x60, 0x60, 0x60, 0x60, 0x7f, 0x7f], I: [0x3f, 0x3f, 0x0c, 0x0c, 0x0c, 0x3f, 0x3f],
  C: [0x3e, 0x7f, 0x60, 0x60, 0x60, 0x7f, 0x3e], K: [0x63, 0x66, 0x6c, 0x78, 0x6c, 0x66, 0x63], E: [0x7f, 0x7f, 0x60, 0x7c, 0x60, 0x7f, 0x7f],
  R: [0x7e, 0x7f, 0x63, 0x7f, 0x7e, 0x66, 0x63], S: [0x3f, 0x7f, 0x60, 0x3e, 0x03, 0x7f, 0x7e], O: [0x3e, 0x7f, 0x63, 0x63, 0x63, 0x7f, 0x3e],
  T: [0x3f, 0x3f, 0x0c, 0x0c, 0x0c, 0x0c, 0x0c], P: [0x7e, 0x7f, 0x63, 0x7f, 0x7e, 0x60, 0x60], N: [0x63, 0x73, 0x7b, 0x7f, 0x6f, 0x67, 0x63],
};

/**
 * Sprite-overflow flicker: too many sprites on one scanline, so the machine shows half of them each frame.
 * Letters alternate every frame, neighbours in opposite phase; after the settle frame all are solid.
 */
export function letterVisible(index: number, frame: number): boolean {
  if (frame < TIMING.flicker) return false;
  return frame >= TIMING.settle || (frame + index) % 2 === 0;
}

export class Splash<Colour> {
  frame = 0;
  private over = false;
  constructor(private readonly o: SplashOptions<Colour>) {}
  get done(): boolean {
    return this.over || this.frame >= TIMING.done;
  }
  /** Advances one frame. Pass true when any button was pressed to skip. */
  step(skip = false): void {
    if (this.done) return;
    if (skip) {
      this.over = true;
      return;
    }
    this.frame++;
    if (this.frame === TIMING.settle) this.o.onJingle?.();
  }
  draw(g: SplashTarget<Colour>): void {
    const { width = 256, height = 240, rainbow, background, text } = this.o;
    g.rect(0, 0, width, height, background);
    const cell = 20;
    const x0 = Math.round((width - WORD.length * cell + 4) / 2);
    const y0 = Math.round(height / 2) - 24;
    [...WORD].forEach((ch, i) => {
      if (letterVisible(i, this.frame)) glyph(g, ch, x0 + i * cell, y0, 2, 3, rainbow[i % rainbow.length]!);
    });
    if (this.frame >= TIMING.underline) {
      const full = WORD.length * cell - 4;
      const w = Math.min(full, (this.frame - TIMING.underline) * 16);
      for (let i = 0; i < WORD.length; i++) {
        const seg = Math.min(cell, w - i * cell);
        if (seg > 0) g.rect(x0 + i * cell, y0 + 26, seg, 3, rainbow[i % rainbow.length]!);
      }
    }
    if (this.frame >= TIMING.presents) [...'PRESENTS'].forEach((ch, i) => glyph(g, ch, Math.round(width / 2) - 32 + i * 8, y0 + 42, 1, 1, text));
  }
}
function glyph<C>(g: SplashTarget<C>, ch: string, x: number, y: number, sx: number, sy: number, c: C): void {
  LETTERS[ch]!.forEach((row, j) => {
    for (let i = 0; i < 7; i++) if (row & (64 >> i)) g.rect(x + i * sx, y + j * sy, sx, sy, c);
  });
}
