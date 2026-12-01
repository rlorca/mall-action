// A simple automated player that works only through the virtual pad. Used to
// prove that whole levels can be played without softlocks.
import { CAR_HALF, floorY } from '../src/core/constants';
import type { Button } from '../src/core/input';
import { ESCALATORS, GETAWAY_CAR, SHAFTS, storefront, type ShaftDef, type StoreId } from '../src/data/mall';
import { openingState, serves } from '../src/rules/mall/world';
import { findPath, isSolid } from '../src/rules/store/room';
import { roomOf } from '../src/rules/store/store';
import { Sim } from './helpers';

export class Bot {
  readonly sim: Sim;
  /** Extra reflexes, called each frame to override the plan (combat). */
  reflex: ((sim: Sim) => Button[] | null) | null = null;

  constructor(sim: Sim) {
    this.sim = sim;
  }

  private get mall() {
    return this.sim.game.mall;
  }

  private get floor(): number {
    return Math.round(this.mall.agent.y / 3);
  }

  private step(held: Button[] = []): void {
    const override = this.reflex?.(this.sim);
    this.sim.step(1, override ?? held);
  }

  private tap(button: Button): void {
    this.step([button]);
    this.step();
  }

  private wait(condition: () => boolean, held: () => Button[], limit: number, what: string): void {
    for (let i = 0; i < limit; i++) {
      if (condition()) return;
      this.step(held());
    }
    const a = this.mall.agent;
    throw new Error(`stuck: ${what} (floor ${this.floor}, x ${a.x.toFixed(2)}, y ${a.y.toFixed(2)}, car ${a.inCar}, mode ${a.mode})`);
  }

  private car(s: ShaftDef) {
    return this.mall.cars.find((c) => c.id === s.id)!;
  }

  /** Summon a car to this floor from beside its opening and wait for it. */
  private fetch(s: ShaftDef, side: -1 | 1): void {
    const floor = this.floor;
    const spot = s.x + side * (CAR_HALF + 0.45);
    this.approach(spot);
    const car = this.car(s);
    let n = 0;
    this.wait(
      () => !car.moving && car.y === floorY(floor),
      () => (n++ % 40 === 0 ? ['up'] : []),
      3000, `waiting for car ${s.id}`,
    );
  }

  /** Walk straight along the corridor (no shaft crossing needed). */
  private approach(x: number): void {
    const a = this.mall.agent;
    this.wait(() => Math.abs(a.x - x) < 0.07 && a.grounded, () => (Math.abs(a.x - x) < 0.07 ? [] : [a.x < x ? 'right' : 'left']), 2500, `walking to ${x}`);
  }

  /** Walk along the current floor, crossing shaft openings safely. */
  walk(x: number): void {
    const floor = this.floor;
    const from = this.mall.agent.x;
    const dir = x > from ? 1 : -1;
    const crossing = SHAFTS.filter((s) => serves(s, floor) && (s.x - from) * dir > CAR_HALF && (x - s.x) * dir > CAR_HALF)
      .sort((p, q) => (p.x - q.x) * dir);
    for (const s of crossing) {
      // Walk up to the edge before trusting the car to be there.
      this.approach(s.x - dir * (CAR_HALF + 0.45));
      this.fetch(s, -dir as -1 | 1);
      this.approach(s.x + dir * (CAR_HALF + 0.35));
    }
    this.approach(x);
  }

  private ride(s: ShaftDef, to: number): void {
    const a = this.mall.agent;
    const car = this.car(s);
    const floor = this.floor;
    if (a.inCar !== s.id) {
      const side = a.x < s.x ? -1 : 1;
      if (Math.abs(a.x - s.x) > CAR_HALF + 0.9) this.walk(s.x + side * (CAR_HALF + 0.45));
      if (openingState(car, floor) !== 'level') this.fetch(s, side);
      this.wait(() => a.inCar === s.id && Math.abs(a.x - s.x) < 0.2, () => [a.x < s.x ? 'right' : 'left'], 600, `boarding ${s.id}`);
    }
    const dir: Button = to > floor ? 'up' : 'down';
    if (s.mode === 'manual') {
      this.wait(() => !car.moving && car.y === floorY(to), () => (Math.abs(car.y - floorY(to)) > 1.2 ? [dir] : []), 2000, `driving ${s.id}`);
    } else {
      let n = 0;
      this.wait(() => !car.moving && car.y === floorY(to), () => (!car.moving && n++ % 30 === 0 ? [dir] : []), 3000, `riding ${s.id}`);
    }
  }

  /** Get to a floor by the first workable chain of lifts and escalators. */
  goToFloor(target: number): void {
    for (let hops = 0; this.floor !== target && hops < 5; hops++) {
      const floor = this.floor;
      const direct = SHAFTS.find((s) => serves(s, floor) && serves(s, target) && s.mode === 'manual')
        ?? SHAFTS.find((s) => serves(s, floor) && serves(s, target));
      if (direct) {
        this.ride(direct, target);
        // Step out towards the middle of the mall.
        const a = this.mall.agent;
        const side = direct.x > 24 ? -1 : 1;
        this.wait(() => !a.inCar && Math.abs(a.x - direct.x) > CAR_HALF + 0.35, () => [side < 0 ? 'left' : 'right'], 400, 'stepping out');
        continue;
      }
      const escalator = ESCALATORS.find((e) => (e.bottom === floor && target > floor) || (e.top === floor && target < floor));
      const viaShaft = SHAFTS.filter((s) => serves(s, floor))
        .map((s) => ({ s, to: Math.max(s.bottom, Math.min(s.top, target)) }))
        .filter((o) => o.to !== floor).sort((p, q) => Math.abs(target - p.to) - Math.abs(target - q.to))[0];
      if (viaShaft) {
        this.ride(viaShaft.s, viaShaft.to);
        const a = this.mall.agent;
        const side = viaShaft.s.x > 24 ? -1 : 1;
        this.wait(() => !a.inCar && Math.abs(a.x - viaShaft.s.x) > CAR_HALF + 0.35, () => [side < 0 ? 'left' : 'right'], 400, 'stepping out');
      } else if (escalator) {
        const up = escalator.bottom === floor;
        this.walk(up ? escalator.xb : escalator.xt);
        this.tap(up ? 'up' : 'down');
        this.wait(() => this.mall.agent.mode === 'normal', () => [], 600, 'escalator');
      } else {
        throw new Error(`no way from floor ${floor} to ${target}`);
      }
    }
    if (this.floor !== target) throw new Error(`could not reach floor ${target}`);
  }

  enter(id: StoreId): void {
    const def = storefront(id);
    this.goToFloor(def.floor);
    this.walk(def.x);
    this.tap('up');
    if (this.sim.game.store?.id !== id) {
      const a = this.mall.agent;
      throw new Error(`did not enter ${id}: seed ${this.sim.game.seed} floor ${this.floor} x ${a.x.toFixed(2)} y ${a.y} mode ${a.mode} grounded ${a.grounded} car ${a.inCar} cop ${this.mall.cop.floor}/${this.mall.cop.x.toFixed(1)}/${this.mall.cop.chase} walkers ${this.mall.walkers.map((w) => w.floor + ':' + w.x.toFixed(1))} banner ${this.sim.game.banner?.lines}`);
    }
    this.wait(() => this.sim.game.fade === null, () => [], 60, 'fade');
  }

  private storeWalk(x: number, z: number): void {
    const a = () => this.sim.game.store!.agent;
    this.wait(
      () => Math.abs(a().x - x) < 0.07 && Math.abs(a().z - z) < 0.07,
      () => {
        const dx = x - a().x;
        const dz = z - a().z;
        if (Math.abs(dz) >= 0.07) return [dz > 0 ? 'down' : 'up'];
        return [dx > 0 ? 'right' : 'left'];
      },
      600, `store walk to ${x},${z}`,
    );
  }

  /** Walk to the middle of a cell, re-planning if combat pushed us off course. */
  private seek(goal: [number, number], limit = 1500): void {
    const store = this.sim.game.store!;
    const room = roomOf(store.id);
    for (let i = 0; i < limit; i++) {
      if (this.sim.game.store !== store || store.agent.mode === 'dying') throw new Error('died on the way');
      const a = store.agent;
      const here: [number, number] = [Math.floor(a.x), Math.min(room.d - 1, Math.floor(a.z))];
      const path = findPath(room, here, goal, () => false)!;
      let next = path[0] ?? goal;
      const centred = (v: number, c: number): boolean => Math.abs(v - c - 0.5) < 0.07;
      // Square up in the current cell before turning into the next one.
      if ((next[0] !== here[0] && !centred(a.z, here[1])) || (next[1] !== here[1] && !centred(a.x, here[0]))) next = here;
      const dx = next[0] + 0.5 - a.x;
      const dz = next[1] + 0.5 - a.z;
      if (here[0] === goal[0] && here[1] === goal[1] && Math.abs(dx) < 0.07 && Math.abs(dz) < 0.07) return;
      this.step(Math.abs(dz) >= 0.07 ? [dz > 0 ? 'down' : 'up'] : Math.abs(dx) >= 0.07 ? [dx > 0 ? 'right' : 'left'] : []);
    }
    throw new Error(`could not reach cell ${goal} in ${store.id}`);
  }

  /**
   * Search for the package with the real controls, then walk out. Guards are
   * removed unless `fight` is set, in which case the reflexes must cope.
   */
  collect(fight = false): void {
    const g = this.sim.game;
    const store = g.store!;
    if (!fight) store.guards = [];
    const room = roomOf(store.id);
    const index = g.stores[store.id].fixtures.findIndex((f) => f.content.kind === 'package');
    const [c, r] = g.stores[store.id].fixtures[index].cell;
    const here: [number, number] = [Math.floor(store.agent.x), Math.floor(store.agent.z)];
    const options = ([[0, 1, 'up'], [0, -1, 'down'], [-1, 0, 'right'], [1, 0, 'left']] as const)
      .map(([dc, dr, face]) => ({ cell: [c + dc, r + dr] as [number, number], face }))
      .filter((o) => !isSolid(room, ...o.cell))
      .map((o) => ({ ...o, path: findPath(room, here, o.cell, () => false) }))
      .filter((o) => o.path !== null)
      .sort((p, q) => p.path!.length - q.path!.length);
    if (!options.length) throw new Error(`package unreachable in ${store.id}`);
    const best = options[0];
    for (let tries = 0; tries < 20 && !g.stores[store.id].cleared; tries++) {
      this.seek(best.cell);
      this.tap(best.face);
      this.tap('b');
      this.wait(() => !store.agent.search && store.agent.mode !== 'holding' && store.agent.stun === 0, () => [], 400, 'search');
      if (store.agent.mode === 'dying') throw new Error('died searching');
    }
    if (!g.stores[store.id].cleared) throw new Error(`no package found in ${store.id}`);
    if (!fight) this.leave();
  }

  leave(): void {
    const store = this.sim.game.store!;
    const room = roomOf(store.id);
    const here: [number, number] = [Math.floor(store.agent.x), Math.floor(store.agent.z)];
    const path = findPath(room, here, [7, room.d - 1], () => false)!;
    this.storeWalk(here[0] + 0.5, here[1] + 0.5);
    for (const [x, z] of path) this.storeWalk(x + 0.5, z + 0.5);
    this.storeWalk(8, room.d - 0.5);
    this.wait(() => this.sim.game.scene === 'mall', () => ['down'], 200, 'leaving');
    this.wait(() => this.sim.game.fade === null, () => [], 60, 'fade');
  }

  driveAway(): void {
    this.goToFloor(0);
    this.walk(GETAWAY_CAR.x);
    this.tap('up');
  }
}
