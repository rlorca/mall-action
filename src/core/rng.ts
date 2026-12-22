/**
 * Deterministic seeded randomness (mulberry32). Every random decision in the game
 * rules draws from an Rng that lives inside the game state, so a seed replays exactly.
 */
export interface Rng {
  s: number;
}

export function createRng(seed: number): Rng {
  return { s: seed >>> 0 };
}

/** Float in [0, 1). */
export function next(r: Rng): number {
  r.s = (r.s + 0x6d2b79f5) >>> 0;
  let t = r.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Integer in [0, n). */
export function int(r: Rng, n: number): number {
  return Math.floor(next(r) * n);
}

/** Integer in [a, b]. */
export function range(r: Rng, a: number, b: number): number {
  return a + int(r, b - a + 1);
}

export function chance(r: Rng, p: number): boolean {
  return next(r) < p;
}

export function pick<T>(r: Rng, items: readonly T[]): T {
  return items[int(r, items.length)] as T;
}

export function weighted<T>(r: Rng, items: readonly (readonly [T, number])[]): T {
  let total = 0;
  for (const [, w] of items) total += w;
  let roll = next(r) * total;
  for (const [v, w] of items) {
    roll -= w;
    if (roll < 0) return v;
  }
  return items[items.length - 1]![0];
}
