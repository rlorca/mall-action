import { BTN, type Pad } from '../src/core/input';
import { Game } from '../src/game/game';
import { floorY, type StoreId } from '../src/game/layout';
import type { GameEvent, Sfx } from '../src/game/run';
import { Store } from '../src/game/store';

export const press = (b: number): Pad => ({ held: b, pressed: b });
export const hold = (b: number): Pad => ({ held: b, pressed: 0 });
/** Runs n frames holding buttons (pressed on the first) and returns every event. */
export function run(g: Game, n: number, held = 0): GameEvent[] {
  const out: GameEvent[] = [];
  for (let i = 0; i < n; i++) out.push(...g.step({ held, pressed: i === 0 ? held : 0 }));
  return out;
}
export const sounds = (events: GameEvent[], id: Sfx): number => events.filter((e) => e.t === 'sfx' && e.id === id).length;
/** A game past the arrival, with nobody around and no spies on the way unless asked for. */
export function playing(seed = 1, quiet = true): Game {
  const g = new Game(seed);
  g.newGame();
  for (let i = 0; i < 400 && g.mall.p.mode !== 'play'; i++) g.step(i % 2 ? press(BTN.A) : hold(0));
  run(g, 1);
  if (quiet) hush(g);
  return g;
}
export function hush(g: Game): void {
  const m = g.mall;
  m.spawnT = 1e9;
  m.spies = [];
  Object.assign(m.cars[2]!, { wait: 1e9, dir: 0, y: floorY(2), target: 2 });
  // Park the neutral cast where it cannot interfere.
  m.cop.floor = 0;
  m.cop.x0 = m.cop.x1 = m.cop.x = 740;
  m.walkers.length = 0;
  m.janitor.t = 1e9;
  g.run.paT = 1e9;
}
export function at(x: number, floor: number, seed = 1, quiet = true): Game {
  const g = playing(seed, quiet);
  put(g, x, floor);
  return g;
}
export function put(g: Game, x: number, floor: number): void {
  Object.assign(g.mall.p, { x, y: floorY(floor), footing: floorY(floor), mode: 'play', air: false, vx: 0, vy: 0, inv: 0, safeX: x, safeFloor: floor, ground: 'floor', shaft: -1 });
  g.mall.camX = Math.max(0, Math.min(512, x - 128));
}
/** Inside a store, lines and grace period over. */
export function inStore(id: StoreId, seed = 1, guards = false): { g: Game; s: Store } {
  const g = playing(seed);
  g.run.visited.add(id);
  const s = new Store(g.ctx, id);
  g.store = s;
  g.scene = 'store';
  s.grace = 0;
  s.a.inv = 0;
  if (!guards) s.guards = [];
  return { g, s };
}
export { BTN };
