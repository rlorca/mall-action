import { createGame, startRun, stepGame } from '../src/game/game';
import { noButtons, type Button, type Pad } from '../src/core/input';
import type { GameEvent, SfxName } from '../src/game/events';
import { FLOOR_Y, doorX, storeDef } from '../src/game/mall/layout';
import { makeSpy } from '../src/game/mall/spies';
import { updateCamera } from '../src/game/mall/mall';
import type { Game, Spy, StoreId } from '../src/game/types';

export function makePad(held: Button[] = [], pressed: Button[] = []): Pad {
  const h = noButtons();
  const p = noButtons();
  for (const b of held) h[b] = true;
  for (const b of pressed) {
    p[b] = true;
    h[b] = true;
  }
  return { held: h, pressed: p };
}

/** Step with buttons held; they count as freshly pressed on the first frame. */
export function run(game: Game, frames: number, held: Button[] = []): GameEvent[] {
  const events: GameEvent[] = [];
  for (let i = 0; i < frames; i++) events.push(...stepGame(game, makePad(held, i === 0 ? held : [])));
  return events;
}

/** Keep holding without producing a new press. */
export function keep(game: Game, frames: number, held: Button[]): GameEvent[] {
  const events: GameEvent[] = [];
  for (let i = 0; i < frames; i++) events.push(...stepGame(game, makePad(held)));
  return events;
}

export function tap(game: Game, button: Button): GameEvent[] {
  return [...run(game, 1, [button]), ...run(game, 1)];
}

export function count(events: GameEvent[], name: SfxName): number {
  return events.filter((e) => e.type === 'sfx' && e.name === name).length;
}

/** A game standing on the roof with the arrival done and no random visitors. */
export function newGame(seed = 1, blackFriday = false): Game {
  const game = createGame(seed, { skipSplash: true });
  startRun(game, blackFriday);
  skipArrival(game);
  calm(game);
  return game;
}

export function skipArrival(game: Game): void {
  const L = game.level!;
  L.arrival = null;
  place(game, 104, 0);
}

/** No spawns, announcements, mopping or cop attention, so tests stay focused. */
export function calm(game: Game): void {
  const L = game.level!;
  L.spawnT = 1e9;
  L.paT = 1e9;
  L.janitor.next = 1e9;
  // Park the cop out of everyone's way.
  Object.assign(L.cop, { floor: 0, x: 740, a: 736, b: 744, cool: 1e9, chase: 0 });
}

export function place(game: Game, x: number, floor: number): void {
  const L = game.level!;
  const p = L.player;
  Object.assign(p, {
    x, floor, y: FLOOR_Y[floor]!, state: 'ground', car: null, roof: null, vx: 0, vy: 0, kick: false,
    duck: false, slide: 0, frozen: 0, stillT: 0, fallFrom: FLOOR_Y[floor]!, safe: { floor, x },
  });
  updateCamera(L, true);
}

export function addSpy(game: Game, x: number, floor: number, over: Partial<Spy> = {}): Spy {
  const L = game.level!;
  const spy = Object.assign(makeSpy(L, x, floor), { state: 'walk' as const, cool: 1e9 }, over);
  L.spies.push(spy);
  return spy;
}

export function finishFade(game: Game): void {
  let guard = 0;
  while (game.fade && guard++ < 200) run(game, 1);
}

/** Walk in through a store's front door. */
export function enterStore(game: Game, id: StoreId): void {
  const def = storeDef(id);
  place(game, doorX(def), def.floor);
  tap(game, 'up');
  finishFade(game);
  if (game.scene !== 'store') throw new Error('did not get into ' + id);
}

/** Put the agent just below a fixture (or wherever it can be touched). */
export function standBy(game: Game, tx: number, ty: number, gap = 1): void {
  const S = game.store!;
  S.x = tx * 16 + 8;
  S.y = (ty + 1) * 16 + 6 + gap;
  S.dir = 'up';
}

export function disarmGuards(game: Game): void {
  game.store!.guards = [];
}
