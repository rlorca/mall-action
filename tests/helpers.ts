import { Btn, type PadFrame } from '../src/core/input';
import { newGameState, stepGame } from '../src/game/game';
import { startGame } from '../src/game/setup';
import type { GameState } from '../src/game/types';

export const NONE: PadFrame = { held: 0, pressed: 0 };
export const hold = (b: number): PadFrame => ({ held: b, pressed: 0 });
export const press = (b: number): PadFrame => ({ held: b, pressed: b });

export function run(g: GameState, frames: number, pad: PadFrame | ((i: number) => PadFrame) = NONE): void {
  for (let i = 0; i < frames; i++) stepGame(g, typeof pad === 'function' ? pad(i) : pad);
}

/** A game in play mode with the arrival finished, player standing on the roof. */
export function playing(seed = 1, bf = false): GameState {
  const g = newGameState(seed);
  startGame(g, bf);
  for (let i = 0; i < 400 && g.level!.arrival.phase !== 'done'; i++) stepGame(g, i > 150 ? press(Btn.A) : NONE);
  if (g.level!.arrival.phase !== 'done') throw new Error('arrival did not finish');
  return g;
}

/** Place the player standing on a floor. */
export function placePlayer(g: GameState, x: number, y: number): void {
  const p = g.level!.player;
  p.x = x;
  p.y = y;
  p.vx = 0;
  p.vy = 0;
  p.airborne = false;
  p.support = 'floor';
  p.car = -1;
  p.mode = 'normal';
  p.slide = 0;
}

export function eventsOf(g: GameState, frames: number, pad: PadFrame | ((i: number) => PadFrame) = NONE): string[] {
  const out: string[] = [];
  for (let i = 0; i < frames; i++) {
    stepGame(g, typeof pad === 'function' ? pad(i) : pad);
    for (const e of g.events) out.push(e.id);
  }
  return out;
}
