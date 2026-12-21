import { BTN, type Pad } from '../core/input';
import { ELEVATOR_LINES, FLOOR_BANNERS, LAST_WORDS, PHOTO_STRIP, T, ARRIVAL_POSTS } from './copy';
import { type Car, type Ground, STEP_UP, callCar, carFloor, groundBelow, inColumn, newCars, opening, stepCar } from './cars';
import { ALARM_SPEED, FIRST_SPY, MIN_SHOOT, difficulty } from './difficulty';
import {
  BOOTH, CEIL, ESCALATORS, FOUNTAINS, KIOSKS, LAMPS, LEVEL_H, LEVEL_W, PACKAGE_COUNT, SCREEN_W, SHAFTS, SHAFT_W, STORES, VIEW_H, WAGON, WALL, ZIP,
  doorX, floorAt, floorY, openingAt, serves, type StoreId,
} from './layout';
import { FOODS, SHOP_POWERS, maxBullets, shotCooldown, walkFactor, type PowerId } from './powerups';
import { POINTS, addLife, addScore, banner, collectPower, sfx, type Ctx } from './run';

export const JUMP_V = 2.83;
export const GRAVITY = 0.2;
export const JUMP_VX = 1.5;
const MAX_FALL = 5;
/** Survivable drop: one floor plus a little. A car roof two floors down is 52 px below. */
export const SAFE_DROP = 50;
export const BULLET_SPEED = 4;
export const SPY_BULLET_SPEED = 2;
export const HIGH_SHOT = 15;
export const LOW_SHOT = 6;
export const STAND_H = 22;
export const DUCK_H = 13;
export const TELEGRAPH = 30;
export const FIRST_SHOT = 120;
export const SPY_DUCK_CHANCE = 0.1;
export const SPY_SIGHT = 160;
export const SELFIE_T = 150;
export const DYING_T = 80;
export const INVULNERABLE = 120;
export const SLIP_W = 48;
export const CALL_DELAY = 30;
export const COP_CHASE = 600;
export const COP_FREEZE = 180;
export const KIOSK_COOLDOWN = 1200;
export const BOOTH_T = 300;
export const FOUNTAIN_COOLDOWN = 900;

export type Mode = 'zip' | 'land' | 'selfie' | 'play' | 'escalator' | 'booth' | 'frozen' | 'dying';
export interface Player {
  x: number; y: number; vx: number; vy: number; face: 1 | -1; mode: Mode; t: number;
  air: boolean; duck: boolean; kick: boolean; slide: -1 | 0 | 1; walking: boolean; anim: number;
  cooldown: number; shootT: number; inv: number; still: number;
  /** Height of the last footing, for fall damage. */
  footing: number;
  ground: Ground['kind']; shaft: number;
  esc: number; escDir: 1 | -1; safeX: number; safeFloor: number; jumpBuf: number;
}
export type SpyState = 'emerge' | 'walk' | 'aim' | 'recoil' | 'duck' | 'wait' | 'dying';
export interface Spy {
  id: number; x: number; y: number; dir: 1 | -1; state: SpyState; t: number; age: number; cd: number; high: boolean;
  anim: number; walking: boolean; wanderT: number; goal: number; volley: number; ground: Ground['kind']; shaft: number;
  vy: number; far: number; crushed: boolean;
}
export interface Bullet { x: number; y: number; vx: number; vy: number; mine: boolean; volley: number; floor: number; t: number }
export interface Lamp { x: number; floor: number; disco: boolean; state: 'hang' | 'fall' | 'roll' | 'gone'; y: number; vy: number; dir: 1 | -1 }
export interface Dark { floor: number; x0: number; x1: number; t: number }
export interface Coin { x: number; y: number; vx: number; vy: number; gold: boolean; t: number; floorY: number }
export interface Drop { x: number; y: number; id: PowerId; t: number }
export interface Popup { x: number; y: number; text: string; t: number }
export interface Bubble { x: number; y: number; text: string; t: number; dur: number }
export interface Shards { x: number; y: number; t: number; disco: boolean }
export interface Walker { x: number; dir: 1 | -1; x0: number; x1: number; anim: number; hey: number }
export interface Cop { x: number; floor: number; dir: 1 | -1; x0: number; x1: number; chase: number; calm: number; anim: number; ping: number }
export interface Janitor { x: number; dir: 1 | -1; t: number; mopping: number }
export interface Wet { x: number; t: number }

export const JANITOR_FLOOR = 4;
export const JANITOR_RANGE = [148, 432] as const;
export const WALKER_FLOOR = 3;

export class Mall {
  cars: Car[] = newCars();
  p: Player;
  spies: Spy[] = [];
  bullets: Bullet[] = [];
  lamps: Lamp[] = LAMPS.map((l) => ({ ...l, state: 'hang', y: floorY(l.floor) - 14, vy: 0, dir: 1 }));
  dark: Dark[] = [];
  coins: Coin[] = [];
  drops: Drop[] = [];
  popups: Popup[] = [];
  bubbles: Bubble[] = [];
  shards: Shards[] = [];
  walkers: Walker[] = [
    { x: 260, dir: 1, x0: 204, x1: 436, anim: 0, hey: 0 },
    { x: 560, dir: -1, x0: 492, x1: 628, anim: 40, hey: 0 },
  ];
  cop: Cop;
  janitor: Janitor = { x: 300, dir: 1, t: 300, mopping: 0 };
  wet: Wet[] = [];
  kiosks = KIOSKS.map(() => ({ cooldown: 0 }));
  kioskPanel: { t: number; target: StoreId | null; floor: number } | null = null;
  fountains = FOUNTAINS.map(() => ({ cooldown: 0 }));
  /** Frames since each store door last let somebody through (drives the door animation). */
  doorOpen = new Map<StoreId, number>();
  stripT = 0;
  post = 0;
  t = 0;
  spawnT = FIRST_SPY;
  camX = 0;
  camY = 0;
  /** Requests for the scene manager. */
  enterStore: StoreId | null = null;
  died = false;
  cleared = false;
  private nextId = 1;
  private volley = 0;
  private volleyT = 0;
  /** Counts bursts of fire: spies decide whether to duck once per burst. */
  private burst = 0;

  constructor(private readonly c: Ctx) {
    this.p = {
      x: ZIP.x0, y: ZIP.y0 + 24, vx: 0, vy: 0, face: 1, mode: 'zip', t: 0, air: false, duck: false, kick: false, slide: 0, walking: false,
      anim: 0, cooldown: 0, shootT: 0, inv: 0, still: 0, footing: floorY(0), ground: 'floor', shaft: -1, esc: 0, escDir: 1,
      safeX: ZIP.dropX, safeFloor: 0, jumpBuf: 0,
    };
    const { rng } = c;
    const floor = rng.range(1, 4);
    const seg = rng.pick(this.segments(floor));
    this.cop = { x: Math.round((seg[0] + seg[1]) / 2), floor, dir: 1, x0: seg[0], x1: seg[1], chase: 0, calm: 0, anim: 0, ping: 0 };
    this.post = rng.int(ARRIVAL_POSTS.length);
    this.camera(true);
    sfx(c, 'zip');
  }

  /** Stretches of a floor free of shaft openings, for patrols. */
  segments(floor: number): [number, number][] {
    const out: [number, number][] = [];
    let from = WALL + 10;
    for (const s of SHAFTS.filter((q) => serves(q, floor)).sort((a, b) => a.x - b.x)) {
      out.push([from, s.x - 10]);
      from = s.x + SHAFT_W + 10;
    }
    out.push([from, LEVEL_W - WALL - 10]);
    return out;
  }
  get pFloor(): number {
    return floorAt(this.p.y - STEP_UP);
  }
  /** True while a called car is on its way to pick up a player standing in the opening. */
  private awaiting(shaft: number): boolean {
    const car = this.cars[shaft]!;
    return car.called && car.target === this.pFloor && inColumn(shaft, this.p.x);
  }
  private get inCar(): number {
    const p = this.p;
    return !p.air && p.ground === 'car' && p.mode !== 'escalator' ? p.shaft : -1;
  }
  /** For music and the hum: the player is inside a car, and whether it is moving. */
  get riding(): 'no' | 'stopped' | 'moving' {
    const i = this.inCar;
    return i < 0 ? 'no' : this.cars[i]!.dir ? 'moving' : 'stopped';
  }
  /** The spies can see, chase and shoot at the player. */
  get playerVisible(): boolean {
    return (this.p.mode === 'play' || this.p.mode === 'frozen') && this.riding !== 'moving';
  }

  step(pad: Pad): void {
    this.t++;
    const p = this.p;
    if (p.mode === 'dying') this.stepDying();
    this.stepCars(pad);
    this.stepPlayer(pad);
    this.stepSpies();
    this.stepPeople();
    this.stepBullets();
    this.stepLamps();
    this.stepThings();
    if (p.mode === 'play' || p.mode === 'frozen' || p.mode === 'escalator' || p.mode === 'booth') this.stepSpawns();
    this.camera(false);
  }

  // ------------------------------------------------------------------ cars
  private stepCars(pad: Pad): void {
    const p = this.p;
    const inside = this.inCar;
    this.cars.forEach((car, i) => {
      const playerIn = inside === i && p.mode === 'play';
      const spiesIn = this.spies.filter((s) => s.shaft === i && s.ground === 'car' && s.state !== 'dying');
      const drive = !playerIn ? 0 : pad.held & BTN.UP ? -1 : pad.held & BTN.DOWN ? 1 : 0;
      const before = car.y;
      const stopped = stepCar(car, i, this.c.rng, { drive, playerInside: playerIn, occupied: spiesIn.length > 0 || inside === i });
      const dy = car.y - before;
      if (dy !== 0) {
        if (p.shaft === i && !p.air && (p.ground === 'car' || p.ground === 'roof') && p.mode !== 'escalator' && !this.awaiting(i)) {
          p.y += dy;
          p.footing = p.y;
        }
        for (const s of this.spies) if (s.shaft === i && (s.ground === 'car' || s.ground === 'roof')) s.y += dy;
        this.crush(i, car, dy);
      }
      if (stopped) this.carStopped(i, car, playerIn);
    });
  }
  private crush(i: number, car: Car, dy: number): void {
    const p = this.p;
    const s = SHAFTS[i]!;
    const head = p.y - (p.duck ? DUCK_H : STAND_H);
    if (inColumn(i, p.x, 1) && p.mode !== 'escalator' && !this.awaiting(i)) {
      if (dy > 0 && p.ground !== 'car' && car.y > head + 2 && car.y < p.y) this.kill('crush');
      if (dy < 0 && p.ground === 'roof' && head < floorY(s.top) - CEIL) this.kill('crush');
    }
    for (const spy of this.spies) {
      if (spy.state === 'dying' || !inColumn(i, spy.x, 1)) continue;
      const under = dy > 0 && spy.ground !== 'car' && car.y > spy.y - 20 && car.y < spy.y;
      const above = dy < 0 && spy.ground === 'roof' && spy.y - 22 < floorY(s.top) - CEIL;
      if (under || above) {
        spy.crushed = true;
        this.killSpy(spy, 'special');
        sfx(this.c, 'crush');
        this.c.run.shake = 12;
      }
    }
  }
  private carStopped(i: number, car: Car, playerIn: boolean): void {
    const p = this.p;
    const floor = carFloor(car);
    const cx = SHAFTS[i]!.x + SHAFT_W / 2;
    const dist = Math.abs(p.x - cx);
    const near = dist < 200 && Math.abs(floor - this.pFloor) <= 1;
    if (playerIn || this.awaiting(i) || near) sfx(this.c, 'ding');
    if (playerIn || inColumn(i, p.x) && floor === this.pFloor) banner(this.c, FLOOR_BANNERS[floor]!, 'floor', 110);
    else if (near && dist >= 64 && p.mode === 'play' && this.t > FIRST_SPY && this.liveSpies() < this.cap() && this.c.rng.chance(0.3)) {
      const spy = this.addSpy(cx, floor, p.x < cx ? -1 : 1);
      spy.ground = 'car';
      spy.shaft = i;
      spy.goal = cx + spy.dir * 30;
      this.say(spy.x, spy.y - 28, this.c.rng.pick(ELEVATOR_LINES));
    }
  }
  /** Calls the car of the shaft the player stands in or right beside. */
  private tryCall(): boolean {
    const p = this.p;
    const f = this.pFloor;
    const i = SHAFTS.findIndex((s) => serves(s, f) && p.x >= s.x - 14 && p.x < s.x + SHAFT_W + 14);
    if (i < 0) return false;
    const car = this.cars[i]!;
    if (opening(car, f) === 'here' && car.dir === 0) return false;
    if (car.called && car.target === f) return true;
    if (this.spies.some((s) => s.shaft === i && s.ground === 'car' && s.state !== 'dying')) return false;
    if (callCar(car, i, f)) sfx(this.c, 'blip');
    return true;
  }

  // ---------------------------------------------------------------- player
  private stepPlayer(pad: Pad): void {
    const p = this.p;
    p.t++;
    if (p.inv > 0) p.inv--;
    if (p.cooldown > 0) p.cooldown--;
    if (p.shootT > 0) p.shootT--;
    if (p.jumpBuf > 0) p.jumpBuf--;
    if (this.volleyT > 0) this.volleyT--;
    switch (p.mode) {
      case 'zip': return this.stepZip();
      case 'land':
        if (p.t >= 26) {
          this.setMode('selfie');
          p.duck = false;
          sfx(this.c, 'camera');
        }
        return;
      case 'selfie':
        if (p.t >= SELFIE_T || (p.t > 8 && pad.pressed)) this.setMode('play');
        return;
      case 'escalator': return this.stepEscalator();
      case 'booth':
        if (p.t >= BOOTH_T || (p.t > 15 && pad.pressed & (BTN.DOWN | BTN.LEFT | BTN.RIGHT | BTN.A | BTN.B))) this.leaveBooth();
        return;
      case 'frozen':
        this.settle();
        if (p.t >= COP_FREEZE) this.setMode('play');
        return;
      case 'dying': return;
      case 'play': return this.stepPlay(pad);
    }
  }
  private setMode(m: Mode): void {
    this.p.mode = m;
    this.p.t = 0;
  }
  private stepZip(): void {
    const p = this.p;
    if (!p.air) {
      p.x = ZIP.x0 + p.t * 0.9;
      p.y = ZIP.y0 + ((p.x - ZIP.x0) / (ZIP.x1 - ZIP.x0)) * (ZIP.y1 - ZIP.y0) + 25;
      if (p.x >= ZIP.dropX) {
        p.air = true;
        p.vy = 0;
      }
      return;
    }
    p.vy = Math.min(MAX_FALL, p.vy + GRAVITY);
    p.y += p.vy;
    if (p.y >= floorY(0)) {
      p.y = p.footing = floorY(0);
      p.air = false;
      p.duck = true;
      this.setMode('land');
      sfx(this.c, 'thud');
    }
  }
  private stepPlay(pad: Pad): void {
    const p = this.p;
    const { run } = this.c;
    const held = (b: number): boolean => (pad.held & b) !== 0;
    const want = (held(BTN.RIGHT) ? 1 : 0) - (held(BTN.LEFT) ? 1 : 0);
    if (pad.pressed & BTN.B) p.jumpBuf = 6;
    const inside = this.inCar;
    const moving = inside >= 0 && this.cars[inside]!.dir !== 0;
    p.walking = false;

    if (!p.air) {
      const patch = this.wetUnder(p.x, p.y);
      if (!patch) {
        if (p.slide) p.kick = false;
        p.slide = 0;
      } else if (!p.slide && (want || p.kick)) {
        p.slide = (p.kick ? p.face : want) as 1 | -1;
        sfx(this.c, 'slide');
      }
      const act = pad.pressed & (BTN.UP | BTN.DOWN);
      if (act && !p.slide && !moving && this.use(pad.pressed)) return;
      const canRideDown = inside >= 0 && serves(SHAFTS[inside]!, carFloor(this.cars[inside]!) + 1);
      p.duck = held(BTN.DOWN) && !moving && !canRideDown && !p.slide;
      if (p.slide) {
        p.face = p.slide;
        this.moveX(p.slide);
        p.anim++;
      } else if (moving) {
        p.kick = false;
      } else {
        p.kick = false;
        if (want) p.face = want as 1 | -1;
        if (want && !p.duck) {
          this.moveX(want * walkFactor(run.power));
          p.walking = true;
          p.anim++;
        }
        if (p.jumpBuf > 0 && !p.duck) this.jump(want);
      }
      p.still = want || p.air || pad.held & BTN.B ? 0 : p.still + 1;
      if (p.still >= CALL_DELAY && inside < 0 && p.still % CALL_DELAY === 0) this.tryCall();
    } else {
      // Momentum is fixed at take-off; a standing jump can still drift a little.
      if (p.vx) this.moveX(p.vx);
      else if (want) {
        p.face = want as 1 | -1;
        this.moveX(want * 0.5);
      }
      p.vy = Math.min(MAX_FALL, p.vy + GRAVITY);
      const y = p.y + p.vy;
      const ceiling = floorY(this.pFloor) - CEIL;
      p.y = p.vy < 0 && y - 24 < ceiling && p.shaft < 0 && this.pFloor > 0 ? p.y : y;
      p.still = 0;
    }
    if (pad.pressed & BTN.A || (run.power.weapon === 'rapid' && held(BTN.A))) this.shoot(moving);
    if (p.mode === 'play') this.settle();
  }
  private jump(want: number): void {
    const p = this.p;
    p.jumpBuf = 0;
    p.air = true;
    p.vy = -JUMP_V * (this.c.run.power.speed === 'sneakers' ? 1.12 : 1);
    p.vx = want * JUMP_VX;
    p.kick = want !== 0;
    p.footing = p.y;
    p.y -= 0.01;
    sfx(this.c, 'jump');
  }
  /** Horizontal movement with walls, closed cars and shaft walls in the way. */
  private moveX(dx: number): void {
    const p = this.p;
    let nx = Math.max(WALL + 7, Math.min(LEVEL_W - WALL - 7, p.x + dx));
    const f = this.pFloor;
    SHAFTS.forEach((s, i) => {
      if (!serves(s, f)) return;
      const was = inColumn(i, p.x);
      const will = inColumn(i, nx, -4);
      const car = this.cars[i]!;
      if (!was && will && opening(car, f) === 'partial') {
        // A car is passing: its side is a wall until it is gone, unless it is already behind us.
        const toward = (s.x + SHAFT_W / 2 - p.x) * dx > 0;
        if (toward) nx = p.x;
      } else if (was && !inColumn(i, nx, 0)) {
        const aboveFloor = floorY(f) - p.y;
        const closed = p.ground === 'car' && !p.air && car.dir !== 0;
        const deep = p.air ? aboveFloor > 24 : p.ground === 'roof' && Math.abs(aboveFloor) > STEP_UP;
        if (closed || deep) nx = p.x;
      }
    });
    p.x = nx;
  }
  /** Finds the footing: stand, follow a car, land, or start to fall. */
  private settle(): void {
    const p = this.p;
    const col = SHAFTS.findIndex((s, i) => inColumn(i, p.x, 4) && p.y <= floorY(s.bottom) + STEP_UP && p.y >= floorY(s.top) - CEIL);
    const held = col >= 0 && this.awaiting(col);
    const g: Ground = held ? { y: floorY(this.pFloor), kind: 'grate', shaft: col } : groundBelow(this.cars, p.x, p.y);
    if (!p.air) {
      if (g.y - p.y > STEP_UP) {
        p.air = true;
        p.vx = 0;
        p.vy = 0;
        p.kick = false;
        p.duck = false;
        p.shaft = g.shaft;
        return;
      }
    } else {
      p.shaft = col;
      if (p.vy < 0 || p.y < g.y) return;
      const drop = g.y - p.footing;
      p.air = false;
      p.vx = 0;
      if (drop > SAFE_DROP) {
        p.y = g.y;
        p.ground = g.kind;
        return this.kill('fall');
      }
      if (p.vy > 2.4) sfx(this.c, 'thud');
      p.vy = 0;
    }
    p.y = p.footing = g.y;
    p.ground = g.kind;
    p.shaft = g.shaft;
    if (g.kind === 'floor' && !this.wetUnder(p.x, p.y) && openingAt(this.pFloor, p.x, -12) < 0 && p.mode === 'play') {
      p.safeX = p.x;
      p.safeFloor = this.pFloor;
    }
  }
  /** Up or Down: whatever stands here. Returns true when the press was used up. */
  private use(pressed: number): boolean {
    const p = this.p;
    const up = (pressed & BTN.UP) !== 0;
    const f = this.pFloor;
    if (this.inCar >= 0) return false;
    for (let i = 0; i < ESCALATORS.length; i++) {
      const e = ESCALATORS[i]!;
      const from = up ? e.bottomX : e.topX;
      if (f !== (up ? e.lower : e.upper) || Math.abs(p.x - from) > 12) continue;
      this.setMode('escalator');
      p.esc = i;
      p.escDir = up ? 1 : -1;
      p.x = from;
      p.duck = p.kick = false;
      p.face = Math.sign((up ? e.topX : e.bottomX) - from) as 1 | -1;
      return true;
    }
    if (up) {
      const store = STORES.find((s) => s.floor === f && Math.abs(p.x - doorX(s)) <= 11);
      if (store) {
        const state = this.c.run.stores.get(store.id);
        if (store.role === 'closed' || state?.cleared) {
          banner(this.c, store.role === 'closed' ? T.closed : T.soldOut);
          sfx(this.c, 'buzzer');
        } else {
          this.enterStore = store.id;
          this.doorOpen.set(store.id, 30);
          sfx(this.c, 'door');
        }
        return true;
      }
      const k = KIOSKS.findIndex((q) => q.floor === f && Math.abs(p.x - q.x) <= 12);
      if (k >= 0) {
        this.useKiosk(k);
        return true;
      }
      if (BOOTH.floor === f && Math.abs(p.x - BOOTH.x) <= 12) {
        this.setMode('booth');
        p.x = BOOTH.x;
        sfx(this.c, 'door');
        return true;
      }
      if (f === 5 && Math.abs(p.x - WAGON.x) <= WAGON.w / 2 + 6) {
        const left = PACKAGE_COUNT - this.c.run.packages;
        if (left > 0) {
          banner(this.c, T.packagesLeft(left));
          sfx(this.c, 'buzzer');
        } else if (!this.cleared) {
          this.cleared = true;
          sfx(this.c, 'engine');
          this.c.events.push({ t: 'levelClear' });
        }
        return true;
      }
    }
    this.tryCall();
    return false;
  }
  private useKiosk(k: number): void {
    const st = this.kiosks[k]!;
    if (st.cooldown > 0) {
      banner(this.c, T.kioskBusy);
      sfx(this.c, 'buzzer');
      return;
    }
    st.cooldown = KIOSK_COOLDOWN;
    this.kioskPanel = { t: 0, target: this.nearestPackageStore(), floor: this.pFloor };
    sfx(this.c, 'chime');
  }
  nearestPackageStore(): StoreId | null {
    const p = this.p;
    let best: StoreId | null = null;
    let bd = Infinity;
    for (const s of STORES) {
      if (s.role !== 'target' || this.c.run.stores.get(s.id)?.cleared) continue;
      const d = Math.abs(s.floor - this.pFloor) * 300 + Math.abs(doorX(s) - p.x);
      if (d < bd) {
        bd = d;
        best = s.id;
      }
    }
    return best;
  }
  private leaveBooth(): void {
    this.setMode('play');
    this.p.face = -1;
    sfx(this.c, 'door');
    if (this.c.run.photoTaken) return;
    this.c.run.photoTaken = true;
    this.c.run.inventory.push(PHOTO_STRIP);
    this.stripT = 200;
    sfx(this.c, 'camera');
  }
  private stepEscalator(): void {
    const p = this.p;
    const e = ESCALATORS[p.esc]!;
    const k = Math.min(1, p.t / 72);
    const [x0, x1, f0, f1] = p.escDir === 1 ? [e.bottomX, e.topX, e.lower, e.upper] : [e.topX, e.bottomX, e.upper, e.lower];
    p.x = x0 + (x1 - x0) * k;
    p.y = floorY(f0) + (floorY(f1) - floorY(f0)) * k;
    p.footing = p.y;
    p.walking = false;
    if (k < 1) return;
    p.air = false;
    this.setMode('play');
    this.settle();
  }
  private shoot(moving: boolean): void {
    const p = this.p;
    const { power } = this.c.run;
    const live = new Set(this.bullets.filter((b) => b.mine).map((b) => b.volley));
    if (moving || p.cooldown > 0 || live.size >= maxBullets(power)) return;
    p.cooldown = shotCooldown(power);
    p.shootT = 14;
    this.volley++;
    const y = p.y - (p.duck ? LOW_SHOT : HIGH_SHOT);
    for (const vy of power.weapon === 'spread' ? [-0.7, 0, 0.7] : [0])
      this.bullets.push({ x: p.x + p.face * 8, y, vx: p.face * BULLET_SPEED, vy, mine: true, volley: this.volley, floor: this.pFloor, t: 0 });
    sfx(this.c, 'shot');
    // Spies make up their mind once per burst, not once per bullet.
    if (this.volleyT <= 0) this.burst++;
    this.volleyT = 30;
    const cop = this.cop;
    const d = p.x - cop.x;
    if (cop.floor === this.pFloor && cop.chase === 0 && cop.calm === 0 && Math.abs(d) < 128 && Math.sign(d) === cop.dir) {
      cop.chase = COP_CHASE;
      this.say(cop.x, floorY(cop.floor) - 30, T.copStop);
      sfx(this.c, 'whistle');
    }
  }
  hurt(): void {
    const { run } = this.c;
    const p = this.p;
    if (p.mode === 'dying' || p.inv > 0 || run.power.cinna > 0 || p.mode === 'booth' || p.mode === 'zip' || p.mode === 'selfie' || p.mode === 'land') return;
    if (run.power.armor) {
      run.power.armor = false;
      p.inv = 60;
      sfx(this.c, 'hurt');
      return;
    }
    this.kill('shot');
  }
  /** Certain death: crushing and long falls ignore armour. */
  private kill(why: 'shot' | 'crush' | 'fall'): void {
    const p = this.p;
    if (p.mode === 'dying' || (why === 'crush' && p.inv > 0)) return;
    if (why !== 'shot') this.c.run.shake = 14;
    if (why === 'crush') sfx(this.c, 'crush');
    p.duck = p.kick = false;
    p.slide = 0;
    this.setMode('dying');
    sfx(this.c, 'death');
  }
  private stepDying(): void {
    if (this.p.t === DYING_T) this.died = true;
  }
  /** Back to the last safe spot, with a clean slate around it. */
  respawn(): void {
    const p = this.p;
    Object.assign(p, {
      x: p.safeX, y: floorY(p.safeFloor), footing: floorY(p.safeFloor), vx: 0, vy: 0, air: false, duck: false, kick: false, slide: 0,
      inv: INVULNERABLE, still: 0, ground: 'floor', shaft: -1, cooldown: 0, jumpBuf: 0,
    });
    this.setMode('play');
    this.died = false;
    this.clearThreats();
    this.camera(true);
  }
  clearThreats(): void {
    this.spies = [];
    this.bullets = [];
    this.bubbles = [];
    this.cop.chase = 0;
    this.cop.calm = 300;
    this.spawnT = Math.max(this.spawnT, 150);
  }
  /** Coming back out of a store. */
  returnFromStore(): void {
    this.clearThreats();
    this.enterStore = null;
    this.p.inv = 45;
    this.p.still = 0;
    this.p.shootT = 0;
  }

  // ----------------------------------------------------------------- spies
  private diff() {
    return difficulty(this.c.run.loop, this.c.run.blackFriday);
  }
  private cap(): number {
    return this.diff().maxSpies;
  }
  private liveSpies(): number {
    return this.spies.filter((s) => s.state !== 'dying').length;
  }
  addSpy(x: number, floor: number, dir: 1 | -1): Spy {
    const s: Spy = {
      id: this.nextId++, x, y: floorY(floor), dir, state: 'emerge', t: 0, age: 0, cd: 0, high: true, anim: 0, walking: false, wanderT: 90,
      goal: -1, volley: this.burst, ground: 'floor', shaft: -1, vy: 0, far: 0, crushed: false,
    };
    this.spies.push(s);
    return s;
  }
  private stepSpawns(): void {
    if (--this.spawnT > 0) return;
    const { rng, run } = this.c;
    const d = this.diff();
    if (this.liveSpies() >= d.maxSpies) {
      this.spawnT = 30;
      return;
    }
    const pf = this.pFloor;
    const doors = STORES.filter((s) => {
      if (s.role === 'closed' || run.stores.get(s.id)?.cleared || Math.abs(s.floor - pf) > 1) return false;
      const dx = Math.abs(doorX(s) - this.p.x);
      return dx >= 64 && dx <= 200;
    });
    const same = doors.filter((s) => s.floor === pf);
    const pool = same.length && rng.chance(0.65) ? same : doors;
    if (!pool.length) {
      this.spawnT = 30;
      return;
    }
    const door = rng.pick(pool);
    this.addSpy(doorX(door), door.floor, this.p.x < doorX(door) ? -1 : 1);
    this.doorOpen.set(door.id, 36);
    this.spawnT = Math.round((d.spawnEvery * (0.7 + rng.next() * 0.6)) / (run.alarm ? 1.4 : 1));
  }
  private stepSpies(): void {
    const p = this.p;
    const d = this.diff();
    const speed = d.spySpeed * (this.c.run.alarm ? ALARM_SPEED : 1);
    for (const s of this.spies) {
      s.t++;
      s.age++;
      if (s.cd > 0) s.cd--;
      s.walking = false;
      if (s.state === 'dying') continue;
      if (s.state === 'emerge') {
        if (s.t >= 26) this.spyState(s, 'walk');
        continue;
      }
      const g = groundBelow(this.cars, s.x, s.y);
      if (g.y - s.y > STEP_UP) {
        // The floor moved away (a car left without them): down they go.
        s.vy = Math.min(MAX_FALL, s.vy + GRAVITY);
        s.y = Math.min(g.y, s.y + s.vy);
        s.ground = 'floor';
        s.shaft = -1;
        if (s.y === g.y) this.killSpy(s, 'special');
        continue;
      }
      s.y = g.y;
      s.vy = 0;
      s.ground = g.kind;
      s.shaft = g.shaft;
      if (g.kind === 'car' && this.cars[g.shaft]!.dir !== 0) continue;
      this.think(s, speed, d.shootEvery);
      this.touch(s);
      const offFloor = Math.abs(floorAt(s.y) - this.pFloor) > 1 || Math.abs(s.x - p.x) > 300;
      s.far = offFloor ? s.far + 1 : 0;
    }
    this.spies = this.spies.filter((s) => (s.state === 'dying' ? s.t < 26 : s.far < 240));
  }
  private spyState(s: Spy, st: SpyState): void {
    s.state = st;
    s.t = 0;
  }
  private sees(s: Spy): boolean {
    return this.playerVisible && floorAt(s.y - STEP_UP) === this.pFloor && Math.abs(s.x - this.p.x) < SPY_SIGHT;
  }
  private think(s: Spy, speed: number, shootEvery: number): void {
    const { rng } = this.c;
    const p = this.p;
    const seen = this.sees(s);
    const dx = p.x - s.x;
    if (s.state === 'aim') {
      if (s.t < TELEGRAPH) return;
      this.bullets.push({
        x: s.x + s.dir * 9, y: s.y - (s.high ? HIGH_SHOT + 1 : LOW_SHOT), vx: s.dir * SPY_BULLET_SPEED, vy: 0, mine: false, volley: 0,
        floor: floorAt(s.y - STEP_UP), t: 0,
      });
      sfx(this.c, 'enemyShot');
      s.cd = Math.max(MIN_SHOOT, Math.round(shootEvery * (0.9 + rng.next() * 0.3))) - TELEGRAPH;
      return this.spyState(s, 'recoil');
    }
    if (s.state === 'recoil') {
      if (s.t > 14) this.spyState(s, 'walk');
      return;
    }
    if (s.state === 'duck') {
      if (s.t > 34) this.spyState(s, 'walk');
      return;
    }
    if (s.volley !== this.burst) {
      const b = this.bullets.find((q) => q.mine && q.floor === floorAt(s.y - STEP_UP) && (s.x - q.x) * q.vx > 0 && Math.abs(s.x - q.x) < 72);
      if (b) {
        s.volley = this.burst;
        if (rng.chance(SPY_DUCK_CHANCE)) return this.spyState(s, 'duck');
      }
    }
    if (seen) {
      s.dir = dx < 0 ? -1 : 1;
      if (s.age >= FIRST_SHOT - TELEGRAPH && s.cd <= 0 && Math.abs(dx) > 16) {
        s.high = rng.chance(0.5);
        return this.spyState(s, 'aim');
      }
      if (s.state === 'wait') this.spyState(s, 'walk');
      if (Math.abs(dx) > 40) this.spyWalk(s, s.dir * speed);
      return;
    }
    if (s.state === 'wait') {
      if (s.t > s.wanderT) {
        this.spyState(s, 'walk');
        s.goal = -1;
        s.wanderT = rng.range(60, 160);
        // Never idle inside a car: walk out so it can leave.
        if (rng.chance(0.5)) s.dir = -s.dir as 1 | -1;
      }
      return;
    }
    if (s.goal >= 0) {
      const gd = s.goal - s.x;
      if (Math.abs(gd) <= 2) {
        s.goal = -1;
        if (s.ground !== 'car') {
          s.wanderT = rng.range(120, 260);
          return this.spyState(s, 'wait');
        }
      } else {
        s.dir = gd < 0 ? -1 : 1;
        if (!this.spyWalk(s, s.dir * speed)) s.goal = -1;
        return;
      }
    }
    if (!this.spyWalk(s, s.dir * speed)) s.dir = -s.dir as 1 | -1;
    if (--s.wanderT <= 0 && s.ground !== 'car') {
      s.wanderT = rng.range(70, 200);
      const f = floorAt(s.y - STEP_UP);
      const near = SHAFTS.map((q, i) => ({ q, i })).filter(({ q, i }) =>
        serves(q, f) && Math.abs(q.x + 16 - s.x) < 140 && opening(this.cars[i]!, f) === 'grate');
      if (near.length && rng.chance(0.5)) s.goal = rng.pick(near).q.x + 16;
      else if (rng.chance(0.4)) s.dir = -s.dir as 1 | -1;
    }
  }
  /** One step, refusing walls, pits and passing cars. */
  private spyWalk(s: Spy, dx: number): boolean {
    const nx = s.x + dx;
    const f = floorAt(s.y - STEP_UP);
    if (nx < WALL + 10 || nx > LEVEL_W - WALL - 10) return false;
    const o = openingAt(f, nx, -3);
    if (o >= 0 && openingAt(f, s.x, 0) !== o) {
      const st = opening(this.cars[o]!, f);
      if (st === 'pit' || st === 'partial') return false;
    }
    s.x = this.wetUnder(s.x, s.y) ? s.x + Math.sign(dx) : nx;
    s.walking = true;
    s.anim++;
    return true;
  }
  private touch(s: Spy): void {
    const p = this.p;
    if (!this.playerVisible || Math.abs(p.y - s.y) > 20) return;
    const dx = Math.abs(p.x - s.x);
    if (p.kick && dx < 15) return this.killSpy(s, p.slide ? 'special' : 'spy');
    if (dx >= 10) return;
    if (this.c.run.power.cinna > 0) this.killSpy(s, 'spy');
    else if (p.inv === 0) this.hurt();
  }
  killSpy(s: Spy, how: 'spy' | 'special'): void {
    if (s.state === 'dying') return;
    const { rng } = this.c;
    this.spyState(s, 'dying');
    const pts = POINTS[how];
    addScore(this.c, pts);
    this.popups.push({ x: s.x, y: s.y - 26, text: String(pts), t: 0 });
    sfx(this.c, 'spyDown');
    if (rng.chance(0.35)) this.say(s.x, s.y - 30, rng.pick(LAST_WORDS));
    if (rng.chance(0.05)) this.drops.push({ x: s.x, y: s.y, id: rng.pick(rng.chance(0.5) ? FOODS : SHOP_POWERS), t: 0 });
  }
  say(x: number, y: number, text: string, dur = 100): void {
    this.bubbles.push({ x, y, text, t: 0, dur });
    if (this.bubbles.length > 3) this.bubbles.shift();
  }

  // ---------------------------------------------------------- other people
  private wetUnder(x: number, y: number): boolean {
    return Math.abs(y - floorY(JANITOR_FLOOR)) < 1 && this.wet.some((w) => x >= w.x && x < w.x + SLIP_W);
  }
  private stepPeople(): void {
    const p = this.p;
    const j = this.janitor;
    if (j.mopping > 0) {
      if (--j.mopping === 0) {
        const x = Math.max(JANITOR_RANGE[0], Math.min(JANITOR_RANGE[1] - SLIP_W, Math.round(j.x - SLIP_W / 2 + j.dir * 20)));
        this.wet.push({ x, t: 600 });
        j.t = this.c.rng.range(700, 1000);
      }
    } else {
      j.x += j.dir * 0.4;
      if (j.x < JANITOR_RANGE[0] || j.x > JANITOR_RANGE[1]) {
        j.x = Math.max(JANITOR_RANGE[0], Math.min(JANITOR_RANGE[1], j.x));
        j.dir = -j.dir as 1 | -1;
      }
      if (--j.t <= 0) j.mopping = 80;
    }
    for (const w of this.wet) w.t--;
    this.wet = this.wet.filter((w) => w.t > 0);

    for (const w of this.walkers) {
      w.anim++;
      if (w.hey > 0) w.hey--;
      w.x += w.dir * 1.2;
      if (w.x < w.x0 || w.x > w.x1) {
        w.x = Math.max(w.x0, Math.min(w.x1, w.x));
        w.dir = -w.dir as 1 | -1;
      }
      if (this.playerVisible && this.pFloor === WALKER_FLOOR && !p.air && Math.abs(p.y - floorY(WALKER_FLOOR)) < 1 && Math.abs(p.x - w.x) < 9) {
        const nx = p.x + w.dir * 1.2;
        // Never shoved into a shaft.
        if (nx > w.x0 - 6 && nx < w.x1 + 6) p.x = nx;
      }
    }

    const c = this.cop;
    c.anim++;
    if (c.calm > 0) c.calm--;
    if (c.ping > 0) c.ping--;
    if (c.chase > 0) {
      c.chase--;
      const same = this.pFloor === c.floor && (this.playerVisible || p.mode === 'booth');
      if (same && p.mode !== 'booth' && Math.abs(p.x - c.x) > 3) c.dir = p.x < c.x ? -1 : 1;
      this.copMove(c.dir * 1.2);
      if (p.mode === 'play' && same && Math.abs(p.x - c.x) < 11 && Math.abs(p.y - floorY(c.floor)) < 14 && p.inv === 0) {
        c.chase = 0;
        c.calm = 600;
        p.vx = 0;
        p.kick = false;
        p.slide = 0;
        this.setMode('frozen');
        addScore(this.c, POINTS.cop);
        banner(this.c, T.detained, 'item', 150);
        sfx(this.c, 'whistle');
      }
      if (c.chase === 0) {
        const seg = this.segments(c.floor).reduce((a, b) => (dist(b, c.x) < dist(a, c.x) ? b : a));
        [c.x0, c.x1] = seg;
      }
    } else {
      this.copMove(c.dir * 0.5);
      if (c.x <= c.x0) c.dir = 1;
      if (c.x >= c.x1) c.dir = -1;
    }
  }
  private copMove(dx: number): void {
    const c = this.cop;
    const nx = Math.max(WALL + 10, Math.min(LEVEL_W - WALL - 10, c.x + dx));
    const o = openingAt(c.floor, nx, -4);
    // Segways do not do pits, and he will not be caught under a car either.
    if (o >= 0 && openingAt(c.floor, c.x, -4) !== o && opening(this.cars[o]!, c.floor) !== 'here' && opening(this.cars[o]!, c.floor) !== 'grate') return;
    c.x = nx;
  }

  // --------------------------------------------------------------- bullets
  private stepBullets(): void {
    const p = this.p;
    const keep: Bullet[] = [];
    for (const b of this.bullets) {
      b.t++;
      // Two half steps: at 4 px per frame nothing slips through.
      let alive = true;
      for (let k = 0; k < 2 && alive; k++) {
        b.x += b.vx / 2;
        b.y += b.vy / 2;
        alive = !this.bulletHits(b);
      }
      if (!alive) continue;
      const off = b.mine ? b.x < this.camX - 8 || b.x > this.camX + SCREEN_W + 8 : Math.abs(b.x - p.x) > 280;
      if (!off) keep.push(b);
    }
    this.bullets = keep;
  }
  private bulletHits(b: Bullet): boolean {
    const p = this.p;
    const fy = floorY(b.floor);
    if (b.x < WALL || b.x > LEVEL_W - WALL || b.y > fy - 1 || (b.floor > 0 && b.y < fy - CEIL)) return true;
    const o = openingAt(b.floor, b.x, 0);
    if (o >= 0 && opening(this.cars[o]!, b.floor) === 'partial') return true;
    const c = this.cop;
    if (c.floor === b.floor && Math.abs(c.x - b.x) < 8 && b.y > fy - 26) {
      c.ping = 12;
      sfx(this.c, 'ping');
      return true;
    }
    if (b.floor === WALKER_FLOOR)
      for (const w of this.walkers)
        if (Math.abs(w.x - b.x) < 7) {
          if (b.mine) {
            addScore(this.c, POINTS.walker);
            this.popups.push({ x: w.x, y: fy - 28, text: String(POINTS.walker), t: 0 });
            this.say(w.x, fy - 30, T.hey, 70);
            w.hey = 40;
          }
          return true;
        }
    if (!b.mine) {
      if (!this.playerVisible || p.inv > 0) return false;
      const h = p.duck ? DUCK_H : STAND_H;
      if (Math.abs(b.x - p.x) < 6 && b.y > p.y - h && b.y < p.y) {
        this.hurt();
        return true;
      }
      return false;
    }
    for (const s of this.spies) {
      if (s.state === 'dying') continue;
      if (Math.abs(s.x - b.x) < 8 && b.y > s.y - (s.state === 'duck' ? 12 : 24) && b.y < s.y) {
        this.killSpy(s, 'spy');
        return true;
      }
    }
    for (const l of this.lamps) {
      if (l.state !== 'hang' || l.floor !== b.floor || Math.abs(l.x - b.x) > 6 || b.y > fy - 13) continue;
      l.state = 'fall';
      l.dir = b.vx < 0 ? -1 : 1;
      sfx(this.c, 'lampFall');
      return true;
    }
    for (let i = 0; i < FOUNTAINS.length; i++) {
      const f = FOUNTAINS[i]!;
      const st = this.fountains[i]!;
      if (f.floor !== b.floor || st.cooldown > 0 || Math.abs(f.x - b.x) > 12) continue;
      st.cooldown = FOUNTAIN_COOLDOWN;
      this.spray(f.x, fy);
      return true;
    }
    return false;
  }
  private spray(x: number, fy: number): void {
    const { rng } = this.c;
    const n = rng.range(3, 5);
    const gold = rng.chance(1 / 20) ? rng.int(n) : -1;
    for (let i = 0; i < n; i++)
      this.coins.push({ x, y: fy - 18, vx: (rng.next() - 0.5) * 2.4, vy: -2 - rng.next() * 1.4, gold: i === gold, t: 0, floorY: fy });
    sfx(this.c, 'coin');
  }

  // ---------------------------------------------------------------- lights
  private stepLamps(): void {
    for (const l of this.lamps) {
      if (l.state === 'hang' || l.state === 'gone') continue;
      const fy = floorY(l.floor);
      if (l.state === 'fall') {
        l.vy += 0.25;
        l.y += l.vy;
        this.lampHits(l, 10);
        if (l.y < fy) continue;
        l.y = fy;
        this.dark.push({ floor: l.floor, x0: Math.max(0, l.x - 72), x1: Math.min(LEVEL_W, l.x + 72), t: 120 });
        this.c.run.shake = 8;
        if (l.disco) {
          l.state = 'roll';
          l.vy = 0;
          sfx(this.c, 'thud');
        } else {
          l.state = 'gone';
          this.shatter(l);
        }
        continue;
      }
      const o = openingAt(l.floor, l.x, 6);
      const st = o >= 0 ? opening(this.cars[o]!, l.floor) : 'here';
      if (l.vy > 0 || st === 'pit') {
        l.vy += 0.25;
        l.y += l.vy;
        if (l.y > fy + 40) l.state = 'gone';
        continue;
      }
      l.x += l.dir * 2;
      this.lampHits(l, 11);
      if (st === 'partial' || l.x < WALL + 8 || l.x > LEVEL_W - WALL - 8) {
        l.state = 'gone';
        this.shatter(l);
      }
    }
  }
  private shatter(l: Lamp): void {
    this.shards.push({ x: l.x, y: l.y, t: 0, disco: l.disco });
    sfx(this.c, 'glass');
  }
  private lampHits(l: Lamp, r: number): void {
    const p = this.p;
    for (const s of this.spies)
      if (s.state !== 'dying' && floorAt(s.y - STEP_UP) === l.floor && Math.abs(s.x - l.x) < r && l.y > s.y - 22) this.killSpy(s, 'special');
    if (this.playerVisible && this.pFloor === l.floor && Math.abs(p.x - l.x) < r - 1 && l.y > p.y - 20 && p.y > l.y - 14) this.hurt();
  }

  // -------------------------------------------------------- everything else
  private stepThings(): void {
    const p = this.p;
    const near = (x: number, y: number): boolean => this.playerVisible && Math.abs(p.x - x) < 11 && y > p.y - 30 && y < p.y + 6;
    for (const q of this.coins) {
      q.t++;
      q.vy += 0.16;
      q.x = Math.max(WALL + 4, Math.min(LEVEL_W - WALL - 4, q.x + q.vx));
      q.y += q.vy;
      if (q.y > q.floorY - 3) {
        q.y = q.floorY - 3;
        q.vy *= -0.55;
        q.vx *= 0.75;
      }
      if (q.t > 12 && near(q.x, q.y)) {
        q.t = 9999;
        if (q.gold) addLife(this.c);
        else {
          addScore(this.c, POINTS.coin);
          this.popups.push({ x: q.x, y: q.y - 8, text: String(POINTS.coin), t: 0 });
          sfx(this.c, 'coin');
        }
      }
    }
    this.coins = this.coins.filter((q) => q.t < 480);
    for (const d of this.drops) {
      d.t++;
      if (d.t > 10 && near(d.x, d.y - 4)) {
        d.t = 9999;
        collectPower(this.c, d.id);
      }
    }
    this.drops = this.drops.filter((d) => d.t < 600);
    for (const d of this.dark) d.t--;
    this.dark = this.dark.filter((d) => d.t > 0);
    for (const f of this.fountains) if (f.cooldown > 0) f.cooldown--;
    for (const k of this.kiosks) if (k.cooldown > 0) k.cooldown--;
    if (this.kioskPanel && ++this.kioskPanel.t > 200) this.kioskPanel = null;
    if (this.stripT > 0) this.stripT--;
    for (const q of [...this.popups, ...this.bubbles, ...this.shards]) q.t++;
    this.popups = this.popups.filter((q) => q.t < 45);
    this.bubbles = this.bubbles.filter((q) => q.t < q.dur);
    this.shards = this.shards.filter((q) => q.t < 24);
    for (const [id, t] of this.doorOpen) {
      if (t <= 1) this.doorOpen.delete(id);
      else this.doorOpen.set(id, t - 1);
    }
  }
  private camera(snap: boolean): void {
    const p = this.p;
    const tx = Math.max(0, Math.min(LEVEL_W - SCREEN_W, p.x - SCREEN_W / 2));
    const ty = Math.max(0, Math.min(LEVEL_H - VIEW_H, p.y - 136));
    if (snap) {
      this.camX = tx;
      this.camY = ty;
      return;
    }
    this.camX += Math.max(-4, Math.min(4, tx - this.camX));
    this.camY += Math.max(-4, Math.min(4, (ty - this.camY) * 0.2));
    if (Math.abs(ty - this.camY) < 0.5) this.camY = ty;
  }
}
const dist = (seg: [number, number], x: number): number => (x < seg[0] ? seg[0] - x : x > seg[1] ? x - seg[1] : 0);
