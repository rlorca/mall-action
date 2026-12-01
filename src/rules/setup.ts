// Hiding packages, power-ups and traps in the stores for a new level.
import { chance, int, shuffle, type Rng } from '../core/rng';
import { STOREFRONTS, type StoreId } from '../data/mall';
import { randomFood, randomGear } from './powerups';
import { roomOf } from './store/store';
import type { Content, StoreProgress } from './types';

/** Hot Spy on a Stick is where most of the food comes from. */
const FOOD_STORE: StoreId = 'hotspy';

export function setupStores(rng: Rng, blackFriday: boolean): Record<string, StoreProgress> {
  const out: Record<string, StoreProgress> = {};
  for (const shop of STOREFRONTS) {
    if (shop.role === 'closed') continue;
    const room = roomOf(shop.id);
    const gift = (): Content => ({
      kind: 'powerup', type: shop.id === FOOD_STORE ? randomFood(rng) : randomGear(rng),
    });
    const contents: Content[] = room.fixtures.map(() => ({ kind: 'nothing' }));
    const order = shuffle(rng, contents.map((_, i) => i));
    if (shop.role === 'target') {
      contents[order.shift()!] = { kind: 'package' };
      const traps = int(rng, 1, 2);
      for (let i = 0; i < traps; i++) contents[order.shift()!] = { kind: 'trap' };
      const gifts = shop.id === FOOD_STORE ? 3 : int(rng, 1, 2);
      for (let i = 0; i < gifts; i++) contents[order.shift()!] = gift();
    } else {
      // Power-up shops hold only power-ups or nothing.
      const gifts = Math.max(2, Math.round(contents.length * (0.25 + (chance(rng, 0.5) ? 0.1 : 0))));
      for (let i = 0; i < gifts && order.length; i++) contents[order.shift()!] = gift();
    }
    // Black Friday: everything that is not a package is a bargain.
    if (blackFriday) {
      contents.forEach((c, i) => {
        if (c.kind !== 'package' && c.kind !== 'powerup') contents[i] = gift();
      });
    }
    out[shop.id] = {
      cleared: false,
      fallen: [],
      fixtures: room.fixtures.map((f, i) => ({
        cell: f.cell, kind: f.kind, opened: false, content: contents[i], fittingRolled: false, toysReleased: false,
      })),
    };
  }
  return out;
}
