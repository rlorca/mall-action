import type { Rng } from '../core/rng';
import type { Button } from '../core/input';
import type { SplashState } from '../splash/splash';
import type { GameEvent } from './events';
import type { Fx } from './fx';
import type { Powers, PowerKind } from './powerups';
import type { Post } from './copy';

export type StoreId =
  | 'forever12' | 'radioshock' | 'crookstone' | 'gamestonk' | 'kgbtoys' | 'blockbluster'
  | 'spenders' | 'sambaddy' | 'sharper' | 'hotspy' | 'circuitpity' | 'footlockpicker'
  | 'borderline';
export type ShaftId = 'A' | 'B' | 'C';
export type Dir4 = 'up' | 'down' | 'left' | 'right';

// ---------------------------------------------------------------- mall

export interface Car {
  id: ShaftId;
  /** World y of the car floor. */
  y: number;
  moving: boolean;
  dir: 1 | -1;
  target: number | null;
  /** Floor the player called the car to; arriving there picks them up. */
  calledTo: number | null;
  /** Idle frames of the automatic car. */
  wait: number;
}

export interface MallPlayer {
  x: number;
  /** Feet position. */
  y: number;
  floor: number;
  dir: 1 | -1;
  state: 'ground' | 'air' | 'escalator' | 'booth' | 'dying';
  vx: number;
  vy: number;
  duck: boolean;
  /** Airborne with momentum: a jump-kick. */
  kick: boolean;
  shootT: number;
  cooldown: number;
  walkT: number;
  /** Inside this elevator car. */
  car: ShaftId | null;
  /** Standing on this car's roof. */
  roof: ShaftId | null;
  /** Has actually ridden the car they are aboard (not just walked through it). */
  riding: boolean;
  /** Height the current fall or jump started from. */
  fallFrom: number;
  esc: { i: number; up: boolean; t: number } | null;
  boothT: number;
  invuln: number;
  /** Frames detained by the mall cop. */
  frozen: number;
  /** Direction of an uncontrollable wet-floor slide, 0 when dry. */
  slide: -1 | 0 | 1;
  deathT: number;
  deathCause: DeathCause | null;
  safe: { floor: number; x: number };
  /** Frames standing still next to an empty shaft (auto call). */
  stillT: number;
}

export type DeathCause = 'bullet' | 'touch' | 'crush' | 'lamp' | 'disco' | 'fall' | 'bot' | 'shoe';

export interface Spy {
  id: number;
  x: number;
  floor: number;
  dir: 1 | -1;
  state: 'emerge' | 'walk' | 'idle' | 'aim' | 'duck' | 'die';
  t: number;
  age: number;
  cool: number;
  aimHigh: boolean;
  volleySeen: number;
  /** Where a wandering spy is heading (a shaft opening), if any. */
  goal: number | null;
  goalT: number;
  slide: -1 | 0 | 1;
}

export interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  owner: 'player' | 'spy';
  volley: number;
}

export interface Lamp {
  floor: number;
  x: number;
  kind: 'lamp' | 'disco';
  state: 'hang' | 'fall' | 'roll' | 'sink' | 'gone';
  /** Bottom edge of the shade / ball. */
  y: number;
  vy: number;
  dir: 1 | -1;
}

export interface Janitor {
  x: number;
  dir: 1 | -1;
  mop: number;
  next: number;
}

export interface WetPatch {
  x: number;
  t: number;
}

export interface Walker {
  x: number;
  dir: 1 | -1;
  a: number;
  b: number;
  hey: number;
}

export interface Cop {
  x: number;
  floor: number;
  dir: 1 | -1;
  a: number;
  b: number;
  chase: number;
  cool: number;
}

export interface Coin {
  x: number;
  y: number;
  vx: number;
  vy: number;
  floor: number;
  gold: boolean;
  t: number;
}

export interface Drop {
  x: number;
  y: number;
  vy: number;
  floor: number;
  kind: PowerKind;
  t: number;
}

export interface DarkSection {
  floor: number;
  x0: number;
  x1: number;
  t: number;
}

export interface Arrival {
  phase: 'zip' | 'drop' | 'land' | 'flash' | 'selfie';
  t: number;
  post: Post;
  vy: number;
}

export interface Level {
  /** Frames of play since the agent got control (mall and stores). */
  t: number;
  packages: number;
  cleared: Partial<Record<StoreId, boolean>>;
  rooms: Partial<Record<StoreId, Room>>;
  player: MallPlayer;
  cars: Record<ShaftId, Car>;
  spies: Spy[];
  bullets: Bullet[];
  lamps: Lamp[];
  janitor: Janitor;
  wet: WetPatch[];
  walkers: Walker[];
  cop: Cop;
  coins: Coin[];
  drops: Drop[];
  fountainCool: number[];
  kioskCool: number[];
  kiosk: { t: number; store: StoreId | null } | null;
  /** Photo strip pop-up timer. */
  photo: number;
  spawnT: number;
  alarm: boolean;
  paT: number;
  paLast: number;
  arrival: Arrival | null;
  dark: DarkSection[];
  cam: { x: number; y: number };
  nextId: number;
  volley: number;
  /** Set the moment the level is won, so it can only happen once. */
  exited: boolean;
}

// ---------------------------------------------------------------- stores

export type FixtureType = 'primary' | 'secondary' | 'fitting' | 'toyshelf';

export type Content =
  | { type: 'package' }
  | { type: 'power'; kind: PowerKind }
  | { type: 'trap' }
  | { type: 'nothing' };

export interface Fixture {
  tx: number;
  ty: number;
  type: FixtureType;
  content: Content;
  opened: boolean;
  /** A fitting room's spy has already burst out. */
  revealed: boolean;
  /** A toy shelf has already released its toys. */
  released: boolean;
}

export interface Room {
  id: StoreId;
  fixtures: Fixture[];
  /** Guards that stay dead (power-up shops). */
  dead: boolean[];
}

export interface Guard {
  id: number;
  /** Index in the room template, -1 for a fitting-room spy. */
  index: number;
  kind: 'spy' | 'bot';
  x: number;
  y: number;
  dir: Dir4;
  tx: number;
  ty: number;
  axis: 'h' | 'v';
  hp: number;
  state: 'walk' | 'aim' | 'die' | 'change';
  t: number;
  cool: number;
  stun: number;
  grace: number;
  flash: number;
}

export interface StoreBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  owner: 'player' | 'guard';
  shoe: boolean;
}

export interface Toy {
  x: number;
  y: number;
  dir: Dir4;
  t: number;
}

export interface Egg {
  phase: 'type' | 'wait' | 'hold' | 'gone';
  t: number;
  chars: number;
  item: string;
}

export interface Hold {
  t: number;
  icon: PowerKind | 'package' | 'joke';
  label: string;
}

export interface StoreSession {
  id: StoreId;
  x: number;
  y: number;
  dir: Dir4;
  walkT: number;
  shootT: number;
  cooldown: number;
  search: { i: number; t: number; dur: number; dir: Dir4 } | null;
  stun: number;
  hold: Hold | null;
  guards: Guard[];
  bullets: StoreBullet[];
  toys: Toy[];
  egg: Egg | null;
  intro: number;
  booth: boolean;
  invuln: number;
  death: number;
  cam: { x: number; y: number };
  nextId: number;
}

// ---------------------------------------------------------------- game

export interface Run {
  score: number;
  lives: number;
  continues: number;
  loop: number;
  blackFriday: boolean;
  extraAwarded: boolean;
  powers: Powers;
  inventory: string[];
  photoStrip: boolean;
  visited: Partial<Record<StoreId, boolean>>;
  eggSeen: boolean;
}

export type Scene = 'splash' | 'title' | 'mall' | 'store' | 'clear' | 'continue' | 'gameover';

export type Transition =
  | { type: 'startRun' }
  | { type: 'enterStore'; store: StoreId }
  | { type: 'exitStore' }
  | { type: 'toTitle' }
  | { type: 'nextLoop' }
  | { type: 'toClear' };

export interface ClearState {
  phase: 'tally' | 'paper' | 'post';
  t: number;
  packages: number;
  timeBonus: number;
  clearBonus: number;
  headline: readonly string[];
  post: Post;
  seconds: number;
}

export interface ContinueState {
  t: number;
  from: 'mall' | 'store';
}

export interface OverState {
  phase: 'closing' | 'final';
  t: number;
}

export interface TitleState {
  t: number;
  konami: Button[];
  blackFriday: boolean;
  secretT: number;
}

export interface Game {
  seed: number;
  rng: Rng;
  frame: number;
  scene: Scene;
  overlay: 'map' | 'pause' | null;
  overlayT: number;
  fade: { t: number; to: Transition } | null;
  splash: SplashState;
  title: TitleState;
  run: Run | null;
  level: Level | null;
  store: StoreSession | null;
  clear: ClearState | null;
  cont: ContinueState | null;
  over: OverState | null;
  hiScore: number;
  fx: Fx;
  events: GameEvent[];
}
