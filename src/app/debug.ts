// ?debug=1: hands the running game to scripts for automated playtests.
import { floorY } from '../core/constants';
import type { Button } from '../core/input';
import type { StoreId } from '../data/mall';
import type { PowerupType } from '../data/powerups';
import { startGame } from '../rules/game';
import { finishArrival } from '../rules/mall/arrival';
import { spawnSpy } from '../rules/mall/spies';
import { killAgent } from '../rules/damage';
import { givePowerup } from '../rules/powerups';
import { enterStore, leaveStore, roomOf } from '../rules/store/store';
import { TARGET_STORES } from '../data/mall';
import type { Game } from '../rules/types';
import type { App } from './app';

export interface DebugApi {
  /** The whole game context: every rule's state. */
  readonly game: Game;
  readonly app: App;
  /** Step the game N frames with the given buttons held. */
  step(frames?: number, held?: Button[]): void;
  /** Stop or restart the real-time clock. */
  realtime(on: boolean): void;
  start(blackFriday?: boolean): void;
  skipArrival(): void;
  teleport(floor: number, x: number): void;
  car(id: 'A' | 'B' | 'C', floor: number): void;
  spawnSpy(x: number, floor: number): number;
  enterStore(id: StoreId): void;
  leaveStore(): void;
  give(type: PowerupType): void;
  collectPackages(count?: number): void;
  kill(): void;
  /** The tile layout of the store being visited. */
  room(): readonly string[] | null;
}

export function exposeDebug(app: App): void {
  const g = app.game;
  const api: DebugApi = {
    game: g,
    app,
    step: (frames = 1, held = []) => app.stepManual(frames, held),
    realtime: (on) => {
      app.realtime = on;
    },
    start: (blackFriday = false) => startGame(g, blackFriday),
    skipArrival: () => finishArrival(g),
    teleport(floor, x) {
      Object.assign(g.mall.agent, {
        mode: 'normal', timer: 0, x, y: floorY(floor), vx: 0, vy: 0, grounded: true, ducking: false, inCar: null,
        onRoof: null, carRel: 0, fallFrom: null, escalator: null, slide: null, invuln: 0,
      });
      g.mall.safe = { floor, x };
    },
    car(id, floor) {
      const car = g.mall.cars.find((c) => c.id === id)!;
      Object.assign(car, { y: floorY(floor), moving: false, dir: 0, call: null, target: null, wait: 600 });
    },
    spawnSpy: (x, floor) => spawnSpy(g, x, floor, 'door').id,
    enterStore: (id) => enterStore(g, id),
    leaveStore: () => leaveStore(g),
    give: (type) => givePowerup(g, type),
    collectPackages(count = 6) {
      for (const id of TARGET_STORES.slice(0, count)) {
        g.stores[id].cleared = true;
        for (const f of g.stores[id].fixtures) if (f.content.kind === 'package') f.opened = true;
      }
    },
    kill: () => killAgent(g, 'bullet'),
    room: () => (g.store ? roomOf(g.store.id).tiles : null),
  };
  (window as unknown as { __mall: DebugApi }).__mall = api;
}
