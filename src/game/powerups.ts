export type PowerId = 'rapid' | 'spread' | 'armor' | 'sneakers' | 'radar' | 'life' | 'cinnabomb' | 'juice' | 'pretzel';
export const SHOP_POWERS: readonly PowerId[] = ['rapid', 'spread', 'armor', 'sneakers', 'radar', 'life'];
export const FOODS: readonly PowerId[] = ['cinnabomb', 'juice', 'pretzel'];
export const DURATION = { rapid: 1200, spread: 1200, sneakers: 1200, cinnabomb: 360, juice: 720 } as const;

export interface PowerState {
  weapon: 'rapid' | 'spread' | null;
  weaponT: number;
  speed: 'sneakers' | 'juice' | null;
  speedT: number;
  armor: boolean;
  radar: boolean;
  cinna: number;
}
export const newPowers = (): PowerState => ({ weapon: null, weaponT: 0, speed: null, speedT: 0, armor: false, radar: false, cinna: 0 });

/** Applies a power-up. '1-UP' only changes lives, which the caller owns. */
export function grantPower(p: PowerState, id: PowerId): void {
  switch (id) {
    case 'rapid':
    case 'spread':
      p.weapon = id;
      p.weaponT = DURATION[id];
      break;
    case 'sneakers':
    case 'juice':
      p.speed = id;
      p.speedT = DURATION[id];
      break;
    case 'armor':
    case 'pretzel':
      p.armor = true;
      break;
    case 'radar':
      p.radar = true;
      break;
    case 'cinnabomb':
      p.cinna = DURATION.cinnabomb;
      break;
    case 'life':
      break;
  }
}
export function tickPowers(p: PowerState): void {
  if (p.weaponT > 0 && --p.weaponT === 0) p.weapon = null;
  if (p.speedT > 0 && --p.speedT === 0) p.speed = null;
  if (p.cinna > 0) p.cinna--;
}
/** Death takes everything but the radar. */
export function losePowers(p: PowerState): void {
  Object.assign(p, newPowers(), { radar: p.radar });
}
export const walkFactor = (p: PowerState): number => (p.speed === 'juice' ? 1.5 : p.speed === 'sneakers' ? 1.35 : 1);
export const maxBullets = (p: PowerState): number => (p.weapon === 'rapid' ? 4 : 2);
export const shotCooldown = (p: PowerState): number => (p.weapon === 'rapid' ? 7 : 14);
/** The timed power-up shown in the status strip: the one about to run out first. */
export function activeTimed(p: PowerState): { id: keyof typeof DURATION; left: number } | null {
  const list: { id: keyof typeof DURATION; left: number; t: number }[] = [];
  if (p.cinna > 0) list.push({ id: 'cinnabomb', left: p.cinna / DURATION.cinnabomb, t: p.cinna });
  if (p.weapon) list.push({ id: p.weapon, left: p.weaponT / DURATION[p.weapon], t: p.weaponT });
  if (p.speed) list.push({ id: p.speed, left: p.speedT / DURATION[p.speed], t: p.speedT });
  list.sort((a, b) => a.t - b.t);
  return list[0] ?? null;
}
