/** A simple bot that plays whole levels through the pad, so tests can prove the game is winnable. */
import { BTN, type Pad } from '../src/core/input';
import { opening } from '../src/game/cars';
import type { Game } from '../src/game/game';
import { ESCALATORS, SHAFTS, SHAFT_W, STORES, WAGON, doorX, floorY, serves } from '../src/game/layout';
import { TILE } from '../src/game/rooms';
import type { Store } from '../src/game/store';

interface Leg { kind: 'shaft' | 'esc'; i: number; to: number; x: number }

export class Autopilot {
  private prev = 0;
  private wait = 0;
  constructor(private readonly game: Game) {}

  next(): Pad {
    let held = 0;
    const g = this.game;
    if (!g.busy) {
      if (g.scene === 'mall') held = this.mall();
      else if (g.scene === 'store') held = this.store(g.store!);
      else if (g.scene === 'title' || g.scene === 'continue') held = this.tap(BTN.START);
    }
    const pressed = held & ~this.prev;
    this.prev = held;
    return { held, pressed };
  }
  /** Presses a button on alternate frames, so every other frame is a fresh press. */
  private tap(b: number): number {
    return this.prev & b ? 0 : b;
  }
  private legs(from: number, x: number): Leg[] {
    const out: Leg[] = [];
    SHAFTS.forEach((s, i) => {
      if (serves(s, from)) for (let f = s.top; f <= s.bottom; f++) if (f !== from) out.push({ kind: 'shaft', i, to: f, x: s.x + SHAFT_W / 2 });
    });
    ESCALATORS.forEach((e, i) => {
      if (e.lower === from) out.push({ kind: 'esc', i, to: e.upper, x: e.bottomX });
      if (e.upper === from) out.push({ kind: 'esc', i, to: e.lower, x: e.topX });
    });
    return out.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
  }
  /** Cheapest first leg towards (tx, tf): walking distance plus a toll per ride. */
  private plan(x: number, f: number, tx: number, tf: number, depth = 3): { cost: number; leg: Leg | null } {
    if (f === tf) return { cost: Math.abs(tx - x), leg: null };
    let best: { cost: number; leg: Leg | null } = { cost: Infinity, leg: null };
    if (!depth) return best;
    for (const l of this.legs(f, x)) {
      const outX = l.kind === 'esc' ? (l.x === ESCALATORS[l.i]!.bottomX ? ESCALATORS[l.i]!.topX : ESCALATORS[l.i]!.bottomX) : l.x;
      const c = Math.abs(l.x - x) + 60 + Math.abs(l.to - f) * 48 + this.plan(outX, l.to, tx, tf, depth - 1).cost;
      if (c < best.cost) best = { cost: c, leg: l };
    }
    return best;
  }
  private mall(): number {
    const { mall: m, run } = this.game;
    const p = m.p;
    if (p.mode !== 'play') return 0;
    const f = m.pFloor;
    const inside = m.riding !== 'no';
    if (!p.air && !(m.riding === 'moving')) {
      const danger = m.bullets.find((b) => !b.mine && b.floor === f && (p.x - b.x) * b.vx > 0 && Math.abs(p.x - b.x) < 40);
      if (danger && !inside) return danger.y < p.y - 10 ? BTN.DOWN : Math.abs(p.x - danger.x) < 26 ? this.tap(BTN.B) : 0;
      const spy = m.spies.find((s) => s.state !== 'dying' && Math.abs(s.y - p.y) < 6 && Math.abs(s.x - p.x) < 130);
      if (spy) {
        const dir = spy.x < p.x ? -1 : 1;
        if (p.face !== dir) return dir < 0 ? BTN.LEFT : BTN.RIGHT;
        if (p.cooldown === 0 && m.bullets.filter((b) => b.mine).length < 2) return this.tap(BTN.A);
      }
    }
    const targets = STORES.filter((s) => s.role === 'target' && !run.stores.get(s.id)!.cleared)
      .map((s) => ({ x: doorX(s), f: s.floor, plan: this.plan(p.x, f, doorX(s), s.floor) })).sort((a, b) => a.plan.cost - b.plan.cost);
    const goal = targets[0] ?? { x: WAGON.x, f: 5, plan: this.plan(p.x, f, WAGON.x, 5) };
    const leg = goal.plan.leg;
    if (inside) {
      const s = SHAFTS[p.shaft]!;
      const car = m.cars[p.shaft]!;
      const want = leg?.kind === 'shaft' && leg.i === p.shaft ? leg.to : null;
      if (car.dir) return want !== null && Math.abs(car.y - floorY(want)) > 46 ? (floorY(want) < car.y ? BTN.UP : BTN.DOWN) : 0;
      if (want === null) return this.walk(leg?.x ?? goal.x);
      if (Math.abs(p.x - (s.x + SHAFT_W / 2)) > 6) return this.walk(s.x + SHAFT_W / 2);
      return want < f ? BTN.UP : BTN.DOWN;
    }
    if (!leg) return Math.abs(p.x - goal.x) > 4 ? this.walk(goal.x) : this.tap(BTN.UP);
    if (leg.kind === 'esc') return Math.abs(p.x - leg.x) > 5 ? this.walk(leg.x) : this.tap(leg.to < f ? BTN.UP : BTN.DOWN);
    const s = SHAFTS[leg.i]!;
    const side = p.x < leg.x ? s.x - 9 : s.x + SHAFT_W + 9;
    if (opening(m.cars[leg.i]!, f) === 'here') return this.walk(leg.x);
    return Math.abs(p.x - side) > 3 ? this.walk(side) : this.tap(BTN.UP);
  }
  /** Walks towards x, stopping at shafts that cannot be crossed yet and calling their cars. */
  private walk(x: number): number {
    const { mall: m } = this.game;
    const p = m.p;
    const dir = x < p.x ? -1 : 1;
    for (const [i, s] of SHAFTS.entries()) {
      if (!serves(s, m.pFloor)) continue;
      const edge = dir > 0 ? s.x : s.x + SHAFT_W;
      const gap = (edge - p.x) * dir;
      if (gap < 0 || gap > 12) continue;
      if (opening(m.cars[i]!, m.pFloor) !== 'here') return this.tap(BTN.UP);
    }
    return dir < 0 ? BTN.LEFT : BTN.RIGHT;
  }
  private store(s: Store): number {
    const a = s.a;
    if (a.hold || a.dying || a.stun || s.egg?.phase === 'typing') return 0;
    if (a.search) return 0;
    for (const g of s.guards) {
      if (g.state === 'dying' || g.state === 'shriek') continue;
      const [dx, dy] = [g.x - a.x, g.y - a.y];
      if (Math.min(Math.abs(dx), Math.abs(dy)) > 6 || Math.abs(dx) + Math.abs(dy) > 120) continue;
      const dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
      const b = { left: BTN.LEFT, right: BTN.RIGHT, up: BTN.UP, down: BTN.DOWN }[dir];
      if (a.dir !== dir) return b;
      if (a.cooldown === 0) return this.tap(BTN.A);
    }
    const cols = s.room.cols;
    const goals = new Set<number>();
    if (s.state.cleared || s.def.role === 'shop') goals.add((s.room.rows - 1) * cols + Math.floor(s.room.doorX / TILE));
    else {
      const i = s.state.contents.indexOf('package');
      const fx = s.room.fixtures[i]!;
      if (s.reachable === i) return this.tap(BTN.B);
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) if (!s.solidAt(fx.tx + dx, fx.ty + dy)) goals.add((fx.ty + dy) * cols + fx.tx + dx);
      if (s.reachable >= 0 && goals.has(Math.floor(a.y / TILE) * cols + Math.floor(a.x / TILE)) && ++this.wait > 40) {
        this.wait = 0;
        return BTN.B;
      }
    }
    const from = Math.floor(a.y / TILE) * cols + Math.floor(a.x / TILE);
    const cameFrom = new Map<number, number>([[from, -1]]);
    const queue = [from];
    let end = -1;
    while (queue.length) {
      const c = queue.shift()!;
      if (goals.has(c)) {
        end = c;
        break;
      }
      for (const d of [1, -1, cols, -cols]) {
        const n = c + d;
        if (cameFrom.has(n) || n < 0 || s.solidAt(n % cols, Math.floor(n / cols))) continue;
        cameFrom.set(n, c);
        queue.push(n);
      }
    }
    if (end < 0) return 0;
    while (cameFrom.get(end)! !== from && cameFrom.get(end)! >= 0) end = cameFrom.get(end)!;
    const tx = (end % cols) * TILE + 8;
    const ty = Math.floor(end / cols) * TILE + 8;
    if (end === from && s.state.cleared) return BTN.DOWN;
    if (Math.abs(a.x - tx) > 2 && (Math.abs(a.y - ty) <= 3 || Math.floor(end / cols) === Math.floor(from / cols))) {
      if (Math.abs(a.y - ty) > 2.5) return a.y < ty ? BTN.DOWN : BTN.UP;
      return a.x < tx ? BTN.RIGHT : BTN.LEFT;
    }
    if (Math.abs(a.x - tx) > 2.5) return a.x < tx ? BTN.RIGHT : BTN.LEFT;
    return a.y < ty ? BTN.DOWN : BTN.UP;
  }
}
