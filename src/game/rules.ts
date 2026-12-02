/** Small shared rules: difficulty scaling, scoring, power-ups, fx helpers. */
import type { GameState, PowerKind, PowerState, SfxId, JingleId, Scene, Banner } from './types';

// ---------------- difficulty ----------------
export interface Difficulty {
  spySpeed: number;
  spawnInterval: number;
  shootInterval: number;
  alarmAt: number;
  spyCap: number;
}
export const BASE = {
  spySpeed: 0.6,
  spawnInterval: 240,
  shootInterval: 150,
  alarmAt: 150 * 60,
  firstSpawn: 5 * 60,
  firstShot: 120,
  aimFrames: 30,
  minShootInterval: 60,
} as const;

export function difficulty(loop: number, alarm: boolean, blackFriday: boolean): Difficulty {
  const n = Math.max(0, loop - 1);
  const speedMul = Math.min(Math.pow(1.1, n), 1.6);
  const spawnMul = Math.min(Math.pow(1.15, n), 2.0);
  const shootMul = Math.min(Math.pow(1.15, n), 2.5);
  return {
    spySpeed: BASE.spySpeed * speedMul * (alarm ? 1.25 : 1),
    spawnInterval: Math.round(BASE.spawnInterval / spawnMul / (alarm ? 1.5 : 1) / (blackFriday ? 2 : 1)),
    shootInterval: Math.max(BASE.minShootInterval, Math.round(BASE.shootInterval / shootMul)),
    alarmAt: Math.max(60 * 60, BASE.alarmAt - 20 * 60 * n),
    spyCap: blackFriday ? 8 : 4,
  };
}

// ---------------- events / fx ----------------
export function sfx(g: GameState, id: SfxId): void {
  g.events.push({ t: 'sfx', id });
}
export function jingle(g: GameState, id: JingleId): void {
  g.events.push({ t: 'jingle', id });
}
export function banner(g: GameState, lines: readonly string[], kind: Banner['kind'] = 'info', t = 120, icon?: string): void {
  g.fx.banner = { lines, t, kind, icon };
}
export function popup(g: GameState, scene: Scene, x: number, y: number, text: string, color?: number): void {
  g.fx.popups.push({ text, scene, x, y, t: 60, color });
}
export function bubble(g: GameState, scene: Scene, x: number, y: number, text: string, t = 120, follow?: number): void {
  // one bubble per speaker
  if (follow !== undefined) g.fx.bubbles = g.fx.bubbles.filter((b) => b.follow !== follow || b.scene !== scene);
  g.fx.bubbles.push({ text, scene, x, y, t, follow });
}
export function shake(g: GameState, n: number): void {
  g.fx.shake = Math.max(g.fx.shake, n);
}

// ---------------- scoring ----------------
export const POINTS = {
  spyShot: 100,
  spySpecial: 300,
  bot: 200,
  package: 500,
  power: 50,
  clear: 1000,
  timeBonusPerSec: 10,
  timeBonusLimit: 300,
  coin: 50,
  walker: -200,
  cop: -500,
  joke: 1,
} as const;
export const EXTRA_LIFE_AT = 20000;

export function addScore(g: GameState, n: number): void {
  g.score = Math.max(0, g.score + n);
  if (!g.extraLifeGiven && g.score >= EXTRA_LIFE_AT) {
    g.extraLifeGiven = true;
    g.lives++;
    sfx(g, 'oneup');
    banner(g, ['EXTRA LIFE! 1UP'], 'item', 90);
  }
  if (g.score > g.hiScore) g.hiScore = g.score;
}

export function timeBonus(levelFrames: number): number {
  const secs = Math.floor(levelFrames / 60);
  return Math.max(0, POINTS.timeBonusLimit - secs) * POINTS.timeBonusPerSec;
}

// ---------------- power-ups ----------------
export const POWER_FRAMES = {
  rapid: 20 * 60,
  spread: 20 * 60,
  sneakers: 20 * 60,
  juli: 12 * 60,
  cinnabomb: 6 * 60,
} as const;

export const POWER_NAMES: Record<PowerKind, string> = {
  rapid: 'RAPID FIRE',
  spread: 'SPREAD SHOT',
  armor: 'ARMOR VEST',
  sneakers: 'SNEAKERS',
  radar: 'RADAR',
  oneup: '1-UP',
  cinnabomb: 'CINNABOMB',
  juli: 'ORANGE JULI-OOZE',
  pretzel: 'SOFT PRETZEL',
};

export function emptyPower(): PowerState {
  return { weapon: null, speed: null, armor: false, radar: false, invincible: 0, invincibleMax: 0 };
}

export function applyPower(g: GameState, kind: PowerKind): void {
  const p = g.power;
  switch (kind) {
    case 'rapid':
    case 'spread':
      p.weapon = { kind, t: POWER_FRAMES[kind], max: POWER_FRAMES[kind] };
      break;
    case 'sneakers':
    case 'juli':
      p.speed = { kind, t: POWER_FRAMES[kind], max: POWER_FRAMES[kind] };
      break;
    case 'armor':
    case 'pretzel':
      p.armor = true;
      break;
    case 'radar':
      p.radar = true;
      break;
    case 'oneup':
      g.lives++;
      break;
    case 'cinnabomb':
      p.invincible = POWER_FRAMES.cinnabomb;
      p.invincibleMax = POWER_FRAMES.cinnabomb;
      break;
  }
  addScore(g, POINTS.power);
  sfx(g, kind === 'oneup' ? 'oneup' : 'powerup');
}

/** Tick timed power-ups one frame (runs in mall AND stores; not while paused/map/continue). */
export function tickPower(p: PowerState): void {
  if (p.weapon && --p.weapon.t <= 0) p.weapon = null;
  if (p.speed && --p.speed.t <= 0) p.speed = null;
  if (p.invincible > 0) p.invincible--;
}

/** On death everything is lost except Radar. */
export function losePowerOnDeath(p: PowerState): void {
  const radar = p.radar;
  Object.assign(p, emptyPower());
  p.radar = radar;
}

export function walkSpeed(p: PowerState): number {
  return p.speed ? 1.5 : 1;
}
export function jumpVelocity(p: PowerState): number {
  // apex = v^2 / (2g): 3.16 -> ~20 px, 3.74 -> ~28 px with GRAVITY 0.25
  return p.speed?.kind === 'sneakers' ? 3.74 : 3.16;
}
export function maxBullets(p: PowerState): number {
  return p.weapon?.kind === 'rapid' ? 4 : 2;
}
export function shotCooldown(p: PowerState): number {
  return p.weapon?.kind === 'rapid' ? 5 : 10;
}
export function searchFrames(p: PowerState): number {
  return p.speed?.kind === 'sneakers' ? 30 : 45;
}
