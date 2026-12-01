// Deterministic seeded randomness (mulberry32). All game logic draws from an
// Rng stored in the game state, so a seed always replays the same.

export interface Rng {
  s: number;
}

export const createRng = (seed: number): Rng => ({ s: seed >>> 0 });

/** Uniform float in [0, 1). */
export function random(r: Rng): number {
  r.s = (r.s + 0x6d2b79f5) >>> 0;
  let t = r.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const range = (r: Rng, a: number, b: number): number => a + random(r) * (b - a);
/** Integer in [a, b], both inclusive. */
export const int = (r: Rng, a: number, b: number): number => a + Math.floor(random(r) * (b - a + 1));
export const chance = (r: Rng, p: number): boolean => random(r) < p;

export function pick<T>(r: Rng, items: readonly T[]): T {
  return items[Math.floor(random(r) * items.length)];
}

export function shuffle<T>(r: Rng, items: readonly T[]): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random(r) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Random index in [0, n) that differs from `last` whenever n > 1. */
export function indexExcept(r: Rng, n: number, last: number): number {
  if (n <= 1) return 0;
  if (last < 0 || last >= n) return int(r, 0, n - 1);
  const i = int(r, 0, n - 2);
  return i >= last ? i + 1 : i;
}
