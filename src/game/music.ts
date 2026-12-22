/** Which tune should be playing, decided purely from the game state. */
import type { Game, StoreId } from './types';

export type MusicName =
  | 'title' | 'mall' | 'alarm' | 'elevator' | 'sideB' | 'clear' | 'gameover'
  | Exclude<StoreId, 'blockbluster' | 'circuitpity' | 'borderline'>;

export function musicFor(game: Game): MusicName | null {
  switch (game.scene) {
    case 'title':
      return 'title';
    case 'mall': {
      const L = game.level;
      if (!L || L.player.state === 'dying') return null;
      if (L.alarm) return 'alarm';
      return L.player.riding ? 'elevator' : 'mall';
    }
    case 'store': {
      const S = game.store;
      if (!S || S.death > 0 || S.egg?.phase === 'hold') return null;
      return S.booth ? 'sideB' : (S.id as MusicName);
    }
    case 'clear':
      return 'clear';
    case 'gameover':
      return game.over?.phase === 'final' ? 'gameover' : null;
    default:
      return null;
  }
}

/** The elevator motor hum plays while you ride a moving car. */
export function humming(game: Game): boolean {
  const L = game.level;
  if (game.scene !== 'mall' || !L || game.overlay) return false;
  const p = L.player;
  const car = p.car ?? p.roof;
  return car !== null && L.cars[car].moving;
}
