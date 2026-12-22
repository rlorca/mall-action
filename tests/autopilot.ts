/**
 * A scripted player that only presses buttons. Used to prove a level can be
 * finished from start to end, and to check that loop 1 is fair to play.
 */
import { stepGame } from '../src/game/game';
import { makePad } from './helpers';
import type { Button } from '../src/core/input';
import { doorX, FLOOR_Y, SHAFTS, SHAFT_IDS, SHAFT_W, storeDef, WAGON } from '../src/game/mall/layout';
import { classify, shaftAt } from '../src/game/mall/elevator';
import { isSolidTile, ROOMS, tileAt } from '../src/game/store/rooms';
import { clearPath } from '../src/game/store/guards';
import type { Game, ShaftId, StoreId } from '../src/game/types';

export class Autopilot {
  private held: Button[] = [];
  frames = 0;
  deaths = 0;
  private lives = 3;

  constructor(
    readonly game: Game,
    /** Refresh invincibility every frame, to test navigation rather than combat. */
    private readonly invincible = false,
  ) {
    this.lives = game.run!.lives;
  }

  /** One frame with these buttons held. */
  step(buttons: Button[] = []): void {
    const pressed = buttons.filter((b) => !this.held.includes(b));
    this.held = buttons;
    if (this.invincible && this.game.run) this.game.run.powers.star = 200;
    stepGame(this.game, makePad(buttons, pressed));
    this.frames++;
    if (this.game.run && this.game.run.lives < this.lives) this.deaths++;
    if (this.game.run) this.lives = this.game.run.lives;
    if (this.frames > 120000) throw new Error('autopilot is stuck: ' + this.where());
  }

  where(): string {
    const g = this.game;
    const p = g.level?.player;
    const cars = g.level && SHAFT_IDS.map((id) => id + ':' + g.level!.cars[id].y).join(' ');
    return g.scene + ' x=' + p?.x + ' y=' + p?.y + ' floor=' + p?.floor + ' ' + p?.state + ' car=' + p?.car + ' | ' + cars
      + (g.store ? ' store ' + g.store.id + ' ' + g.store.x + ',' + g.store.y : '');
  }

  private settle(): void {
    while (this.game.fade) this.step();
    // Wait out deaths, respawns, escalators and jumps.
    let guard = 0;
    while (this.game.scene === 'mall' && this.game.level!.player.state !== 'ground' && guard++ < 400) this.step();
  }

  private get player() {
    return this.game.level!.player;
  }

  /** Walk along the current floor, waiting for a lift wherever there is a hole. */
  walkTo(x: number): void {
    let patience = 0;
    while (Math.abs(this.player.x - x) > 1.5) {
      this.settle();
      if (this.game.scene !== 'mall') return;
      const p = this.player;
      const dir = x > p.x ? 1 : -1;
      const ahead = shaftAt(p.floor, p.x + dir * 6);
      const inCar = p.car !== null;
      if (ahead && !inCar) {
        const kind = classify(this.game.level!.cars[ahead], p.floor);
        if (kind === 'pit' || kind === 'blocked') {
          this.step(); // stand still: the car is called automatically
          if (++patience > 3000) throw new Error('no lift came: ' + this.where());
          continue;
        }
      }
      if (inCar && this.game.level!.cars[p.car!].moving) {
        this.step();
        continue;
      }
      this.step([dir > 0 ? 'right' : 'left']);
    }
    this.step();
  }

  private rideTo(shaft: ShaftId, floor: number): void {
    const car = () => this.game.level!.cars[shaft];
    const center = SHAFTS[shaft].x + SHAFT_W / 2;
    let guard = 0;
    while (this.player.floor !== floor || this.player.car !== shaft || car().moving) {
      this.settle();
      if (++guard > 4000) throw new Error('cannot ride ' + shaft + ' to ' + floor + ': ' + this.where());
      const p = this.player;
      if (p.car !== shaft) {
        if (car().y === FLOOR_Y[p.floor] && !car().moving) this.walkTo(center);
        else {
          // Wait beside the opening until it arrives.
          const side = center + (p.x < center ? -1 : 1) * (SHAFT_W / 2 + 5);
          if (Math.abs(p.x - side) > 2 && shaftAt(p.floor, p.x) !== shaft) this.walkTo(side);
          else this.step();
        }
      } else if (car().y !== FLOOR_Y[floor]) {
        this.step([car().y > FLOOR_Y[floor]! ? 'up' : 'down']);
      } else this.step();
    }
  }

  /** Get to a floor using a lift that reaches it. */
  goToFloor(floor: number): void {
    let guard = 0;
    while (this.player.floor !== floor) {
      if (++guard > 6) throw new Error('cannot reach floor ' + floor + ': ' + this.where());
      this.settle();
      const from = this.player.floor;
      const manual = (['A', 'B'] as const).filter((id) => from >= SHAFTS[id].top && from <= SHAFTS[id].bottom);
      const direct = manual.find((id) => floor >= SHAFTS[id].top && floor <= SHAFTS[id].bottom);
      if (direct) this.rideTo(direct, floor);
      else if (manual.includes('A')) this.rideTo('A', floor > from ? 3 : 0);
      else this.rideTo('B', floor > from ? 5 : 1);
    }
  }

  enterStore(id: StoreId): void {
    const s = storeDef(id);
    let tries = 0;
    while (this.game.scene !== 'store') {
      if (++tries > 20) throw new Error('cannot enter ' + id + ': ' + this.where());
      this.settle();
      this.goToFloor(s.floor);
      this.walkTo(doorX(s));
      this.step(['up']);
      this.step();
      this.settle();
    }
  }

  // ------------------------------------------------------------ inside a store

  private walkable(tx: number, ty: number): boolean {
    const t = ROOMS[this.game.store!.id]!;
    return ty < t.rows.length && !isSolidTile(tileAt(t, tx, ty));
  }

  private path(goals: (tx: number, ty: number) => boolean): [number, number][] | null {
    const S = this.game.store!;
    const start: [number, number] = [Math.floor(S.x / 16), Math.floor(S.y / 16)];
    const prev = new Map<string, [number, number] | null>([[start.join(), null]]);
    const queue: [number, number][] = [start];
    while (queue.length) {
      const [x, y] = queue.shift()!;
      if (goals(x, y)) {
        const out: [number, number][] = [];
        for (let n: [number, number] | null = [x, y]; n; n = prev.get(n.join())!) out.unshift(n);
        return out;
      }
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) {
        const n: [number, number] = [x + dx, y + dy];
        if (prev.has(n.join()) || !this.walkable(n[0], n[1])) continue;
        prev.set(n.join(), [x, y]);
        queue.push(n);
      }
    }
    return null;
  }

  /** Shoot at a guard we are lined up with. Returns true if this frame was used. */
  private defend(): boolean {
    const S = this.game.store;
    if (!S || this.invincible) return false;
    for (const g of S.guards) {
      if (g.state === 'die' || g.state === 'change') continue;
      const dx = g.x - S.x;
      const dy = g.y - S.y;
      if (Math.min(Math.abs(dx), Math.abs(dy)) > 6 || Math.hypot(dx, dy) > 140 || !clearPath(S, S.x, S.y, g.x, g.y)) continue;
      const dir: Button = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
      if (S.dir !== dir) this.step([dir]);
      else if (S.cooldown === 0) this.step(['a']);
      else this.step();
      return true;
    }
    return false;
  }

  /** Walk to the centre of a tile, one axis at a time. Returns false if interrupted. */
  private approach(tx: number, ty: number): boolean {
    const cx = tx * 16 + 8;
    const cy = ty * 16 + 8;
    let guard = 0;
    for (;;) {
      const S = this.game.store;
      if (!S || this.game.scene !== 'store') return false;
      if (S.death > 0 || S.hold || S.stun > 0) {
        this.step();
        if (S.death > 0) return false;
        continue;
      }
      if (this.defend()) continue;
      const dx = cx - S.x;
      const dy = cy - S.y;
      if (Math.abs(dx) <= 1 && Math.abs(dy) <= 2) return true;
      if (++guard > 400) throw new Error('stuck walking to tile ' + tx + ',' + ty + ': ' + this.where());
      if (Math.abs(dx) > 1) this.step([dx < 0 ? 'left' : 'right']);
      else this.step([dy < 0 ? 'up' : 'down']);
    }
  }

  private follow(path: [number, number][]): boolean {
    for (const [tx, ty] of path) if (!this.approach(tx, ty)) return false;
    return true;
  }

  /** Search fixtures until this store's package is in hand. */
  collect(): void {
    let guard = 0;
    while (this.game.scene === 'store' && !this.game.level!.cleared[this.game.store!.id]) {
      const S = this.game.store!;
      if (S.death > 0 || S.hold || S.stun > 0 || this.game.overlay) {
        this.step();
        continue;
      }
      if (++guard > 40) throw new Error('package not found: ' + this.where());
      const closed = this.game.level!.rooms[S.id]!.fixtures.filter((f) => !f.opened);
      const beside = (x: number, y: number) => closed.find((f) => Math.abs(f.tx - x) + Math.abs(f.ty - y) === 1);
      const path = this.path((x, y) => !!beside(x, y));
      if (!path) throw new Error('nothing left to search: ' + this.where());
      if (!this.follow(path)) continue;
      const [x, y] = path.at(-1)!;
      const f = beside(x, y)!;
      const dir: Button = f.tx < x ? 'left' : f.tx > x ? 'right' : f.ty < y ? 'up' : 'down';
      this.step([dir]);
      this.step();
      this.step(['b']);
      for (let i = 0; i < 70 && this.game.scene === 'store'; i++) {
        if (!this.defend()) this.step();
      }
    }
    while (this.game.store?.hold) this.step();
  }

  leaveStore(): void {
    let guard = 0;
    while (this.game.scene === 'store') {
      if (++guard > 40) throw new Error('cannot leave: ' + this.where());
      const S = this.game.store!;
      if (S.death > 0 || S.hold || S.stun > 0) {
        this.step();
        continue;
      }
      const h = ROOMS[S.id]!.rows.length;
      const path = this.path((x, y) => y === h - 1 && tileAt(ROOMS[S.id]!, x, y) === 'D');
      if (!path || !this.follow(path)) continue;
      for (let i = 0; i < 20 && !this.game.fade; i++) this.step(['down']);
      this.settle();
    }
  }

  driveAway(): void {
    let tries = 0;
    while (this.game.scene === 'mall') {
      if (++tries > 10) throw new Error('cannot drive away: ' + this.where());
      this.goToFloor(WAGON.floor);
      this.walkTo(WAGON.x);
      this.step(['up']);
      this.step();
      while (this.game.fade) this.step();
    }
  }

  skipArrival(): void {
    while (this.game.level?.arrival) this.step(this.frames % 20 === 0 ? ['b'] : []);
  }
}
