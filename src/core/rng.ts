/**
 * Deterministic seeded PRNG (mulberry32). All game logic draws randomness from an Rng
 * stored in the game state, so a given seed always replays the same.
 */
export class Rng {
  state: number;
  constructor(seed: number) {
    this.state = seed >>> 0 || 0x9e3779b9;
  }
  /** Float in [0, 1). */
  next(): number {
    let t = (this.state = (this.state + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** Integer in [min, max] inclusive. */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
  chance(p: number): boolean {
    return this.next() < p;
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
  /** Pick avoiding a given value when possible. */
  pickNot<T>(arr: readonly T[], avoid: T | undefined): T {
    if (arr.length <= 1) return arr[0];
    let v = this.pick(arr);
    for (let i = 0; i < 8 && v === avoid; i++) v = this.pick(arr);
    if (v === avoid) v = arr[(arr.indexOf(avoid as T) + 1) % arr.length];
    return v;
  }
  shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}
