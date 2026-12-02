/** Creating games, levels and store contents. */
import { Rng } from '../core/rng';
import { ARRIVAL_POSTS } from './copy';
import {
  COP_FLOORS, FOUNTAINS, JANITOR, LAMPS, DISCO_FLOOR, SHAFTS, STORES, WALKERS, ZIP_START, floorY, type StoreId,
} from './layout';
import { ROOM_TEMPLATES, parseRoom } from './rooms';
import { BASE, emptyPower } from './rules';
import { FOOD, NON_FOOD, type Content, type GameState, type LevelState, type PowerKind, type RoomPersist } from './types';

export function newGameState(seed: number): GameState {
  return {
    seed,
    rng: new Rng(seed),
    frame: 0,
    mode: 'splash',
    overlay: null,
    scene: 'mall',
    splashT: 0,
    title: { t: 0, keys: [], blackFriday: false, bfFlash: 0 },
    score: 0,
    hiScore: 0,
    lives: 3,
    continues: 3,
    loop: 1,
    blackFriday: false,
    extraLifeGiven: false,
    jokes: [],
    photo: false,
    eggDone: false,
    visited: [],
    power: emptyPower(),
    level: null,
    fade: null,
    fx: { bubbles: [], popups: [], banner: null, shake: 0, flash: 0, photoStrip: 0 },
    events: [],
    clear: null,
    cont: null,
    over: null,
  };
}

/** Reset per-game values (keeps hi-score and rng). */
export function startGame(g: GameState, blackFriday: boolean): void {
  g.mode = 'play';
  g.overlay = null;
  g.scene = 'mall';
  g.score = 0;
  g.lives = 3;
  g.continues = 3;
  g.loop = 1;
  g.blackFriday = blackFriday;
  g.extraLifeGiven = false;
  g.jokes = [];
  g.photo = false;
  g.eggDone = false;
  g.visited = [];
  g.power = emptyPower();
  g.clear = null;
  g.cont = null;
  g.over = null;
  g.fade = null;
  g.fx = { bubbles: [], popups: [], banner: null, shake: 0, flash: 0, photoStrip: 0 };
  g.level = newLevel(g.rng, g.loop, blackFriday);
}

function randomPower(rng: Rng, foodBias: number): PowerKind {
  if (rng.chance(foodBias)) return rng.pick(FOOD);
  if (rng.chance(0.06)) return 'oneup';
  return rng.pick(NON_FOOD.filter((k) => k !== 'oneup'));
}

/** Fill a store's fixtures: exactly one package per target store; power-up shops never trapped. */
export function makeRoomContents(rng: Rng, storeId: StoreId, blackFriday: boolean): RoomPersist {
  const store = STORES.find((s) => s.id === storeId)!;
  const tpl = ROOM_TEMPLATES[storeId];
  if (!tpl) throw new Error('no room for ' + storeId);
  const room = parseRoom(tpl);
  const n = room.fixtures.length;
  const contents: Content[] = [];
  const pkg = store.role === 'target' ? rng.int(0, n - 1) : -1;
  const foodBias = storeId === 'hotspy' ? 0.85 : 0.15;
  for (let i = 0; i < n; i++) {
    if (i === pkg) contents.push({ k: 'package' });
    else if (blackFriday) contents.push({ k: 'power', p: randomPower(rng, foodBias) });
    else if (store.role === 'powerup') contents.push(rng.chance(0.4) ? { k: 'power', p: randomPower(rng, foodBias) } : { k: 'nothing' });
    else {
      const r = rng.next();
      if (r < 0.16) contents.push({ k: 'power', p: randomPower(rng, foodBias) });
      else if (r < 0.32) contents.push({ k: 'trap' });
      else contents.push({ k: 'nothing' });
    }
  }
  return {
    opened: new Array(n).fill(false),
    contents,
    surprised: new Array(n).fill(false),
    toysReleased: new Array(n).fill(false),
  };
}

export function newLevel(rng: Rng, loop: number, blackFriday: boolean): LevelState {
  const rooms: LevelState['rooms'] = {};
  for (const s of STORES) if (s.role !== 'closed') rooms[s.id] = makeRoomContents(rng, s.id, blackFriday);
  const post = rng.pick(ARRIVAL_POSTS);
  const copFloor = rng.pick(COP_FLOORS);
  return {
    time: 0,
    packages: 0,
    cleared: {},
    rooms,
    player: {
      x: ZIP_START.x,
      y: ZIP_START.y + 30,
      vx: 0,
      vy: 0,
      support: null,
      car: -1,
      airborne: false,
      fallStartY: 0,
      slide: 0,
      mode: 'zip',
      face: 1,
      duck: false,
      kick: false,
      shootPose: 0,
      cooldown: 0,
      invuln: 0,
      t: 0,
      stillT: 0,
      esc: null,
      walkT: 0,
      deadReason: '',
    },
    cars: SHAFTS.map((shaft) => ({
      shaft,
      y: floorY(shaft.startFloor),
      dy: 0,
      dir: 0,
      target: null,
      moving: false,
      wait: shaft.auto ? 60 : 0,
      calledByPlayer: false,
      driven: false,
    })),
    spies: [],
    bullets: [],
    lamps: LAMPS.map((l) => ({ floor: l.floor, x: l.x, disco: l.floor === DISCO_FLOOR, state: 'hang', y: floorY(l.floor) - 30, vy: 0, dir: 0, t: 0 })),
    coins: [],
    pickups: [],
    wet: [],
    janitor: { x: (JANITOR.minX + JANITOR.maxX) / 2, dir: 1, mode: 'walk', t: 0, nextMop: 300 },
    walkers: WALKERS.map((w, i) => ({ x: w.startX, dir: i === 0 ? 1 : -1, floor: w.floor, minX: w.minX, maxX: w.maxX, hey: 0, walkT: 0 })),
    cop: { floor: copFloor, x: rng.int(440, 640), dir: rng.chance(0.5) ? 1 : -1, chase: 0, whistle: 0, cooldown: 0, walkT: 0 },
    darkness: [],
    fountainCd: FOUNTAINS.map(() => 0),
    alarm: false,
    spawnT: BASE.firstSpawn,
    paT: 30 * 60,
    lastPa: -1,
    kioskCd: 0,
    kioskPanel: null,
    boothT: 0,
    arrival: { phase: 'zip', t: 0, post },
    exitFired: false,
    safe: { x: 80, y: floorY(0) },
    room: null,
    nextId: 1,
    volley: 0,
    lockedMsgCd: 0,
    carBanner: 0,
  };
}
