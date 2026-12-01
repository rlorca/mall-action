import { emptyPad, makePad, type Button, type Pad } from '../src/core/input';
import { createGame, startGame, stepGame } from '../src/rules/game';
import { finishArrival } from '../src/rules/mall/arrival';
import { enterStore } from '../src/rules/store/store';
import type { StoreId } from '../src/data/mall';
import { floorY } from '../src/core/constants';
import type { Game, GameEvent } from '../src/rules/types';

export class Sim {
  game: Game;
  pad: Pad = emptyPad();
  events: GameEvent[] = [];

  constructor(seed = 1) {
    this.game = createGame(seed);
  }

  /** Step `frames` frames holding the given buttons. */
  step(frames = 1, held: readonly Button[] = []): this {
    for (let i = 0; i < frames; i++) {
      this.pad = makePad(held, this.pad);
      stepGame(this.game, this.pad);
      this.events.push(...this.game.events);
      this.game.events = [];
    }
    return this;
  }

  /** Press and release. */
  tap(button: Button, then = 1): this {
    this.step(1, [button]);
    return this.step(then, []);
  }

  until(condition: (g: Game) => boolean, held: readonly Button[] = [], limit = 3000): this {
    for (let i = 0; i < limit; i++) {
      if (condition(this.game)) return this;
      this.step(1, held);
    }
    throw new Error('condition never met');
  }

  count(name: string): number {
    return this.events.filter((e) => e.type === 'sfx' && e.name === name).length;
  }
}

/** A game on the roof with control, no spies on the way and NPCs out of the way. */
export function playing(seed = 1, blackFriday = false): Sim {
  const sim = new Sim(seed);
  startGame(sim.game, blackFriday);
  finishArrival(sim.game);
  sim.game.fade = null;
  sim.game.banner = null;
  quiet(sim.game);
  return sim;
}

/** Remove random interference so a test can look at one thing. */
export function quiet(g: Game): void {
  g.mall.spawnIn = 1e9;
  g.mall.spies = [];
  g.mall.cop.floor = -1;
  g.paIn = 1e9;
  g.mall.janitor.timer = 1e9;
  for (const car of g.mall.cars) car.wait = 1e9;
}

/** Stand the agent on a floor. */
export function place(sim: Sim, floor: number, x: number): void {
  const a = sim.game.mall.agent;
  Object.assign(a, {
    mode: 'normal', timer: 0, x, y: floorY(floor), vx: 0, vy: 0, grounded: true, ducking: false, inCar: null,
    onRoof: null, carRel: 0, fallFrom: null, escalator: null, slide: null, invuln: 0, kick: false,
  });
  sim.game.mall.safe = { floor, x };
}

export function setCar(sim: Sim, id: 'A' | 'B' | 'C', floor: number): void {
  const car = sim.game.mall.cars.find((c) => c.id === id)!;
  Object.assign(car, { y: floorY(floor), moving: false, dir: 0, call: null, target: null, wait: 100000 });
}

export const carFor = (sim: Sim, id: 'A' | 'B' | 'C') => sim.game.mall.cars.find((c) => c.id === id)!;

/** Walk into a store without any visitors' chatter. */
export function inStore(sim: Sim, id: StoreId, skipExtras = true): void {
  if (skipExtras) {
    sim.game.visited[id] = true;
    sim.game.eggDone = true;
  }
  enterStore(sim.game, id);
  sim.game.fade = null;
}
