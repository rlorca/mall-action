/** A sprite: a few frames of indexed pixels plus at most three palette colours. */
import { Bitmap, fromRows } from './bitmap';

export interface Sprite {
  w: number;
  h: number;
  /** Master-palette indices for colour slots 1..3. */
  colors: readonly number[];
  frames: readonly Bitmap[];
  /** Simulation frames per animation frame (0 = the game picks frames itself). */
  rate: number;
}

export function sprite(colors: readonly number[], frames: readonly Bitmap[], rate = 0): Sprite {
  return { w: frames[0]!.w, h: frames[0]!.h, colors, frames, rate };
}

/** Frames given as ASCII rows. */
export function ascii(w: number, h: number, colors: readonly number[], frames: readonly (readonly string[])[], rate = 0): Sprite {
  return sprite(colors, frames.map((f) => fromRows(w, h, f)), rate);
}

/** Frames painted by code. */
export function painted(w: number, h: number, colors: readonly number[], count: number, draw: (b: Bitmap, frame: number) => void, rate = 0): Sprite {
  const frames: Bitmap[] = [];
  for (let i = 0; i < count; i++) {
    const b = new Bitmap(w, h);
    draw(b, i);
    frames.push(b);
  }
  return sprite(colors, frames, rate);
}
