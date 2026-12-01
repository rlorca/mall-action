// Which piece of music the current moment calls for.
import type { StoreId } from '../data/mall';
import type { Game } from './types';

export type OpenStoreId = Exclude<StoreId, 'blockbluster' | 'circuit' | 'borderline'>;
export type TrackId = 'title' | 'mall' | 'alarm' | 'elevator' | 'bonus' | OpenStoreId;

export function musicFor(g: Game): TrackId | null {
  if (g.screen === 'title') return 'title';
  if (g.screen !== 'play') return null;
  if (g.scene === 'store' && g.store) return g.store.booth ? 'bonus' : (g.store.id as OpenStoreId);
  const a = g.mall.agent;
  if (a.mode === 'dying') return null;
  if (a.inCar || a.onRoof) return 'elevator';
  return g.alarm ? 'alarm' : 'mall';
}

/** True while the agent rides a moving car (for the motor hum). */
export function riding(g: Game): boolean {
  if (g.screen !== 'play' || g.scene !== 'mall' || g.overlay) return false;
  const id = g.mall.agent.inCar ?? g.mall.agent.onRoof;
  return !!id && g.mall.cars.some((c) => c.id === id && c.moving);
}
