// A store from above: a lit 3D room, Zelda-style. Built from the same template
// the rules use for collision, so what you see is what blocks you.
import * as THREE from 'three';
import { HUD_H, PROMPT_H, UI_H, UI_W } from '../core/constants';
import { storefront } from '../data/mall';
import { searchTarget } from '../rules/store/agent';
import { roomOf } from '../rules/store/store';
import type { Content, Dir, Game, Guard, StoreAgent, StoreState } from '../rules/types';
import type { Room } from '../rules/store/room';
import { addLights, bake, ball, box, contactShadow, cylinder, glow, group, mat, pivot, ring, rotated, textPlane, torus } from './kit';
import { flashMaterials, ownMaterials } from './mallView';
import { applyBotPose, applyPose, buildBot, buildCharacter, type BotRig, type Pose, type Rig } from './models/characters';
import {
  buildCounter, buildDecor, buildDemoTv, buildFixture, buildListeningBooth, buildPillar, THEME_STYLES,
  type ThemeStyle,
} from './models/fixtures';
import { buildBullet, buildItem } from './models/props';
import { SIGN_COLOURS } from './models/storefront';
import { C } from './palette';
import { aimCamera, type View3D, type ViewRect } from './view';

export const STORE_PITCH = (50 * Math.PI) / 180;
export const STORE_RECT: ViewRect = { x: 0, y: HUD_H, w: UI_W, h: UI_H - HUD_H - PROMPT_H };
const BACK_WALL = 1.9;
const MAX_VIEW_W = 18;
const MAX_DEPTH = 12;

export interface Framing {
  x: number;
  z: number;
  viewW: number;
  viewH: number;
}

/**
 * Frame the whole floor of a room that fits one screen; larger rooms keep a
 * fixed scale and follow the agent.
 */
export function storeFraming(w: number, d: number, aspect: number, agentX: number, agentZ: number): Framing {
  const s = Math.sin(STORE_PITCH);
  const c = Math.cos(STORE_PITCH);
  const top = BACK_WALL * c + 0.35 * s;
  const fitW = (depth: number): number => Math.max(Math.min(w, MAX_VIEW_W - 1) + 1, (top + (depth + 0.35) * s) * aspect);
  const viewW = fitW(Math.min(d, MAX_DEPTH));
  const viewH = viewW / aspect;
  const fitsW = w + 1 <= viewW + 1e-6;
  const fitsD = top + (d + 0.35) * s <= viewH + 1e-6;
  const x = fitsW ? w / 2 : Math.max(viewW / 2 - 0.5, Math.min(w + 0.5 - viewW / 2, agentX));
  // Screen-up coordinate of a floor point at depth z is -z * sin(pitch).
  const lowest = -(d + 0.35) * s + viewH / 2;
  const highest = top - viewH / 2;
  const u = fitsD ? (top - (d + 0.35) * s) / 2 : Math.max(lowest, Math.min(highest, -agentZ * s));
  return { x, z: -u / s, viewW, viewH };
}

export const DIR_YAW: Record<Dir, number> = { down: 0, up: Math.PI, right: Math.PI / 2, left: -Math.PI / 2 };

export function storeAgentPose(a: StoreAgent): { pose: Pose; t: number } {
  if (a.mode === 'dying') return { pose: 'die', t: a.timer };
  if (a.holding) return { pose: 'hold', t: a.timer };
  if (a.search) return { pose: 'search', t: a.search.frames };
  if (a.stun > 0) return { pose: 'stun', t: a.stun };
  if (a.shootPose > 0) return { pose: 'aim', t: a.timer };
  if (a.walking) return { pose: 'walk', t: a.timer };
  return { pose: 'idle', t: a.timer };
}

export function guardPose(g: Guard): { pose: Pose; t: number } {
  if (g.state === 'die') return { pose: 'die', t: g.timer * 1.4 };
  if (g.stun > 0) return { pose: 'stun', t: g.stun };
  if (g.state === 'aim' || g.state === 'recover') return { pose: 'aim', t: g.timer };
  if (g.state === 'move') return { pose: 'walk', t: g.timer + g.id * 9 };
  return { pose: 'idle', t: g.timer + g.id * 31 };
}

/** Something held overhead or waiting on the pedestal. */
function prize(content: Content | { kind: 'joke'; item: string }): THREE.Group {
  if (content.kind === 'package') {
    return group('package', box(0.5, 0.36, 0.4, C.tan), box(0.52, 0.38, 0.09, C.red), box(0.09, 0.38, 0.42, C.red),
      ball(0.08, C.red, -0.08, 0.23, 0), ball(0.08, C.red, 0.08, 0.23, 0));
  }
  if (content.kind === 'powerup') return buildItem(content.type);
  if (content.kind === 'joke') {
    const i = content.item;
    if (i.startsWith('PET')) return group('rock', ball(0.22, C.steel), box(0.07, 0.07, 0.02, C.white, -0.07, 0.07, 0.2),
      box(0.07, 0.07, 0.02, C.white, 0.07, 0.07, 0.2), box(0.03, 0.03, 0.02, C.black, -0.07, 0.07, 0.22), box(0.03, 0.03, 0.02, C.black, 0.07, 0.07, 0.22));
    if (i.startsWith('MOOD')) return group('ring', rotated(torus(0.17, 0.05, C.gold), 0.4, 0.2, 0), ball(0.09, glow(C.purple), 0, 0.2, 0.05));
    if (i.startsWith('1 SHARE')) return group('share', box(0.5, 0.34, 0.03, C.cream), textPlane(['1 SHARE', '-99%'], 0.44, 0.28, { color: C.red }).translateZ(0.03));
    if (i.startsWith('PRE')) return group('guide', box(0.34, 0.46, 0.09, C.green), box(0.28, 0.08, 0.01, C.white, 0, 0.1, 0.055), box(0.03, 0.46, 0.1, C.walnut, -0.17, 0, 0));
    return group('coupon', box(0.54, 0.28, 0.03, C.yellow), textPlane('50% OFF', 0.46, 0.2, { color: C.maroon }).translateZ(0.03));
  }
  return group('nothing');
}

function toyModel(): THREE.Group {
  const key = pivot('key', 0, 0.22, -0.17, box(0.2, 0.05, 0.03, C.gold, 0, 0, -0.04), box(0.04, 0.04, 0.1, C.gold));
  return group('toy', box(0.24, 0.22, 0.24, C.cyan, 0, 0.22, 0), box(0.18, 0.14, 0.18, C.silver, 0, 0.42, 0),
    box(0.04, 0.04, 0.02, glow(C.red), -0.045, 0.43, 0.1), box(0.04, 0.04, 0.02, glow(C.red), 0.045, 0.43, 0.1),
    box(0.08, 0.12, 0.16, C.red, -0.08, 0.06, 0), box(0.08, 0.12, 0.16, C.red, 0.08, 0.06, 0), key);
}

const shoeModel = (): THREE.Group => group('shoe', box(0.3, 0.07, 0.16, C.white), box(0.22, 0.13, 0.15, C.red, -0.04, 0.09, 0));

interface FixtureModel {
  closed: THREE.Group;
  opened: THREE.Group;
  materials: THREE.Material[];
  x: number;
  z: number;
  height: number;
  fade: number;
}

type GuardActor = { shadow: THREE.Mesh } & ({ kind: 'spy'; rig: Rig } | { kind: 'bot'; rig: BotRig });

/** Give a model its own materials so it can fade without affecting others. */
function privateMaterials(root: THREE.Object3D, into: THREE.Material[]): void {
  const copies = new Map<THREE.Material, THREE.Material>();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const source = o.material as THREE.Material;
    let copy = copies.get(source);
    if (!copy) {
      copy = source.clone();
      copy.userData = { opacity: source.opacity, transparent: source.transparent, depthWrite: source.depthWrite };
      copies.set(source, copy);
      into.push(copy);
    }
    o.material = copy;
  });
}

export class StoreView {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.OrthographicCamera();
  rect: ViewRect = STORE_RECT;
  private built: StoreState | null = null;
  private room: Room | null = null;
  private props = new THREE.Group();
  private fixtures: FixtureModel[] = [];
  private guards = new Map<number, GuardActor>();
  private moving = new Map<string, THREE.Group>();
  private agent = buildCharacter('agent');
  private agentShadow = contactShadow();
  private agentMaterials = ownMaterials(this.agent);
  private agentEmissive = this.agentMaterials.map((m) => m.emissive.clone());
  private lights: { sky: THREE.HemisphereLight; sun: THREE.DirectionalLight };
  private screens: THREE.Mesh[] = [];
  private clerk = buildCharacter('clerk');
  private pedestal = group('pedestal', box(0.8, 0.12, 0.8, C.walnut, 0, 0.06, 0), box(0.6, 0.1, 0.6, C.gold, 0, 0.16, 0));
  private offered: THREE.Group | null = null;
  private held: { key: string; model: THREE.Group } | null = null;
  private radar: THREE.Mesh[] = [];
  private pointer: THREE.Group;
  private readonly frameTop = group('target-frame');

  constructor() {
    this.scene.background = new THREE.Color(C.black);
    this.lights = addLights(this.scene);
    this.scene.add(this.props, this.agent.root, this.agentShadow, this.clerk.root, this.pedestal);
    // A bold arrow over whatever a tap of B would search.
    this.pointer = group('pointer', cylinder(0.26, 0.001, 0.36, glow(C.yellow), 0, 0, 0, 4),
      cylinder(0.27, 0.27, 0.06, glow(C.white), 0, 0.21, 0, 4), box(0.14, 0.2, 0.14, glow(C.yellow), 0, 0.33, 0));
    this.scene.add(this.pointer);
    // A bright frame round the target, which shows even when it is faded.
    for (const side of [-1, 1]) {
      this.frameTop.add(box(1.02, 0.05, 0.07, glow(C.blue), 0, 0, side * 0.5), box(0.07, 0.05, 1.02, glow(C.blue), side * 0.5, 0, 0));
    }
    this.scene.add(this.frameTop);
    for (let i = 0; i < 3; i++) {
      const mark = textPlane('!', 0.5, 0.6, { color: C.yellow, background: C.maroon, pad: 2 });
      mark.rotation.x = -STORE_PITCH;
      mark.visible = false;
      this.radar.push(mark);
      this.scene.add(mark);
    }
  }

  private clear(): void {
    // Merged room geometry and per-fixture materials belong to one visit.
    this.props.traverse((o) => {
      if (o instanceof THREE.Mesh && o.userData.baked) o.geometry.dispose();
    });
    for (const f of this.fixtures) for (const m of f.materials) m.dispose();
    this.scene.remove(this.props);
    this.props = new THREE.Group();
    this.scene.add(this.props);
    this.fixtures = [];
    this.screens = [];
    for (const g of this.guards.values()) this.scene.remove(g.rig.root, g.shadow);
    this.guards.clear();
    for (const m of this.moving.values()) this.scene.remove(m);
    this.moving.clear();
    if (this.offered) this.scene.remove(this.offered);
    this.offered = null;
    if (this.held) this.scene.remove(this.held.model);
    this.held = null;
  }

  private buildRoomShell(room: Room, style: ThemeStyle, id: Parameters<typeof storefront>[0]): void {
    const shell = group('shell');
    const { w, d } = room;
    shell.add(box(w + 8, 0.1, d + 8, C.ink, w / 2, -0.12, d / 2));
    for (let r = 0; r < d; r++) {
      for (let c = 0; c < w; c++) {
        const [a, b] = style.floor;
        const x = c + 0.5;
        const z = r + 0.5;
        const alt = style.pattern === 'plank' ? r % 2 === 0 : style.pattern === 'grid' ? false : (c + r) % 2 === 0;
        shell.add(box(1, 0.08, 1, alt ? a : b, x, -0.04, z));
        if (style.pattern === 'plank') shell.add(box(0.03, 0.005, 1, style.wall, c + (r % 2) * 0.5, 0.004, z));
        if (style.pattern === 'grid') shell.add(box(1, 0.005, 0.03, a, x, 0.004, r + 0.02), box(0.03, 0.005, 1, a, c + 0.02, 0.004, z));
        if (style.pattern === 'dots' && (c + r * 2) % 3 === 0) shell.add(cylinder(0.14, 0.14, 0.006, style.stripe, x, 0.003, z, 10));
        if (style.pattern === 'diamond' && (c + r) % 4 === 0) shell.add(rotated(box(0.28, 0.006, 0.28, style.stripe, x, 0.003, z), 0, Math.PI / 4, 0));
      }
    }
    // Walls: tall at the back, lower at the sides, a kerb at the front.
    shell.add(box(w + 1, BACK_WALL, 0.4, style.wall, w / 2, BACK_WALL / 2, -0.2),
      box(w + 1, 0.12, 0.44, style.stripe, w / 2, BACK_WALL - 0.1, -0.2), box(w + 1, 0.1, 0.44, style.counter, w / 2, 0.3, -0.2));
    for (let x = 0.5; x < w; x += 2) shell.add(box(0.12, BACK_WALL - 0.2, 0.05, style.stripe, x - 0.5, BACK_WALL / 2, 0.02));
    for (const x of [-0.25, w + 0.25]) {
      shell.add(box(0.5, 0.75, d + 0.4, style.wall, x, 0.375, d / 2 - 0.0), box(0.52, 0.08, d + 0.4, style.stripe, x, 0.78, d / 2));
    }
    const [d0, d1] = room.door;
    for (const [a, b] of [[-0.5, d0], [d1, w + 0.5]]) {
      shell.add(box(b - a, 0.24, 0.3, style.wall, (a + b) / 2, 0.12, d + 0.15), box(b - a, 0.05, 0.32, style.stripe, (a + b) / 2, 0.26, d + 0.15));
    }
    shell.add(box(0.14, 0.55, 0.34, C.gold, d0 - 0.07, 0.27, d + 0.15), box(0.14, 0.55, 0.34, C.gold, d1 + 0.07, 0.27, d + 0.15),
      box(d1 - d0 - 0.15, 0.02, 0.7, C.maroon, (d0 + d1) / 2, 0.012, d - 0.4), box(d1 - d0 - 0.4, 0.022, 0.5, C.red, (d0 + d1) / 2, 0.014, d - 0.4));
    const def = storefront(id);
    const sign = textPlane(def.name, Math.min(8, w - 5), 0.62, { color: SIGN_COLOURS[def.role], background: C.night, pad: 2 });
    sign.position.set(w / 2, 1.32, 0.05);
    shell.add(sign);
    // Posters either side of the sign.
    for (const [i, x] of [1.2, 3, w - 3, w - 1.2].entries()) {
      shell.add(box(1.0, 0.7, 0.04, C.night, x, 1.15, 0.02), box(0.84, 0.54, 0.02, [style.stripe, style.counterTop, style.counter][i % 3], x, 1.15, 0.05),
        ball(0.13, [C.yellow, C.cyan, C.white, C.pink][i], x, 1.15, 0.05));
    }
    this.props.add(bake(shell));
  }

  private build(g: Game, store: StoreState): void {
    this.clear();
    this.built = store;
    const room = roomOf(store.id);
    this.room = room;
    const theme = room.def.theme;
    const style = THEME_STYLES[theme];
    const mood = style.mood ?? 1;
    this.lights.sky.intensity = 2.0 * mood;
    this.lights.sun.intensity = 1.55 * mood;
    this.buildRoomShell(room, style, store.id);

    g.stores[store.id].fixtures.forEach((f, i) => {
      const [c, r] = f.cell;
      const make = (opened: boolean): THREE.Group => {
        const model = buildFixture(theme, f.kind, opened, i * 3 + store.id.length);
        model.position.set(c + 0.5, 0, r + 0.5);
        this.props.add(model);
        return model;
      };
      const closed = make(false);
      const opened = make(true);
      const materials: THREE.Material[] = [];
      privateMaterials(closed, materials);
      privateMaterials(opened, materials);
      const height = new THREE.Box3().setFromObject(closed).max.y;
      this.fixtures.push({ closed, opened, materials, x: c + 0.5, z: r + 0.5, height, fade: 1 });
    });

    const solids = group('solids');
    room.tiles.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        let model: THREE.Group | null = null;
        if (ch === 'C') model = buildCounter(theme, c);
        else if (ch === 'D') model = buildDecor(theme, c + r);
        else if (ch === '#') model = buildPillar(theme);
        else if (ch === 'L') model = buildListeningBooth();
        else if (ch === 'V') {
          model = buildDemoTv();
          this.screens.push(model.getObjectByName('screen') as THREE.Mesh);
          model.position.set(c + 0.5, 0, r + 0.5);
          this.props.add(model);
          continue;
        }
        if (!model) continue;
        model.position.set(c + 0.5, 0, r + 0.5);
        solids.add(model);
      }
    });
    this.props.add(bake(solids));
  }

  private frame(store: StoreState, shake: THREE.Vector2): void {
    const room = this.room!;
    const f = storeFraming(room.w, room.d, this.rect.w / this.rect.h, store.agent.x, store.agent.z);
    aimCamera(this.camera, f.x + shake.x, 0, f.z - shake.y, STORE_PITCH, f.viewW, f.viewH);
  }

  get view(): View3D {
    return { scene: this.scene, camera: this.camera, rect: this.rect };
  }

  private mover(key: string, make: () => THREE.Group): THREE.Group {
    let m = this.moving.get(key);
    if (!m) {
      m = make();
      this.moving.set(key, m);
      this.scene.add(m);
    }
    m.visible = true;
    return m;
  }

  /** Would this fixture hide something standing behind it? */
  private hides(f: FixtureModel, x: number, z: number, height: number): boolean {
    if (z > f.z - 0.35 || Math.abs(x - f.x) > 0.72) return false;
    const s = Math.sin(STORE_PITCH);
    const c = Math.cos(STORE_PITCH);
    const top = f.height * c - (f.z - 0.4) * s;
    const bottomOfOther = -z * s + height * c * 0.25;
    return top > bottomOfOther;
  }

  sync(g: Game, steps: number, shake: THREE.Vector2): void {
    const store = g.store;
    if (!store) return;
    if (this.built !== store) this.build(g, store);
    this.frame(store, shake);
    const t = g.frame;
    const a = store.agent;
    const progress = g.stores[store.id];

    // The agent.
    const { pose, t: clock } = storeAgentPose(a);
    applyPose(this.agent, pose, clock);
    this.agent.root.position.set(a.x, 0, a.z);
    const yaw = a.holding ? 0 : DIR_YAW[a.dir];
    let delta = yaw - this.agent.root.rotation.y;
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    this.agent.root.rotation.y += delta * (1 - Math.pow(0.45, Math.max(1, steps)));
    this.agent.root.visible = !(a.invuln > 0 && a.mode === 'normal' && !a.holding && Math.floor(t / 4) % 2 === 0);
    this.agentShadow.position.set(a.x, 0.015, a.z);
    const star = g.player.powers.star;
    flashMaterials(this.agentMaterials, this.agentEmissive,
      star > 0 && Math.floor(t / 4) % 2 === 0 ? [0x888800, 0x008888, 0x880088][Math.floor(t / 8) % 3] : null);

    this.syncHeld(a, t);
    this.syncGuards(store, t);

    // Fixtures: opened state, fading, radar and the search pointer.
    const target = a.search ? { fixture: a.search.fixture } : a.mode === 'normal' ? searchTarget(g, store) : null;
    let radarCount = 0;
    this.fixtures.forEach((f, i) => {
      const state = progress.fixtures[i];
      f.closed.visible = !state.opened;
      f.opened.visible = state.opened;
      const toys = f.closed.getObjectByName('toys');
      if (toys) toys.visible = !state.toysReleased;
      let hidden = this.hides(f, a.x, a.z, 1.4)
        || store.guards.some((guard) => this.hides(f, guard.x, guard.z, 1.4));
      if (target && target.fixture !== i) {
        const other = this.fixtures[target.fixture];
        hidden ||= f.height > 1.2 && this.hides(f, other.x, other.z, other.height);
      }
      // The thing being searched stays more solid than other occluders.
      const want = hidden ? (target?.fixture === i ? 0.3 : 0.18) : 1;
      f.fade += (want - f.fade) * Math.min(1, 0.25 * Math.max(1, steps));
      for (const m of f.materials) {
        const base = m.userData as { opacity: number; transparent: boolean; depthWrite: boolean };
        const faded = f.fade < 0.98;
        m.transparent = base.transparent || faded;
        m.opacity = base.opacity * (faded ? f.fade : 1);
        m.depthWrite = faded ? false : base.depthWrite;
      }
      if (g.player.powers.radar && !state.opened && state.content.kind === 'package' && radarCount < this.radar.length) {
        const mark = this.radar[radarCount++];
        mark.visible = t % 30 < 22;
        mark.position.set(f.x, f.height + 0.55 + Math.sin(t * 0.1) * 0.06, f.z);
      }
    });
    for (let i = radarCount; i < this.radar.length; i++) this.radar[i].visible = false;
    this.frameTop.visible = !!target;
    if (target) {
      const f = this.fixtures[target.fixture];
      // On the floor when the target stands in front of the agent.
      this.frameTop.position.set(f.x, f.z > a.z + 0.5 ? 0.05 : f.height + 0.05, f.z);
    }
    // The progress bar takes over once a search is running.
    this.pointer.visible = !!target && !a.search
      && !(g.player.powers.radar && progress.fixtures[target.fixture].content.kind === 'package');
    if (target) {
      const f = this.fixtures[target.fixture];
      // Searching "downwards" puts the arrow low on the near edge, off the agent.
      const near = f.z > a.z + 0.5;
      const bob = Math.abs(Math.sin(t * 0.12)) * 0.14;
      this.pointer.position.set(f.x, (near ? f.height - 0.05 : f.height + 0.42) + bob, near ? f.z + 0.6 : f.z);
      this.pointer.rotation.y = t * 0.06;
    }

    this.syncMovers(store, t);
    this.syncCave(g, store, t);
    if (store.cave && store.cave.phase !== 'done') {
      this.lights.sky.intensity = 1.35;
      this.lights.sun.intensity = 1.0;
    } else {
      const mood = THEME_STYLES[this.room!.def.theme].mood ?? 1;
      this.lights.sky.intensity = 2.0 * mood;
      this.lights.sun.intensity = 1.55 * mood;
    }
  }

  private syncHeld(a: StoreAgent, t: number): void {
    const key = a.holding ? JSON.stringify(a.holding) : '';
    if (this.held && this.held.key !== key) {
      this.scene.remove(this.held.model);
      this.held = null;
    }
    if (a.holding && !this.held && a.holding.kind !== 'nothing' && a.holding.kind !== 'trap') {
      this.held = { key, model: prize(a.holding) };
      this.scene.add(this.held.model);
    }
    if (this.held) this.held.model.position.set(a.x, 2.05 + Math.sin(t * 0.08) * 0.04, a.z);
  }

  private syncGuards(store: StoreState, t: number): void {
    const seen = new Set<number>();
    for (const guard of store.guards) {
      seen.add(guard.id);
      let actor = this.guards.get(guard.id);
      if (!actor) {
        const shadow = contactShadow();
        actor = guard.type === 'spy'
          ? { kind: 'spy', rig: buildCharacter('spy'), shadow }
          : { kind: 'bot', rig: buildBot(), shadow };
        this.guards.set(guard.id, actor);
        // Dim shops get a red ring under each guard so threats stay obvious.
        if ((THEME_STYLES[this.room!.def.theme].mood ?? 1) < 1) {
          const halo = ring(0.42, 0.56, glow(C.coral, 0.85));
          halo.name = 'ring';
          shadow.add(halo);
        }
        this.scene.add(actor.rig.root, shadow);
      }
      if (actor.kind === 'spy') {
        const { pose, t: clock } = guardPose(guard);
        applyPose(actor.rig, pose, clock);
      } else {
        applyBotPose(actor.rig, guard.state === 'die' ? 'die' : guard.flash > 0 ? 'hit'
          : guard.stun > 0 ? 'idle' : 'patrol', guard.state === 'die' ? guard.timer : t);
      }
      actor.rig.root.position.set(guard.x, 0, guard.z);
      actor.rig.root.rotation.y = DIR_YAW[guard.dir];
      actor.rig.root.visible = !(guard.state === 'die' && guard.timer > 14 && t % 4 < 2);
      actor.shadow.position.set(guard.x, 0.015, guard.z);
      if (guard.stun > 0) {
        for (let i = 0; i < 3; i++) {
          const star = this.mover(`star-${guard.id}-${i}`, () => group('star', box(0.11, 0.11, 0.11, glow(C.yellow))));
          const angle = t * 0.12 + (i * Math.PI * 2) / 3;
          star.position.set(guard.x + Math.cos(angle) * 0.34, 1.8, guard.z + Math.sin(angle) * 0.34);
          star.rotation.set(angle, angle, 0);
        }
      }
    }
    for (const [id, actor] of this.guards) {
      if (seen.has(id)) continue;
      this.scene.remove(actor.rig.root, actor.shadow);
      this.guards.delete(id);
    }
  }

  private syncMovers(store: StoreState, t: number): void {
    const used = new Set<string>();
    const use = (key: string, make: () => THREE.Group): THREE.Group => {
      used.add(key);
      return this.mover(key, make);
    };
    for (const guard of store.guards) {
      if (guard.stun > 0) for (let i = 0; i < 3; i++) used.add(`star-${guard.id}-${i}`);
    }
    for (const b of store.bullets) {
      const m = use(`b${b.id}`, () => (b.owner === 'shoe' ? shoeModel() : buildBullet(b.owner === 'spy')));
      m.position.set(b.x, b.owner === 'shoe' ? 1.1 + Math.sin((b.life / 90) * Math.PI) * 0.7 : 0.88, b.z);
      m.rotation.y = Math.atan2(-b.vz, b.vx);
      if (b.owner === 'shoe') m.rotation.z = t * 0.3;
    }
    for (const toy of store.toys) {
      const m = use(`t${toy.id}`, toyModel);
      m.scale.setScalar(1.35);
      m.position.set(toy.x, Math.abs(Math.sin(t * 0.35 + toy.id)) * 0.07, toy.z);
      m.rotation.set(0, DIR_YAW[toy.dir], Math.sin(t * 0.35 + toy.id) * 0.12);
      const key = m.getObjectByName('key');
      if (key) key.rotation.z = t * 0.2;
      m.visible = toy.life > 100 || t % 10 < 6;
    }
    for (const item of store.items) {
      const m = use(`i${item.id}`, () => buildItem(item.type));
      m.position.set(item.x, 0.45 + Math.sin(t * 0.08) * 0.08, item.z);
      m.rotation.y = Math.sin(t * 0.04) * 0.5;
    }
    store.smoke.forEach((s, i) => {
      for (let k = 0; k < 6; k++) {
        const m = use(`s${i}-${k}-${s.x}`, () => group('smoke', ball(0.34, mat(C.pearl, { opacity: 0.6 }))));
        const age = 1 - s.frames / 90;
        const angle = (k / 6) * Math.PI * 2 + age;
        m.position.set(s.x + Math.cos(angle) * (0.2 + age * 0.9), 0.5 + age * 0.9 + (k % 2) * 0.25, s.z + Math.sin(angle) * (0.2 + age * 0.7));
        m.scale.setScalar(Math.max(0.05, (s.frames / 90) * (0.7 + age)));
      }
    });
    for (const [key, m] of this.moving) {
      if (used.has(key)) continue;
      this.scene.remove(m);
      this.moving.delete(key);
    }
  }

  private syncCave(g: Game, store: StoreState, t: number): void {
    const cave = store.cave;
    const def = this.room!.def.cave;
    const active = !!cave && !!def && cave.phase !== 'done';
    this.clerk.root.visible = active;
    this.pedestal.visible = active;
    this.screens.forEach((screen, i) => {
      screen.material = glow(active ? (Math.floor(t / 5 + i * 3) % 3 === 0 ? C.white : Math.floor(t / 11 + i) % 2 ? C.orange : C.coral) : Math.floor(t / 50 + i) % 2 ? C.sky : C.lime);
    });
    if (this.offered) this.offered.visible = false;
    if (!active) return;
    applyPose(this.clerk, 'idle', t);
    this.clerk.root.position.set(def!.clerk[0], 0, def!.clerk[1]);
    this.pedestal.position.set(def!.pedestal[0], 0, def!.pedestal[1]);
    if (cave!.phase === 'offer') {
      if (!this.offered) {
        this.offered = prize({ kind: 'joke', item: cave!.item });
        this.scene.add(this.offered);
      }
      this.offered.visible = true;
      this.offered.position.set(def!.pedestal[0], 0.7 + Math.sin(g.frame * 0.08) * 0.1, def!.pedestal[1]);
      this.offered.rotation.y = Math.sin(g.frame * 0.03) * 0.6;
    }
  }
}
