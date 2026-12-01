import { RAPID_COOLDOWN, SHOT_COOLDOWN, PLAYER_MAX_BULLETS, RAPID_MAX_BULLETS, SPREAD_MAX_BULLETS,
  JUICE_SPEED_MUL, SNEAKER_SPEED_MUL, WALK_SPEED, JUMP_HEIGHT, SNEAKER_JUMP_HEIGHT, SEARCH_FRAMES,
  SNEAKER_SEARCH_FRAMES, POINTS } from '../core/constants';
import { chance, pick, random, type Rng } from '../core/rng';
import { FOOD_POWERUPS, GEAR_WEIGHTS, POWERUPS, type PowerupType } from '../data/powerups';
import { banner, emit } from './messages';
import { addScore, addLife } from './score';
import type { Game, PowerupState } from './types';

export const noPowers = (): PowerupState => ({
  weapon: null, speed: null, armor: null, radar: false, star: 0,
});

export function givePowerup(g: Game, type: PowerupType, announce = true): void {
  const def = POWERUPS[type];
  const p = g.player.powers;
  switch (type) {
    case 'rapid':
    case 'spread':
      p.weapon = { type, frames: def.duration! };
      break;
    case 'sneakers':
    case 'juice':
      p.speed = { type, frames: def.duration! };
      break;
    case 'vest':
    case 'pretzel':
      p.armor = type;
      break;
    case 'radar':
      p.radar = true;
      break;
    case 'cinnabomb':
      p.star = def.duration!;
      break;
    case 'oneup':
      addLife(g);
      break;
  }
  addScore(g, POINTS.powerup);
  emit(g, 'powerup');
  if (announce) banner(g, def.name, 'good');
}

export function stepPowerups(g: Game): void {
  const p = g.player.powers;
  if (p.weapon && --p.weapon.frames <= 0) p.weapon = null;
  if (p.speed && --p.speed.frames <= 0) p.speed = null;
  if (p.star > 0) p.star--;
}

/** Death costs everything except Radar. */
export function powersAfterDeath(p: PowerupState): PowerupState {
  return { ...noPowers(), radar: p.radar };
}

export const walkSpeed = (p: PowerupState): number =>
  WALK_SPEED * (p.speed?.type === 'juice' ? JUICE_SPEED_MUL : p.speed?.type === 'sneakers' ? SNEAKER_SPEED_MUL : 1);

export const jumpHeight = (p: PowerupState): number =>
  p.speed?.type === 'sneakers' ? SNEAKER_JUMP_HEIGHT : JUMP_HEIGHT;

export const searchFrames = (p: PowerupState): number =>
  p.speed?.type === 'sneakers' ? SNEAKER_SEARCH_FRAMES : SEARCH_FRAMES;

export const shotCooldown = (p: PowerupState): number =>
  p.weapon?.type === 'rapid' ? RAPID_COOLDOWN : SHOT_COOLDOWN;

export const maxBullets = (p: PowerupState): number =>
  p.weapon?.type === 'rapid' ? RAPID_MAX_BULLETS
    : p.weapon?.type === 'spread' ? SPREAD_MAX_BULLETS : PLAYER_MAX_BULLETS;

export function randomGear(rng: Rng): PowerupType {
  const total = GEAR_WEIGHTS.reduce((s, [, w]) => s + w, 0);
  let roll = random(rng) * total;
  for (const [type, weight] of GEAR_WEIGHTS) {
    roll -= weight;
    if (roll < 0) return type;
  }
  return 'vest';
}

export const randomFood = (rng: Rng): PowerupType => pick(rng, FOOD_POWERUPS);

/** What a spy leaves behind: half the time it is a snack. */
export const spyDrop = (rng: Rng): PowerupType => (chance(rng, 0.5) ? randomFood(rng) : randomGear(rng));
