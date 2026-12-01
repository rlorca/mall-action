// Shots across the shop floor. Fixtures, counters and decor block the aisles.
import { secs } from '../../core/constants';
import { hurtAgent } from '../damage';
import { emit, fx } from '../messages';
import type { Game, StoreBullet, StoreState } from '../types';
import { releaseToys } from './extras';
import { hitGuard } from './guards';
import { isDoorCell, isSolid } from './room';
import { roomOf } from './store';

const SUBSTEPS = 3;

/** Advance one bullet; false once it has been used up. */
function advance(g: Game, store: StoreState, b: StoreBullet): boolean {
  const room = roomOf(store.id);
  const a = store.agent;
  for (let i = 0; i < SUBSTEPS; i++) {
    b.x += b.vx / SUBSTEPS;
    b.z += b.vz / SUBSTEPS;
    if (b.x < 0 || b.x > room.w || b.z < 0 || b.z > room.d) {
      if (b.z > room.d && isDoorCell(room, Math.floor(b.x), room.d - 1)) return false;
      fx(g, 'sparks', Math.max(0, Math.min(room.w, b.x)), 0.85, Math.max(0, Math.min(room.d, b.z)), 'store');
      return false;
    }
    if (b.owner === 'player') {
      const guard = store.guards.find(
        (x) => x.state !== 'die' && Math.abs(x.x - b.x) < 0.42 && Math.abs(x.z - b.z) < 0.42,
      );
      if (guard) {
        hitGuard(g, store, guard);
        return false;
      }
    } else if (a.mode === 'normal' && Math.abs(a.x - b.x) < 0.34 && Math.abs(a.z - b.z) < 0.34) {
      if (b.owner === 'shoe') {
        if (a.invuln === 0) {
          a.stun = Math.max(a.stun, secs(0.5));
          a.search = null;
          emit(g, 'hurt');
        }
      } else {
        hurtAgent(g, 'bullet');
      }
      return false;
    }
    const c = Math.floor(b.x);
    const r = Math.floor(b.z);
    // A shoe is lobbed over the shelves.
    if (b.owner !== 'shoe' && isSolid(room, c, r)) {
      const index = g.stores[store.id].fixtures.findIndex((f) => f.cell[0] === c && f.cell[1] === r);
      if (b.owner === 'player' && index >= 0) releaseToys(g, store, index);
      fx(g, 'sparks', b.x, 0.85, b.z, 'store');
      return false;
    }
  }
  return --b.life > 0;
}

export function stepStoreBullets(g: Game, store: StoreState): void {
  store.bullets = store.bullets.filter((b) => advance(g, store, b));
  if (store.agent.mode === 'dying') store.bullets = [];
}
