import { BTN, type Pad } from '../core/input';
import { CLERK_LINE, JOKE_ITEMS, STORE_LINES, T } from './copy';
import { difficulty } from './difficulty';
import { PACKAGE_COUNT, storeDef, type StoreDef, type StoreId } from './layout';
import type { Bubble, Popup } from './mall';
import { maxBullets, shotCooldown, walkFactor, type PowerId } from './powerups';
import { ROOMS, TILE, isSolid, parseRoom, type Room } from './rooms';
import { POINTS, addScore, banner, collectPower, sfx, type Ctx, type StoreState } from './run';

export type Dir = 'up' | 'down' | 'left' | 'right';
export const VEC: Record<Dir, readonly [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const DIRS: readonly Dir[] = ['up', 'down', 'left', 'right'];
const BTN_OF: Record<Dir, number> = { up: BTN.UP, down: BTN.DOWN, left: BTN.LEFT, right: BTN.RIGHT };

export const SEARCH_T = 45;
export const SEARCH_FAST = 26;
export const STUN_T = 60;
export const HOLD_T = 90;
export const GRACE = 100;
export const GUARD_STUN = 150;
export const BOT_HP = 3;
export const FITTING_CHANCE = 0.25;
const SPEED = 1.25;
/** Half the agent's collision box, and how far beyond it a fixture still counts as touched. */
export const HALF = 5;
export const REACH = 6;
const GUARD_TELEGRAPH = 26;

export interface Agent {
  x: number; y: number; dir: Dir; walking: boolean; anim: number; cooldown: number; shootT: number; stun: number; inv: number;
  search: { fx: number; t: number; total: number } | null;
  hold: { what: 'package' | 'joke' | PowerId; t: number } | null;
  dying: number;
}
export interface Guard {
  kind: 'spy' | 'bot'; x: number; y: number; dir: Dir; tx: number; ty: number;
  state: 'walk' | 'aim' | 'shriek' | 'dying'; t: number; age: number; cd: number; stun: number; hp: number; axis: 'h' | 'v'; anim: number; hurt: number;
}
export interface Shot { x: number; y: number; vx: number; vy: number; kind: 'mine' | 'enemy' | 'shoe'; volley: number; t: number }
export interface Toy { x: number; y: number; dir: Dir; t: number }
export interface Puff { x: number; y: number; t: number; big: boolean }
export interface Egg { phase: 'typing' | 'offer' | 'gone'; t: number; chars: number }

export class Store {
  readonly def: StoreDef;
  readonly room: Room;
  readonly state: StoreState;
  a: Agent;
  guards: Guard[] = [];
  shots: Shot[] = [];
  toys: Toy[] = [];
  puffs: Puff[] = [];
  popups: Popup[] = [];
  bubbles: Bubble[] = [];
  egg: Egg | null = null;
  t = 0;
  camX = 0;
  camY = 0;
  /** Guards stand still (first-visit lines). */
  holdT = 0;
  grace = GRACE;
  inBooth = false;
  /** Index of the fixture B would search right now, or -1. */
  reachable = -1;
  exit = false;
  died = false;
  private lines: { at: number; who: 'spy' | 'bot'; text: string }[] = [];
  private volley = 0;

  constructor(private readonly c: Ctx, id: StoreId, readonly viewW = 256, readonly viewH = 176) {
    this.def = storeDef(id);
    this.room = parseRoom(ROOMS[id]!);
    this.state = c.run.stores.get(id)!;
    this.a = this.newAgent();
    this.placeGuards();
    const lines = STORE_LINES[id];
    if (!c.run.visited.has(id) && lines) {
      this.lines = lines.map((l, i) => ({ at: 24 + i * 60, who: l.who, text: l.text }));
      this.holdT = 24 + lines.length * 60 + 50;
    }
    c.run.visited.add(id);
    if (this.room.clerk && c.run.egg !== 'taken') {
      this.egg = { phase: c.run.egg === 'offered' ? 'offer' : 'typing', t: 0, chars: 0 };
      if (c.run.egg === 'new') c.run.eggItem = c.rng.int(JOKE_ITEMS.length);
    }
    this.camera();
  }
  private newAgent(): Agent {
    return {
      x: this.room.doorX, y: (this.room.rows - 1) * TILE - 8, dir: 'up', walking: false, anim: 0, cooldown: 0, shootT: 0, stun: 0, inv: 30,
      search: null, hold: null, dying: 0,
    };
  }
  private placeGuards(): void {
    this.guards = this.room.guards.map((g, i) => ({
      kind: g.kind, x: g.tx * TILE + 8, y: g.ty * TILE + 8, dir: g.kind === 'bot' ? (g.axis === 'h' ? 'right' : 'down') : 'down', tx: g.tx, ty: g.ty,
      state: 'walk', t: 0, age: 0, cd: 40 + i * 45, stun: 0, hp: g.kind === 'bot' ? BOT_HP : 1, axis: g.axis, anim: i * 7, hurt: 0,
    }));
  }
  get jokeIndex(): number {
    return this.c.run.eggItem;
  }
  solidAt(tx: number, ty: number): boolean {
    const ch = this.room.tiles[ty]?.[tx];
    if (ch === undefined) return ty < this.room.rows || tx * TILE < this.room.doorX - TILE || tx * TILE >= this.room.doorX + TILE;
    if (ch === 'K') return this.egg !== null && this.egg.phase !== 'gone';
    return isSolid(ch);
  }
  /** Everything stands still while something is held overhead or the clerk is talking. */
  get frozen(): boolean {
    return this.a.hold !== null || this.egg?.phase === 'typing';
  }

  step(pad: Pad): void {
    this.t++;
    this.stepEffects();
    if (this.egg) this.stepEgg();
    const a = this.a;
    if (a.dying > 0) {
      if (++a.dying > 75) this.died = true;
    } else if (a.hold) {
      if (++a.hold.t >= HOLD_T) a.hold = null;
    } else if (!this.frozen) this.stepAgent(pad);
    if (!this.frozen) {
      this.stepLines();
      if (this.grace > 0) this.grace--;
      if (this.holdT > 0) this.holdT--;
      else this.stepGuards();
      this.stepShots();
      this.stepToys();
    }
    this.reachable = a.search || a.hold || a.dying || this.frozen ? -1 : this.touched();
    this.camera();
  }

  // ----------------------------------------------------------------- agent
  private stepAgent(pad: Pad): void {
    const a = this.a;
    const { power } = this.c.run;
    if (a.inv > 0) a.inv--;
    if (a.cooldown > 0) a.cooldown--;
    if (a.shootT > 0) a.shootT--;
    a.walking = false;
    if (a.stun > 0) {
      a.stun--;
      return;
    }
    if (a.search) {
      const turn = DIRS.some((d) => d !== a.dir && pad.pressed & BTN_OF[d]);
      if (turn || pad.pressed & BTN.A) a.search = null;
      else {
        if (a.search.t % 9 === 0) sfx(this.c, 'tick');
        if (++a.search.t >= a.search.total) this.finishSearch(a.search.fx);
        return;
      }
    } else if (pad.pressed & BTN.B) {
      const fx = this.touched();
      if (fx >= 0) {
        a.dir = this.dirTo(fx);
        a.search = { fx, t: 0, total: power.speed === 'sneakers' ? SEARCH_FAST : SEARCH_T };
        return;
      }
    }
    const dir = pad.held & BTN.UP ? 'up' : pad.held & BTN.DOWN ? 'down' : pad.held & BTN.LEFT ? 'left' : pad.held & BTN.RIGHT ? 'right' : null;
    if (dir) {
      a.dir = dir;
      a.walking = true;
      a.anim++;
      this.move(dir, SPEED * walkFactor(power));
    }
    if (pad.pressed & BTN.A || (power.weapon === 'rapid' && pad.held & BTN.A)) this.shoot();
    const booth = this.room.tiles[Math.floor(a.y / TILE)]?.[Math.floor(a.x / TILE)] === 'L';
    if (booth && !this.inBooth) banner(this.c, T.sideB, 'item');
    this.inBooth = booth;
    if (a.y > this.room.rows * TILE - 9) this.exit = true;
  }
  private boxFree(x: number, y: number): boolean {
    const t = (v: number): number => Math.floor(v / TILE);
    const e = HALF - 0.01;
    return ![[-e, -e], [e, -e], [-e, e], [e, e]].some(([dx, dy]) => this.solidAt(t(x + dx!), t(y + dy!)));
  }
  private move(dir: Dir, speed: number): void {
    const a = this.a;
    const [vx, vy] = VEC[dir];
    const nx = a.x + vx * speed;
    const ny = a.y + vy * speed;
    if (this.boxFree(nx, ny)) {
      a.x = nx;
      a.y = ny;
      return;
    }
    // Close the last fraction of a pixel, so walls feel solid at any speed.
    for (let d = Math.floor(speed); d > 0; d--)
      if (this.boxFree(Math.round(a.x + vx * d), Math.round(a.y + vy * d))) {
        a.x = vx ? Math.round(a.x + vx * d) : a.x;
        a.y = vy ? Math.round(a.y + vy * d) : a.y;
        break;
      }
    // Corner assist: when sliding a little sideways would let us through, do it.
    for (let off = 1; off <= 7; off++)
      for (const s of [-1, 1]) {
        const sx = vx ? 0 : s * off;
        const sy = vx ? s * off : 0;
        if (!this.boxFree(nx + sx, ny + sy) || !this.boxFree(a.x + Math.sign(sx), a.y + Math.sign(sy))) continue;
        a.x += Math.sign(sx);
        a.y += Math.sign(sy);
        return;
      }
  }
  /** Unopened fixture the agent touches: the one faced first, otherwise the largest contact. */
  touched(): number {
    const a = this.a;
    let best = -1;
    let score = 0;
    this.room.fixtures.forEach((f, i) => {
      if (this.state.opened[i]) return;
      const ox = Math.min(a.x + HALF, (f.tx + 1) * TILE) - Math.max(a.x - HALF, f.tx * TILE);
      const oy = Math.min(a.y + HALF, (f.ty + 1) * TILE) - Math.max(a.y - HALF, f.ty * TILE);
      // Contact means: overlapping along one side, and no more than REACH away across it.
      if (Math.max(ox, oy) < 1 || Math.min(ox, oy) < -REACH) return;
      const s = Math.max(ox, oy) + Math.min(ox, oy) * 0.5 + (this.dirTo(i) === a.dir ? 100 : 0) + 10;
      if (s > score) {
        score = s;
        best = i;
      }
    });
    return best;
  }
  private dirTo(i: number): Dir {
    const f = this.room.fixtures[i]!;
    const dx = f.tx * TILE + 8 - this.a.x;
    const dy = f.ty * TILE + 8 - this.a.y;
    return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
  }
  private finishSearch(i: number): void {
    const a = this.a;
    const { rng, run } = this.c;
    const f = this.room.fixtures[i]!;
    const [cx, cy] = [f.tx * TILE + 8, f.ty * TILE + 8];
    a.search = null;
    if (f.kind === 'X' && !this.state.checked[i]) {
      this.state.checked[i] = true;
      if (rng.chance(FITTING_CHANCE)) return this.occupied(f.tx, f.ty);
    }
    this.state.opened[i] = true;
    const what = this.state.contents[i]!;
    if (what === 'package') {
      this.state.cleared = true;
      run.packages++;
      a.hold = { what, t: 0 };
      a.dir = 'down';
      addScore(this.c, POINTS.package);
      this.popups.push({ x: a.x, y: a.y - 26, text: String(POINTS.package), t: 0 });
      banner(this.c, run.packages >= PACKAGE_COUNT ? [T.packageGot(run.packages, PACKAGE_COUNT), T.allFound] : T.packageGot(run.packages, PACKAGE_COUNT), 'item', 170);
      sfx(this.c, 'fanfare');
      this.c.events.push({ t: 'package', store: this.def.id });
    } else if (what === 'trap') {
      this.smoke(cx, cy);
      a.stun = STUN_T;
      banner(this.c, T.trap);
    } else if (what === 'nothing') {
      this.puffs.push({ x: cx, y: cy, t: 0, big: false });
      banner(this.c, T.nothing, 'info', 70);
      sfx(this.c, 'nothing');
    } else {
      a.hold = { what, t: 0 };
      a.dir = 'down';
      collectPower(this.c, what);
    }
  }
  private smoke(x: number, y: number): void {
    this.puffs.push({ x, y, t: 0, big: true });
    sfx(this.c, 'smoke');
  }
  /** Fitting room surprise: a spy, mid-change. */
  private occupied(tx: number, ty: number): void {
    const [x, y] = [tx * TILE + 8, ty * TILE + 8];
    this.guards.push({ kind: 'spy', x, y, dir: 'down', tx, ty, state: 'shriek', t: 0, age: 0, cd: 60, stun: 0, hp: 1, axis: 'h', anim: 0, hurt: 0 });
    this.say(x, y - 14, T.occupied, 80);
    sfx(this.c, 'shriek');
  }
  private shoot(): void {
    const a = this.a;
    const { power } = this.c.run;
    const live = new Set(this.shots.filter((s) => s.kind === 'mine').map((s) => s.volley));
    if (a.cooldown > 0 || live.size >= maxBullets(power)) return;
    a.cooldown = shotCooldown(power);
    a.shootT = 10;
    this.volley++;
    const [vx, vy] = VEC[a.dir];
    for (const s of power.weapon === 'spread' ? [-0.9, 0, 0.9] : [0])
      this.shots.push({ x: a.x + vx * 6, y: a.y + vy * 6, vx: vx * 4 + vy * s, vy: vy * 4 + vx * s, kind: 'mine', volley: this.volley, t: 0 });
    sfx(this.c, 'shot');
  }
  hurt(): void {
    const a = this.a;
    const { power } = this.c.run;
    if (a.dying || a.inv > 0 || a.hold || power.cinna > 0) return;
    if (power.armor) {
      power.armor = false;
      a.inv = 60;
      sfx(this.c, 'hurt');
      return;
    }
    a.dying = 1;
    a.search = null;
    sfx(this.c, 'death');
  }
  /** After a death or a continue: back at the door, guards back at their posts. */
  respawn(): void {
    this.a = this.newAgent();
    this.a.inv = 120;
    this.shots = [];
    this.bubbles = [];
    this.lines = [];
    this.holdT = 0;
    this.grace = GRACE + 20;
    this.died = false;
    this.inBooth = false;
    this.placeGuards();
  }

  // ---------------------------------------------------------------- guards
  private stepLines(): void {
    for (const l of this.lines) {
      if (l.at-- !== 0) continue;
      const same = this.guards.filter((g) => g.kind === l.who);
      const nth = this.lines.filter((q) => q.who === l.who).indexOf(l);
      const g = same[nth % Math.max(1, same.length)] ?? this.guards[0];
      if (g) this.say(g.x, g.y - 12, l.text, 100);
      sfx(this.c, 'blip');
    }
  }
  private stepGuards(): void {
    const d = difficulty(this.c.run.loop);
    const a = this.a;
    for (const g of this.guards) {
      g.t++;
      if (g.state === 'dying') continue;
      g.age++;
      if (g.hurt > 0) g.hurt--;
      if (g.cd > 0) g.cd--;
      if (g.stun > 0) {
        g.stun--;
        continue;
      }
      if (g.state === 'shriek') {
        this.stepShriek(g);
        continue;
      }
      if (g.kind === 'bot') this.stepBot(g, 0.5 * (d.spySpeed / 0.55));
      else this.stepSpy(g, 0.6 * (d.spySpeed / 0.55), d.shootEvery);
      const reach = g.kind === 'bot' ? 11 : 9;
      if (!a.dying && Math.abs(g.x - a.x) < reach && Math.abs(g.y - a.y) < reach && g.age > 30) {
        if (this.c.run.power.cinna > 0) this.killGuard(g);
        else this.hurt();
      }
    }
    this.guards = this.guards.filter((g) => g.state !== 'dying' || g.t < 26);
  }
  private stepShriek(g: Guard): void {
    const a = this.a;
    if (g.t === 30) {
      const n = Math.max(1, Math.hypot(a.x - g.x, a.y - g.y));
      this.shots.push({ x: g.x, y: g.y, vx: ((a.x - g.x) / n) * 2, vy: ((a.y - g.y) / n) * 2, kind: 'shoe', volley: 0, t: 0 });
    }
    if (g.t < 80) return;
    const free = DIRS.map((d) => [g.tx + VEC[d][0], g.ty + VEC[d][1]] as const).find(
      ([x, y]) => !this.solidAt(x, y) && Math.hypot(x * TILE + 8 - a.x, y * TILE + 8 - a.y) > 22,
    );
    if (!free) return;
    [g.tx, g.ty] = free;
    g.state = 'walk';
    g.t = 0;
    g.cd = 70;
    g.age = 0;
  }
  private stepBot(g: Guard, speed: number): void {
    const [vx, vy] = VEC[g.dir];
    const ahead = (d: number): boolean => this.solidAt(Math.floor((g.x + vx * d) / TILE), Math.floor((g.y + vy * d) / TILE)) || g.y + vy * d > (this.room.rows - 1) * TILE;
    g.anim++;
    if (ahead(8 + speed)) {
      g.dir = g.dir === 'left' ? 'right' : g.dir === 'right' ? 'left' : g.dir === 'up' ? 'down' : 'up';
      return;
    }
    g.x += vx * speed;
    g.y += vy * speed;
  }
  /** Direction of a clear straight line from a guard to the agent. */
  private lineOfFire(g: Guard): Dir | null {
    const a = this.a;
    const dx = a.x - g.x;
    const dy = a.y - g.y;
    const dir: Dir | null = Math.abs(dy) < 7 ? (dx < 0 ? 'left' : 'right') : Math.abs(dx) < 7 ? (dy < 0 ? 'up' : 'down') : null;
    if (!dir) return null;
    const [vx, vy] = VEC[dir];
    for (let d = 8; d < Math.abs(dx) + Math.abs(dy) - 6; d += 8) if (this.solidAt(Math.floor((g.x + vx * d) / TILE), Math.floor((g.y + vy * d) / TILE))) return null;
    return dir;
  }
  private stepSpy(g: Guard, speed: number, shootEvery: number): void {
    const { rng } = this.c;
    const a = this.a;
    if (g.state === 'aim') {
      if (g.t < GUARD_TELEGRAPH) return;
      const [vx, vy] = VEC[g.dir];
      this.shots.push({ x: g.x + vx * 8, y: g.y + vy * 8, vx: vx * 2, vy: vy * 2, kind: 'enemy', volley: 0, t: 0 });
      sfx(this.c, 'enemyShot');
      g.cd = Math.round(shootEvery * (0.9 + rng.next() * 0.4));
      g.state = 'walk';
      g.t = 0;
      return;
    }
    const aim = g.cd <= 0 && this.grace <= 0 && !a.dying ? this.lineOfFire(g) : null;
    if (aim) {
      g.dir = aim;
      g.state = 'aim';
      g.t = 0;
      return;
    }
    const gx = g.tx * TILE + 8;
    const gy = g.ty * TILE + 8;
    if (Math.abs(g.x - gx) + Math.abs(g.y - gy) > speed) {
      g.x += Math.sign(gx - g.x) * Math.min(speed, Math.abs(gx - g.x));
      if (Math.abs(g.x - gx) < 0.01) g.y += Math.sign(gy - g.y) * Math.min(speed, Math.abs(gy - g.y));
      g.anim++;
      return;
    }
    g.x = gx;
    g.y = gy;
    const open = DIRS.filter((d) => {
      const [x, y] = [g.tx + VEC[d][0], g.ty + VEC[d][1]];
      return y < this.room.rows - 1 && !this.solidAt(x, y) && !this.guards.some((o) => o !== g && o.state !== 'dying' && o.tx === x && o.ty === y);
    });
    if (!open.length) return;
    const far = (d: Dir): number => Math.abs((g.tx + VEC[d][0]) * TILE + 8 - a.x) + Math.abs((g.ty + VEC[d][1]) * TILE + 8 - a.y);
    const here = Math.abs(g.x - a.x) + Math.abs(g.y - a.y);
    // Keep a couple of tiles away: these are marksmen, not linebackers.
    const best = [...open].sort((p, q) => (here < 40 ? far(q) - far(p) : far(p) - far(q)))[0]!;
    g.dir = rng.chance(0.6) ? best : open.includes(g.dir) && rng.chance(0.6) ? g.dir : rng.pick(open);
    g.tx += VEC[g.dir][0];
    g.ty += VEC[g.dir][1];
  }
  private killGuard(g: Guard): void {
    if (g.state === 'dying') return;
    g.state = 'dying';
    g.t = 0;
    addScore(this.c, POINTS.spy);
    this.popups.push({ x: g.x, y: g.y - 14, text: String(POINTS.spy), t: 0 });
    sfx(this.c, g.kind === 'bot' ? 'glass' : 'spyDown');
  }

  // ------------------------------------------------------------------ rest
  private stepShots(): void {
    const a = this.a;
    this.shots = this.shots.filter((s) => {
      s.t++;
      for (let k = 0; k < 2; k++) {
        s.x += s.vx / 2;
        s.y += s.vy / 2;
        const tx = Math.floor(s.x / TILE);
        const ty = Math.floor(s.y / TILE);
        if (s.kind === 'mine') {
          const g = this.guards.find((q) => q.state !== 'dying' && q.state !== 'shriek' && Math.abs(q.x - s.x) < 8 && Math.abs(q.y - s.y) < 8);
          if (g) {
            if (--g.hp <= 0) this.killGuard(g);
            else {
              g.hurt = 12;
              sfx(this.c, 'ping');
            }
            return false;
          }
        } else if (!a.dying && Math.abs(a.x - s.x) < 7 && Math.abs(a.y - s.y) < 8) {
          if (s.kind === 'shoe') {
            if (!a.inv) a.stun = 30;
            a.search = null;
            sfx(this.c, 'thud');
          } else this.hurt();
          return false;
        }
        // The shoe starts inside the fitting room, so it gets a head start before walls count.
        if (this.solidAt(tx, ty) && !(s.kind === 'shoe' && s.t < 10)) {
          if (s.kind === 'mine') this.hitFixture(tx, ty);
          return false;
        }
      }
      return s.y < this.room.rows * TILE && s.t < 200;
    });
  }
  private hitFixture(tx: number, ty: number): void {
    const i = this.room.fixtures.findIndex((f) => f.tx === tx && f.ty === ty && f.kind === 'T');
    if (i < 0 || this.state.released[i]) return;
    this.state.released[i] = true;
    const spots = DIRS.filter((d) => !this.solidAt(tx + VEC[d][0], ty + VEC[d][1]));
    for (let k = 0; k < 3; k++) {
      const at = VEC[spots[k % spots.length] ?? 'down'];
      const dir = (['left', 'right', 'down'] as const)[k]!;
      this.toys.push({ x: (tx + at[0]) * TILE + 8, y: (ty + at[1]) * TILE + 8, dir, t: 0 });
    }
    sfx(this.c, 'toy');
  }
  private stepToys(): void {
    for (const y of this.toys) {
      y.t++;
      const [vx, vy] = VEC[y.dir];
      const tx = Math.floor((y.x + vx * 7) / TILE);
      const ty = Math.floor((y.y + vy * 7) / TILE);
      const trap = this.room.fixtures.findIndex((f, i) => f.tx === tx && f.ty === ty && !this.state.opened[i] && this.state.contents[i] === 'trap');
      if (trap >= 0) {
        this.state.opened[trap] = true;
        this.smoke(tx * TILE + 8, ty * TILE + 8);
        for (const g of this.guards) if (Math.hypot(g.x - tx * TILE - 8, g.y - ty * TILE - 8) < 48) g.stun = GUARD_STUN;
      }
      if (this.solidAt(tx, ty) || ty >= this.room.rows - 1) {
        const open = DIRS.filter((d) => {
          const [x, yy] = [Math.floor(y.x / TILE) + VEC[d][0], Math.floor(y.y / TILE) + VEC[d][1]];
          return d !== y.dir && yy < this.room.rows - 1 && !this.solidAt(x, yy);
        });
        if (open.length) y.dir = this.c.rng.pick(open);
        continue;
      }
      y.x += vx * 0.6;
      y.y += vy * 0.6;
      for (const g of this.guards)
        if (g.state !== 'dying' && g.stun === 0 && Math.abs(g.x - y.x) < 11 && Math.abs(g.y - y.y) < 11) {
          g.stun = GUARD_STUN;
          sfx(this.c, 'toy');
        }
    }
    this.toys = this.toys.filter((y) => y.t < 720);
  }
  private stepEgg(): void {
    const e = this.egg!;
    const a = this.a;
    const { run } = this.c;
    e.t++;
    if (e.phase === 'typing') {
      if (e.t > 30 && e.t % 3 === 0 && e.chars < CLERK_LINE.length) {
        e.chars++;
        if (CLERK_LINE[e.chars - 1] !== ' ') sfx(this.c, 'blip');
        if (e.chars === CLERK_LINE.length) e.t = 1000;
      }
      if (e.t > 1050) {
        e.phase = 'offer';
        e.t = 0;
        run.egg = 'offered';
      }
    } else if (e.phase === 'offer') {
      const p = this.room.pedestal!;
      if (a.hold || a.dying || Math.abs(p.tx * TILE + 8 - a.x) > 9 || Math.abs(p.ty * TILE + 8 - a.y) > 10) return;
      const item = JOKE_ITEMS[run.eggItem]!;
      run.egg = 'taken';
      run.inventory.push(item);
      addScore(this.c, POINTS.joke);
      a.hold = { what: 'joke', t: -50 };
      a.dir = 'down';
      a.search = null;
      banner(this.c, [T.youGot, item], 'item', 170);
      sfx(this.c, 'itemGet');
      e.phase = 'gone';
      e.t = 0;
      const k = this.room.clerk!;
      this.puffs.push({ x: k.tx * TILE + 8, y: k.ty * TILE + 8, t: 0, big: true });
    }
  }
  say(x: number, y: number, text: string, dur = 100): void {
    this.bubbles.push({ x, y, text, t: 0, dur });
  }
  private stepEffects(): void {
    for (const q of [...this.popups, ...this.bubbles, ...this.puffs]) q.t++;
    this.popups = this.popups.filter((q) => q.t < 45);
    this.bubbles = this.bubbles.filter((q) => q.t < q.dur);
    this.puffs = this.puffs.filter((q) => q.t < (q.big ? 40 : 24));
  }
  private camera(): void {
    const clamp = (v: number, size: number, view: number): number => (size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, v - view / 2)));
    this.camX = clamp(this.a.x, this.room.cols * TILE, this.viewW);
    this.camY = clamp(this.a.y, this.room.rows * TILE, this.viewH);
  }
}
