import type { Button } from '../core/input';
import type { Rng } from '../core/rng';
import type { SpygramPost } from '../data/copy';
import type { ShaftId, StoreId } from '../data/mall';
import type { PowerupType } from '../data/powerups';
import type { Cell } from '../data/stores';

export type Scene = 'mall' | 'store';
export type Screen = 'title' | 'play' | 'levelclear' | 'continue' | 'gameover';
export type Overlay = 'map' | 'pause' | null;
export type Facing = 1 | -1;

export type SfxName =
  | 'shot' | 'enemyShot' | 'jump' | 'land' | 'ding' | 'crush' | 'lamp' | 'glass' | 'tick'
  | 'powerup' | 'hurt' | 'death' | 'door' | 'blip' | 'whistle' | 'ping' | 'coin'
  | 'zip' | 'thud' | 'chime' | 'smoke' | 'shriek' | 'buzzer' | 'pause' | 'beep' | 'splash'
  | 'extraLife' | 'shutter' | 'shutterClick' | 'konami';

export type JingleName = 'clear' | 'gameover' | 'itemget' | 'package';

export type FxKind =
  | 'muzzle' | 'puff' | 'smoke' | 'sparks' | 'glass' | 'coins' | 'flash' | 'splash' | 'ping' | 'dust' | 'confetti';

export type GameEvent =
  | { type: 'sfx'; name: SfxName }
  | { type: 'jingle'; name: JingleName }
  | { type: 'fx'; kind: FxKind; scene: Scene; x: number; y: number; z: number }
  | { type: 'shake'; amount: number }
  | { type: 'spyKilled'; cause: KillCause }
  | { type: 'death'; cause: DeathCause }
  | { type: 'levelClear' };

export type KillCause = 'shot' | 'crush' | 'lamp' | 'disco' | 'kick' | 'slide' | 'star';
export type DeathCause = 'bullet' | 'contact' | 'crush' | 'lamp' | 'disco' | 'fall' | 'bot';

// ---- player (persists across levels) ---------------------------------------

export interface PowerupState {
  weapon: { type: 'rapid' | 'spread'; frames: number } | null;
  speed: { type: 'sneakers' | 'juice'; frames: number } | null;
  armor: 'vest' | 'pretzel' | null;
  radar: boolean;
  /** Frames of Cinnabomb invincibility left. */
  star: number;
}

export interface Player {
  score: number;
  lives: number;
  continues: number;
  extraLifeGiven: boolean;
  powers: PowerupState;
  inventory: string[];
}

// ---- messages ---------------------------------------------------------------

export interface Banner {
  lines: readonly string[];
  frames: number;
  age: number;
  tone: 'info' | 'alarm' | 'good' | 'bad' | 'pa';
}

export type BubbleAnchor =
  | { kind: 'agent' }
  | { kind: 'spy'; id: number }
  | { kind: 'walker'; index: number }
  | { kind: 'cop' }
  | { kind: 'guard'; id: number }
  | { kind: 'point'; x: number; y: number; z: number };

export interface Bubble {
  scene: Scene;
  anchor: BubbleAnchor;
  text: string;
  frames: number;
  /** Frames to wait before it appears. */
  delay: number;
}

export interface Popup {
  scene: Scene;
  x: number;
  y: number;
  z: number;
  text: string;
  frames: number;
  age: number;
}

// ---- mall -------------------------------------------------------------------

export type AgentMode =
  | 'zip' | 'drop' | 'land' | 'selfie' | 'normal' | 'escalator' | 'booth' | 'frozen' | 'dying' | 'exit';

export interface Agent {
  mode: AgentMode;
  /** Frames spent in the current mode. */
  timer: number;
  x: number;
  /** Feet height. */
  y: number;
  vx: number;
  vy: number;
  facing: Facing;
  grounded: boolean;
  ducking: boolean;
  walking: boolean;
  /** Airborne jump that began with momentum: kills spies on contact. */
  kick: boolean;
  inCar: ShaftId | null;
  /** Height above the car floor while inside it. */
  carRel: number;
  onRoof: ShaftId | null;
  /** Height the current fall started from. */
  fallFrom: number | null;
  escalator: { id: string; t: number; dir: 1 | -1 } | null;
  slide: { dir: Facing; kick: boolean } | null;
  invuln: number;
  shootCooldown: number;
  shootPose: number;
  volley: number;
  volleyAge: number;
  /** Frames stood still within calling distance of an elevator. */
  waitFrames: number;
  /** Visual offset that eases out when a car picks the agent up. */
  lift: number;
}

export interface Car {
  id: ShaftId;
  y: number;
  moving: boolean;
  dir: -1 | 0 | 1;
  /** Floor this car has been summoned to. */
  call: number | null;
  /** Auto car: destination floor while travelling. */
  target: number | null;
  /** Auto car: frames left before it picks the next floor. */
  wait: number;
}

export type SpyState = 'emerge' | 'walk' | 'idle' | 'aim' | 'recover' | 'duck' | 'slide' | 'die';

export interface Spy {
  id: number;
  x: number;
  y: number;
  floor: number;
  facing: Facing;
  state: SpyState;
  timer: number;
  age: number;
  /** Frames until the next shot leaves the barrel. */
  shotIn: number;
  aimHigh: boolean;
  /** Last player volley this spy has already reacted to. */
  volleySeen: number;
  goal: number | null;
  goalWait: number;
  /** Set while waiting in a shaft opening. */
  waitingAt: ShaftId | null;
  inCar: ShaftId | null;
  farFrames: number;
  /** How the spy emerged. */
  from: 'door' | 'car';
  cause: KillCause | null;
}

export interface Bullet {
  id: number;
  owner: 'player' | 'spy';
  x: number;
  y: number;
  vx: number;
  vy: number;
  floor: number;
  life: number;
  volley: number;
}

export interface Item {
  id: number;
  type: PowerupType;
  x: number;
  y: number;
  floor: number;
  life: number;
}

export interface Coin {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  floor: number;
  gold: boolean;
  age: number;
}

export interface Lamp {
  x: number;
  floor: number;
  kind: 'lamp' | 'disco';
  state: 'hanging' | 'falling' | 'rolling' | 'gone';
  /** Height of the bottom of the shade above its floor. */
  h: number;
  vy: number;
  dir: Facing;
}

export interface Dark {
  x: number;
  floor: number;
  frames: number;
}

export interface Fountain {
  x: number;
  floor: number;
  cooldown: number;
  spray: number;
}

export interface Janitor {
  x: number;
  dir: Facing;
  state: 'walk' | 'mop';
  timer: number;
}

export interface Patch {
  x: number;
  frames: number;
}

export interface Walker {
  x: number;
  floor: number;
  dir: Facing;
  lo: number;
  hi: number;
  hey: number;
}

export interface Cop {
  x: number;
  floor: number;
  dir: Facing;
  lo: number;
  hi: number;
  chase: number;
  calm: number;
}

export interface MallState {
  agent: Agent;
  cars: Car[];
  spies: Spy[];
  bullets: Bullet[];
  items: Item[];
  coins: Coin[];
  lamps: Lamp[];
  dark: Dark[];
  fountains: Fountain[];
  kioskCooldown: number[];
  kioskPanel: { frames: number; store: StoreId | null } | null;
  janitor: Janitor;
  patch: Patch | null;
  walkers: Walker[];
  cop: Cop;
  spawnIn: number;
  nextId: number;
  volleyCount: number;
  safe: { x: number; floor: number };
  photo: number;
}

// ---- stores -----------------------------------------------------------------

export type Dir = 'up' | 'down' | 'left' | 'right';

export type FixtureKind = '1' | '2' | 'F' | 'Y';

export type Content =
  | { kind: 'package' }
  | { kind: 'powerup'; type: PowerupType }
  | { kind: 'trap' }
  | { kind: 'nothing' };

/** Per-level memory of one fixture: it survives leaving the store. */
export interface FixtureState {
  cell: Cell;
  kind: FixtureKind;
  opened: boolean;
  content: Content;
  fittingRolled: boolean;
  toysReleased: boolean;
}

export interface StoreProgress {
  cleared: boolean;
  fixtures: FixtureState[];
  /** Guard ids already defeated (kept only once no package remains inside). */
  fallen: number[];
}

export interface Guard {
  id: number;
  type: 'spy' | 'bot';
  x: number;
  z: number;
  dir: Dir;
  hp: number;
  state: 'idle' | 'move' | 'aim' | 'recover' | 'die';
  timer: number;
  shotIn: number;
  /** Tile being walked to. */
  next: Cell | null;
  stun: number;
  flash: number;
  /** Bot patrol ends; 'toTarget' flips between them. */
  beat: [Cell, Cell] | null;
  toTarget: boolean;
  /** A spy surprised in a fitting room. */
  surprised: boolean;
  /** Where the shot being aimed will leave from. */
  aim: { x: number; z: number } | null;
}

export interface StoreBullet {
  id: number;
  owner: 'player' | 'spy' | 'shoe';
  x: number;
  z: number;
  vx: number;
  vz: number;
  life: number;
}

export interface Toy {
  id: number;
  x: number;
  z: number;
  dir: Dir;
  life: number;
}

export interface StoreItem {
  id: number;
  type: PowerupType;
  x: number;
  z: number;
  life: number;
}

export interface Search {
  fixture: number;
  frames: number;
  total: number;
  dir: Dir;
}

export interface StoreAgent {
  x: number;
  z: number;
  dir: Dir;
  walking: boolean;
  mode: 'normal' | 'holding' | 'dying';
  timer: number;
  search: Search | null;
  stun: number;
  invuln: number;
  shootCooldown: number;
  shootPose: number;
  /** What is being held overhead. */
  holding: Content | { kind: 'joke'; item: string } | null;
  /** Down was held on the way in: ignore it until released. */
  latchDown: boolean;
}

export interface Cave {
  phase: 'talk' | 'offer' | 'got' | 'done';
  timer: number;
  item: string;
}

export interface StoreState {
  id: StoreId;
  agent: StoreAgent;
  guards: Guard[];
  bullets: StoreBullet[];
  toys: Toy[];
  items: StoreItem[];
  age: number;
  /** Guards hold fire while this counts down. */
  grace: number;
  /** Guards stand still (first-visit chatter). */
  hold: number;
  cave: Cave | null;
  booth: boolean;
  nextId: number;
  /** Smoke clouds left by traps. */
  smoke: Array<{ x: number; z: number; frames: number }>;
  volleyCount: number;
}

// ---- whole game -------------------------------------------------------------

export interface TitleState {
  t: number;
  history: Button[];
  blackFriday: boolean;
}

export interface Tally {
  packages: number;
  timeBonus: number;
  clearBonus: number;
  total: number;
}

export interface ClearState {
  phase: 'drive' | 'tally' | 'paper' | 'post';
  t: number;
  tally: Tally;
  headline: number;
  post: SpygramPost;
}

export interface Game {
  seed: number;
  rng: Rng;
  frame: number;
  screen: Screen;
  overlay: Overlay;
  scene: Scene;
  title: TitleState;
  player: Player;
  loop: number;
  blackFriday: boolean;
  mall: MallState;
  store: StoreState | null;
  stores: Record<string, StoreProgress>;
  /** Frames of play on this level (frozen by map, pause and continue). */
  levelFrames: number;
  alarm: boolean;
  paIn: number;
  lastPa: number;
  /** Scene change fade; the simulation waits while it covers the screen. */
  fade: { t: number } | null;
  banner: Banner | null;
  bannerQueue: Banner[];
  bubbles: Bubble[];
  popups: Popup[];
  /** Arrival selfie post currently showing. */
  selfie: SpygramPost | null;
  /** Once-per-game memories. */
  visited: Partial<Record<StoreId, boolean>>;
  eggDone: boolean;
  photoDone: boolean;
  continueT: number;
  overT: number;
  clear: ClearState | null;
  highScore: number;
  events: GameEvent[];
}
