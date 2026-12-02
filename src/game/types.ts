/** All game-rule state. Plain data (plus the Rng), no DOM, no rendering. */
import type { Rng } from '../core/rng';
import type { StoreId, ShaftDef } from './layout';
import type { JokeItemId, SpyPost } from './copy';

export type SfxId =
  | 'shot' | 'enemyShot' | 'jump' | 'kick' | 'ding' | 'crush' | 'lampFall' | 'glass' | 'searchTick'
  | 'fanfare' | 'powerup' | 'oneup' | 'hurt' | 'death' | 'door' | 'blip' | 'whistle' | 'ping' | 'coin'
  | 'slide' | 'zip' | 'thud' | 'camera' | 'chime' | 'smoke' | 'shriek' | 'buzzer' | 'pause' | 'beep' | 'alarm' | 'trap';
export type JingleId = 'levelclear' | 'gameover' | 'itemget' | 'flickersoft';

/** Events emitted by one simulation step; the shell turns them into sound. */
export type GameEvent = { t: 'sfx'; id: SfxId } | { t: 'jingle'; id: JingleId };

export type PowerKind = 'rapid' | 'spread' | 'armor' | 'sneakers' | 'radar' | 'oneup' | 'cinnabomb' | 'juli' | 'pretzel';
export const FOOD: readonly PowerKind[] = ['cinnabomb', 'juli', 'pretzel'];
export const NON_FOOD: readonly PowerKind[] = ['rapid', 'spread', 'armor', 'sneakers', 'radar', 'oneup'];

export interface PowerState {
  weapon: { kind: 'rapid' | 'spread'; t: number; max: number } | null;
  speed: { kind: 'sneakers' | 'juli'; t: number; max: number } | null;
  armor: boolean;
  radar: boolean;
  /** Cinnabomb frames remaining */
  invincible: number;
  invincibleMax: number;
}

export type Scene = 'mall' | 'store';

// ---------------- fx (pure presentation state produced by rules) ----------------
export interface Bubble {
  text: string;
  scene: Scene;
  x: number;
  y: number;
  t: number;
  /** follow an actor: mall spy id / room guard id */
  follow?: number;
}
export interface Popup {
  text: string;
  scene: Scene;
  x: number;
  y: number;
  t: number;
  color?: number;
}
export interface Banner {
  lines: readonly string[];
  t: number;
  kind: 'info' | 'pa' | 'alarm' | 'floor' | 'item';
  /** optional sprite shown next to the text */
  icon?: string;
}
export interface Fx {
  bubbles: Bubble[];
  popups: Popup[];
  banner: Banner | null;
  shake: number;
  /** full-screen white flash frames (camera) */
  flash: number;
  /** "CRT ON" etc. are shell-level, not here */
  photoStrip: number;
}

// ---------------- mall actors ----------------
export type SupportKind = 'floor' | 'grate' | 'carFloor' | 'carRoof' | null;

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** support we stood on at the end of last step */
  support: SupportKind;
  /** index into level.cars when support is car-based */
  car: number;
  airborne: boolean;
  fallStartY: number;
  /** sliding on a wet patch: direction, 0 = not sliding */
  slide: number;
}

export type PlayerMode = 'normal' | 'escalator' | 'dead' | 'hidden' | 'zip' | 'drop' | 'crouch' | 'selfie' | 'frozen' | 'door';

export interface MallPlayer extends Body {
  mode: PlayerMode;
  face: 1 | -1;
  duck: boolean;
  kick: boolean;
  shootPose: number;
  cooldown: number;
  invuln: number;
  t: number;
  stillT: number;
  esc: { id: number; up: boolean; t: number } | null;
  walkT: number;
  deadReason: string;
}

export type SpyMode = 'emerge' | 'walk' | 'aim' | 'recover' | 'duck' | 'dead' | 'wait';
export interface MallSpy extends Body {
  id: number;
  mode: SpyMode;
  face: 1 | -1;
  t: number;
  age: number;
  aimLow: boolean;
  shootCd: number;
  targetX: number;
  waitShaft: boolean;
  lastVolley: number;
  walkT: number;
  /** how it died, for the animation */
  deathKind?: 'shot' | 'crush' | 'flat';
}

export interface Car {
  shaft: ShaftDef;
  y: number;
  dy: number;
  /** current travel direction (-1 up, 1 down, 0 idle) */
  dir: -1 | 0 | 1;
  /** floor index it is heading to (null = free / manual) */
  target: number | null;
  moving: boolean;
  /** frames the auto car has been waiting */
  wait: number;
  calledByPlayer: boolean;
  /** driven manually this step */
  driven: boolean;
}

export interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  y0: number;
  owner: 'player' | 'enemy';
  volley: number;
  dist: number;
}

export interface Lamp {
  floor: number;
  x: number;
  disco: boolean;
  state: 'hang' | 'fall' | 'roll' | 'gone';
  y: number;
  vy: number;
  dir: number;
  t: number;
}

export interface Coin {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gold: boolean;
  t: number;
  floorY: number;
}

export interface Pickup {
  x: number;
  y: number;
  kind: PowerKind;
  t: number;
}

export interface WetPatch {
  floor: number;
  x0: number;
  x1: number;
  t: number;
}

export interface Janitor {
  x: number;
  dir: 1 | -1;
  mode: 'walk' | 'mop';
  t: number;
  nextMop: number;
}

export interface Walker {
  x: number;
  dir: 1 | -1;
  floor: number;
  minX: number;
  maxX: number;
  hey: number;
  walkT: number;
}

export interface Cop {
  floor: number;
  x: number;
  dir: 1 | -1;
  chase: number;
  whistle: number;
  cooldown: number;
  walkT: number;
}

export interface Darkness {
  floor: number;
  x: number;
  t: number;
}

// ---------------- stores ----------------
export type Content = { k: 'package' } | { k: 'power'; p: PowerKind } | { k: 'trap' } | { k: 'nothing' };

export interface RoomPersist {
  opened: boolean[];
  contents: Content[];
  surprised: boolean[];
  toysReleased: boolean[];
}

export type Dir4 = 'up' | 'down' | 'left' | 'right';

export interface Guard {
  id: number;
  kind: 'spy' | 'bot';
  x: number;
  y: number;
  dir: Dir4;
  /** moving toward this tile centre */
  tx: number;
  ty: number;
  hp: number;
  aim: number;
  cd: number;
  stun: number;
  dead: number;
  hit: number;
  undies: number;
  walkT: number;
}

export interface Toy {
  x: number;
  y: number;
  dir: Dir4;
  t: number;
}

export interface RoomBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  owner: 'player' | 'enemy' | 'shoe';
  dist: number;
}

export interface RoomPlayer {
  x: number;
  y: number;
  face: Dir4;
  moving: boolean;
  walkT: number;
  search: { fixture: number; t: number; dur: number } | null;
  stun: number;
  hold: { sprite: string; t: number } | null;
  invuln: number;
  cooldown: number;
  dead: number;
  lastDir: Dir4 | null;
}

export interface Fixture {
  tx: number;
  ty: number;
  kind: 'F' | 'R' | 'T';
}

export interface Puff {
  x: number;
  y: number;
  t: number;
  big: boolean;
}

export interface CaveState {
  phase: 'type' | 'item' | 'got' | 'done';
  t: number;
  item: JokeItemId;
  clerk: boolean;
}

export interface RoomState {
  storeId: StoreId;
  w: number;
  h: number;
  grid: string[];
  fixtures: Fixture[];
  player: RoomPlayer;
  guards: Guard[];
  bullets: RoomBullet[];
  toys: Toy[];
  puffs: Puff[];
  grace: number;
  /** first-visit dialogue: frames remaining (guards hold still) */
  talk: number;
  booth: boolean;
  cave: CaveState | null;
  exiting: boolean;
  t: number;
  nextGuardId: number;
}

// ---------------- level & game ----------------
export interface Arrival {
  phase: 'zip' | 'drop' | 'crouch' | 'selfie' | 'done';
  t: number;
  post: SpyPost;
}

export interface LevelState {
  time: number;
  packages: number;
  cleared: Partial<Record<StoreId, boolean>>;
  rooms: Partial<Record<StoreId, RoomPersist>>;
  player: MallPlayer;
  cars: Car[];
  spies: MallSpy[];
  bullets: Bullet[];
  lamps: Lamp[];
  coins: Coin[];
  pickups: Pickup[];
  wet: WetPatch[];
  janitor: Janitor;
  walkers: Walker[];
  cop: Cop;
  darkness: Darkness[];
  fountainCd: number[];
  alarm: boolean;
  spawnT: number;
  paT: number;
  lastPa: number;
  kioskCd: number;
  kioskPanel: { t: number; store: StoreId | null } | null;
  boothT: number;
  arrival: Arrival;
  exitFired: boolean;
  safe: { x: number; y: number };
  room: RoomState | null;
  nextId: number;
  volley: number;
  lockedMsgCd: number;
  carBanner: number;
}

export type Mode = 'splash' | 'title' | 'play' | 'levelclear' | 'continue' | 'gameover';

export interface Fade {
  t: number;
  dur: number;
  action: 'enterStore' | 'exitStore' | 'levelClear' | 'none';
  store?: StoreId;
  done: boolean;
}

export interface LevelClearState {
  phase: 'drive' | 'news' | 'post';
  t: number;
  timeBonus: number;
  headline: readonly string[];
  post: SpyPost;
  applied: boolean;
}

export interface GameState {
  seed: number;
  rng: Rng;
  frame: number;
  mode: Mode;
  overlay: 'map' | 'pause' | null;
  scene: Scene;
  splashT: number;
  title: { t: number; keys: number[]; blackFriday: boolean; bfFlash: number };
  score: number;
  hiScore: number;
  lives: number;
  continues: number;
  loop: number;
  blackFriday: boolean;
  extraLifeGiven: boolean;
  jokes: JokeItemId[];
  photo: boolean;
  eggDone: boolean;
  visited: StoreId[];
  power: PowerState;
  level: LevelState | null;
  fade: Fade | null;
  fx: Fx;
  events: GameEvent[];
  clear: LevelClearState | null;
  cont: { t: number; n: number } | null;
  over: { t: number; phase: 'closing' | 'final' } | null;
}
