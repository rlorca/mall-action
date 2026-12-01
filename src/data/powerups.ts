import { secs } from '../core/constants';

export type PowerupType =
  | 'rapid' | 'spread' | 'vest' | 'sneakers' | 'radar' | 'oneup'
  | 'cinnabomb' | 'juice' | 'pretzel';

export type PowerupSlot = 'weapon' | 'speed' | 'armor' | 'radar' | 'star' | 'instant';

export interface PowerupDef {
  name: string;
  slot: PowerupSlot;
  /** Frames for timed power-ups, null otherwise. */
  duration: number | null;
  food: boolean;
}

export const POWERUPS: Record<PowerupType, PowerupDef> = {
  rapid: { name: 'RAPID FIRE', slot: 'weapon', duration: secs(20), food: false },
  spread: { name: 'SPREAD SHOT', slot: 'weapon', duration: secs(20), food: false },
  vest: { name: 'ARMOR VEST', slot: 'armor', duration: null, food: false },
  sneakers: { name: 'SNEAKERS', slot: 'speed', duration: secs(20), food: false },
  radar: { name: 'RADAR', slot: 'radar', duration: null, food: false },
  oneup: { name: '1-UP', slot: 'instant', duration: null, food: false },
  cinnabomb: { name: 'CINNABOMB', slot: 'star', duration: secs(6), food: true },
  juice: { name: 'ORANGE JULI-OOZE', slot: 'speed', duration: secs(12), food: true },
  pretzel: { name: 'SOFT PRETZEL', slot: 'armor', duration: null, food: true },
};

export const FOOD_POWERUPS: readonly PowerupType[] = ['cinnabomb', 'juice', 'pretzel'];
export const GEAR_POWERUPS: readonly PowerupType[] = ['rapid', 'spread', 'vest', 'sneakers', 'radar', 'oneup'];

/** Relative odds of each non-food item turning up. */
export const GEAR_WEIGHTS: ReadonlyArray<[PowerupType, number]> = [
  ['rapid', 22], ['spread', 22], ['vest', 20], ['sneakers', 20], ['radar', 10], ['oneup', 6],
];
