import { BTN } from '../core/input';

const { UP, DOWN, LEFT, RIGHT, A, B } = BTN;
export const KONAMI: readonly number[] = [UP, UP, DOWN, DOWN, LEFT, RIGHT, LEFT, RIGHT, B, A];

/** Compares the last ten presses, so extra leading Ups (or anything else) do no harm. */
export class KonamiDetector {
  private last: number[] = [];
  /** Feed the buttons pressed on this step; true when the code has just been completed. */
  feed(pressed: number): boolean {
    for (const b of [UP, DOWN, LEFT, RIGHT, B, A, BTN.SELECT]) if (pressed & b) this.last.push(b);
    this.last = this.last.slice(-KONAMI.length);
    const hit = pressed !== 0 && this.last.length === KONAMI.length && this.last.every((b, i) => b === KONAMI[i]);
    if (hit) this.last = [];
    return hit;
  }
}
