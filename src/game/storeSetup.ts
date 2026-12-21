import type { Rng } from '../core/rng';
import { STORES, type StoreDef, type StoreId } from './layout';
import { FOODS, SHOP_POWERS, type PowerId } from './powerups';
import { ROOMS, parseRoom } from './rooms';
import type { FixtureContent, StoreState } from './run';

/** 1-UPs are rare; food comes mostly from the food court. */
function randomPower(rng: Rng, store: StoreDef): PowerId {
  if (rng.chance(store.theme === 'food' ? 0.85 : 0.08)) return rng.pick(FOODS);
  if (rng.chance(0.06)) return 'life';
  return rng.pick(SHOP_POWERS.filter((p) => p !== 'life'));
}
function fill(rng: Rng, s: StoreDef, blackFriday: boolean): FixtureContent {
  if (blackFriday) return randomPower(rng, s);
  if (s.role === 'shop') return rng.chance(0.4) ? randomPower(rng, s) : 'nothing';
  const r = rng.next();
  const power = s.theme === 'food' ? 0.35 : 0.15;
  return r < power ? randomPower(rng, s) : r < power + 0.18 ? 'trap' : 'nothing';
}
export function setupStores(rng: Rng, blackFriday: boolean): Map<StoreId, StoreState> {
  const out = new Map<StoreId, StoreState>();
  for (const s of STORES) {
    if (s.role === 'closed') continue;
    const n = parseRoom(ROOMS[s.id]!).fixtures.length;
    const contents = Array.from({ length: n }, () => fill(rng, s, blackFriday));
    if (s.role === 'target') contents[rng.int(n)] = 'package';
    // A power-up shop with nothing in it would be a cruel joke even for this game.
    else if (contents.filter((c) => c !== 'nothing').length < 2) contents[0] = contents[n - 1] = randomPower(rng, s);
    const flags = (): boolean[] => new Array<boolean>(n).fill(false);
    out.set(s.id, { id: s.id, contents, opened: flags(), checked: flags(), released: flags(), cleared: false });
  }
  return out;
}
