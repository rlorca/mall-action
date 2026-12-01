// Everything that can hurt the agent, in either scene.
import { ARMOR_INVULN_FRAMES } from '../core/constants';
import { emit, fx, shake } from './messages';
import type { DeathCause, Game } from './types';

export const invincible = (g: Game): boolean => g.player.powers.star > 0;

/** Combat damage: armour can absorb it. Returns true if the agent died. */
export function hurtAgent(g: Game, cause: DeathCause): boolean {
  const inStore = g.scene === 'store' && g.store;
  const a = inStore ? g.store!.agent : g.mall.agent;
  if (a.mode === 'dying') return false;
  if (!inStore) {
    const mode = g.mall.agent.mode;
    if (mode === 'booth' || mode === 'zip' || mode === 'drop' || mode === 'land' || mode === 'selfie' || mode === 'exit') {
      return false;
    }
  }
  if (a.invuln > 0 || invincible(g)) return false;
  // Armour stops bullets and blows, not physics.
  if ((cause === 'bullet' || cause === 'contact' || cause === 'bot') && g.player.powers.armor) {
    g.player.powers.armor = null;
    a.invuln = ARMOR_INVULN_FRAMES;
    emit(g, 'hurt');
    return false;
  }
  killAgent(g, cause);
  return true;
}

/** Death regardless of armour or invulnerability (crushing, long falls). */
export function killAgent(g: Game, cause: DeathCause): void {
  const inStore = g.scene === 'store' && g.store;
  if (inStore) {
    const a = g.store!.agent;
    if (a.mode === 'dying') return;
    a.mode = 'dying';
    a.timer = 0;
    a.search = null;
    a.holding = null;
    fx(g, 'puff', a.x, 0.8, a.z);
  } else {
    const a = g.mall.agent;
    if (a.mode === 'dying') return;
    a.mode = 'dying';
    a.timer = 0;
    a.vx = 0;
    a.vy = 0;
    a.slide = null;
    a.kick = false;
    g.mall.kioskPanel = null;
    g.mall.photo = 0;
    fx(g, 'puff', a.x, a.y + 0.8, 0);
  }
  g.events.push({ type: 'death', cause });
  emit(g, cause === 'crush' ? 'crush' : 'hurt');
  emit(g, 'death');
  shake(g, cause === 'crush' ? 8 : 4);
}
