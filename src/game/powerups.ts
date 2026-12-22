export type PowerKind =
  | 'rapid' | 'spread' | 'armor' | 'sneakers' | 'radar' | 'oneup'
  | 'cinnabomb' | 'juice' | 'pretzel';

export const FOOD: readonly PowerKind[] = ['cinnabomb', 'juice', 'pretzel'];
export const GEAR: readonly PowerKind[] = ['rapid', 'spread', 'armor', 'sneakers', 'radar', 'oneup'];

/** Frames. */
export const DURATION = {
  rapid: 20 * 60,
  spread: 20 * 60,
  sneakers: 20 * 60,
  cinnabomb: 6 * 60,
  juice: 12 * 60,
} as const;

export interface Powers {
  weapon: { kind: 'rapid' | 'spread'; t: number } | null;
  armor: boolean;
  speed: { kind: 'sneakers' | 'juice'; t: number } | null;
  radar: boolean;
  /** Frames of Cinnabomb invincibility left. */
  star: number;
}

export function noPowers(): Powers {
  return { weapon: null, armor: false, speed: null, radar: false, star: 0 };
}

/** Apply a pickup. Returns true when it grants an extra life. */
export function applyPower(p: Powers, kind: PowerKind): boolean {
  switch (kind) {
    case 'rapid':
    case 'spread':
      p.weapon = { kind, t: DURATION[kind] };
      break;
    case 'armor':
    case 'pretzel':
      p.armor = true;
      break;
    case 'sneakers':
    case 'juice':
      p.speed = { kind, t: DURATION[kind] };
      break;
    case 'radar':
      p.radar = true;
      break;
    case 'cinnabomb':
      p.star = DURATION.cinnabomb;
      break;
    case 'oneup':
      return true;
  }
  return false;
}

export function tickPowers(p: Powers): void {
  if (p.weapon && --p.weapon.t <= 0) p.weapon = null;
  if (p.speed && --p.speed.t <= 0) p.speed = null;
  if (p.star > 0) p.star--;
}

/** Everything is lost on death except Radar. */
export function afterDeath(p: Powers): Powers {
  return { ...noPowers(), radar: p.radar };
}

export function walkSpeed(p: Powers): number {
  if (p.speed?.kind === 'juice') return 1.5;
  if (p.speed?.kind === 'sneakers') return 1.35;
  return 1;
}

export function jumpSpeed(p: Powers): number {
  return p.speed?.kind === 'sneakers' ? 2.95 : 2.6;
}

export function searchFrames(p: Powers): number {
  return p.speed?.kind === 'sneakers' ? 28 : 45;
}

export function fireCooldown(p: Powers): number {
  if (p.weapon?.kind === 'rapid') return 7;
  if (p.weapon?.kind === 'spread') return 18;
  return 14;
}

/** Player bullets allowed on screen at once. */
export function maxBullets(p: Powers): number {
  if (p.weapon?.kind === 'rapid') return 4;
  if (p.weapon?.kind === 'spread') return 6;
  return 2;
}
