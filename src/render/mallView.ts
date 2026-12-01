// The mall as a lit 3D cutaway: static architecture built once, and everything
// that moves synced from the game state. Draws only; never changes the rules.
import * as THREE from 'three';
import {
  CAR_H, CAR_HALF, COP_CHASE_FRAMES, FLOOR_H, FLOOR_NAMES, LAMP_DARK_FRAMES, LEVEL_W, ROOF, floorY,
} from '../core/constants';
import {
  BENCHES, ESCALATORS, FOUNTAINS, GETAWAY_CAR, JANITOR_BEAT, KIOSKS, PHOTO_BOOTH, PILLARS, PLANTS, SHAFTS,
  STOREFRONTS, STOREFRONT_W, ZIPLINE,
} from '../data/mall';
import { carOf, openingState, serves, shaftCeiling } from '../rules/mall/world';
import type { Agent, Cop, Game, Spy } from '../rules/types';
import { addLights, bake, box, ball, contactShadow, cylinder, glow, group, plane, rotated, textPlane } from './kit';
import { applyPose, buildCharacter, type Pose, type Rig } from './models/characters';
import {
  buildBench, buildBullet, buildCar, buildCoin, buildCone, buildDiscoBall, buildEscalator, buildFountain,
  buildGrate, buildItem, buildKiosk, buildLamp, buildPhotoBooth, buildPlant, buildSkyscraper, buildWagon,
  buildWetSign, setGates, type CarModel, type EscalatorModel, type FountainModel, type HangingModel,
} from './models/props';
import { buildStorefront, DOOR_MATERIALS, type Storefront } from './models/storefront';
import { C } from './palette';
import { aimCamera, PLAY_RECT, type View3D, type ViewRect } from './view';

export const MALL_VIEW_W = 16;
export const MALL_PITCH = (11 * Math.PI) / 180;
/** How far the agent turns toward the camera from a pure profile. */
const THREE_QUARTER = 0.42;

export const yawFor = (facing: number): number => facing * (Math.PI / 2 - THREE_QUARTER);

/** Which pose the agent strikes, and the clock that drives it. */
export function agentPose(a: Agent, frame: number): { pose: Pose; t: number } {
  switch (a.mode) {
    case 'zip': return { pose: 'hang', t: frame };
    case 'drop': return { pose: 'jump', t: frame };
    case 'land': return { pose: 'land', t: a.timer };
    case 'selfie': return { pose: 'selfie', t: a.timer };
    case 'dying': return { pose: 'die', t: a.timer };
    case 'frozen': return { pose: 'stun', t: a.timer };
    case 'escalator': return { pose: a.shootPose > 0 ? 'aim' : 'idle', t: frame };
    default: break;
  }
  if (a.slide) return { pose: a.slide.kick ? 'kick' : 'slide', t: frame };
  if (!a.grounded) return { pose: a.kick ? 'kick' : 'jump', t: frame };
  if (a.ducking) return { pose: a.shootPose > 0 ? 'duckAim' : 'duck', t: frame };
  if (a.shootPose > 0) return { pose: 'aim', t: frame };
  if (a.walking) return { pose: 'walk', t: frame };
  return { pose: 'idle', t: frame };
}

export function spyPose(s: Spy): { pose: Pose; t: number } {
  switch (s.state) {
    case 'die': return { pose: 'die', t: s.timer * 1.4 };
    case 'duck': return { pose: 'duck', t: s.timer };
    case 'aim':
    case 'recover': return { pose: s.aimHigh ? 'aim' : 'aimLow', t: s.timer };
    case 'slide': return { pose: 'slide', t: s.age };
    case 'walk':
    case 'emerge': return { pose: 'walk', t: s.age };
    default: return { pose: 'idle', t: s.age + s.id * 17 };
  }
}

/** Copy a rig's materials so it can be tinted on its own. */
export function ownMaterials(rig: Rig): THREE.MeshLambertMaterial[] {
  const copies = new Map<THREE.Material, THREE.MeshLambertMaterial>();
  rig.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.MeshLambertMaterial)) return;
    let copy = copies.get(o.material);
    if (!copy) {
      copy = o.material.clone();
      // A touch of self-light keeps the red coat red in the dark.
      copy.emissive.copy(copy.color).multiplyScalar(copy.color.r > 0.6 && copy.color.g < 0.3 ? 0.28 : 0.06);
      copies.set(o.material, copy);
    }
    o.material = copy;
  });
  return [...copies.values()];
}

export function flashMaterials(materials: THREE.MeshLambertMaterial[], base: THREE.Color[], colour: number | null): void {
  materials.forEach((m, i) => {
    if (colour === null) m.emissive.copy(base[i]);
    else m.emissive.setHex(colour);
  });
}

interface Leg {
  floor: number;
  /** X position for each frame of the leg. */
  xs: number[];
}

let titleLegs: Leg[] | null = null;

/** Linger on the shop windows and hurry across the gaps, floor after floor. */
export function titlePath(t: number): { floor: number; x: number } {
  titleLegs ??= [4, 3, 2, 1].map((floor, i) => {
    const shops = STOREFRONTS.filter((s) => s.floor === floor).map((s) => s.x);
    const xs: number[] = [];
    for (let x = 6.75; x <= 41.25;) {
      xs.push(x);
      x += Math.min(...shops.map((s) => Math.abs(s - x))) < 4.5 ? 0.03 : 0.16;
    }
    return { floor, xs: i % 2 === 0 ? xs : xs.reverse() };
  });
  let left = t % titleLegs.reduce((n, leg) => n + leg.xs.length, 0);
  for (const leg of titleLegs) {
    if (left < leg.xs.length) return { floor: leg.floor, x: leg.xs[left] };
    left -= leg.xs.length;
  }
  return { floor: 4, x: 8 };
}

interface Actor {
  rig: Rig;
  shadow: THREE.Mesh;
}

export class MallView {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.OrthographicCamera();
  rect: ViewRect = PLAY_RECT;
  readonly focus = new THREE.Vector2(8, 16.6);

  private stores: Storefront[] = [];
  private cars: CarModel[] = [];
  private gateShut: number[] = [0, 0, 0];
  private grates: Array<{ shaft: number; floor: number; mesh: THREE.Object3D; lamp: THREE.Mesh }> = [];
  private escalators: EscalatorModel[] = [];
  private fountains: FountainModel[] = [];
  private lamps: Array<HangingModel & { debris: THREE.Group }> = [];
  private darks: THREE.Mesh[] = [];
  private agent: Actor;
  private agentMaterials: THREE.MeshLambertMaterial[];
  private agentEmissive: THREE.Color[];
  private agentYaw = yawFor(1);
  private spies = new Map<number, Actor>();
  private walkers: Actor[] = [];
  private janitor: Actor;
  private cop: Actor;
  private patch = new THREE.Group();
  private bullets: Array<{ mesh: THREE.Group; enemy: boolean }> = [];
  private coins = new Map<number, THREE.Group>();
  private items = new Map<number, THREE.Group>();
  private boothCurtain: THREE.Object3D | null = null;
  private wagon = buildWagon();

  constructor() {
    this.scene.background = new THREE.Color(C.ink);
    addLights(this.scene);
    this.buildSky();
    this.buildArchitecture();
    this.buildShafts();
    this.buildFurniture();

    for (const def of STOREFRONTS) {
      const s = buildStorefront(def);
      this.stores.push(s);
      this.scene.add(s.group);
    }
    for (const e of ESCALATORS) {
      const model = buildEscalator(e.xb, floorY(e.bottom), e.xt, floorY(e.top));
      this.escalators.push(model);
      this.scene.add(model.group);
    }

    this.agent = this.actor('agent');
    this.agentMaterials = ownMaterials(this.agent.rig);
    this.agentEmissive = this.agentMaterials.map((m) => m.emissive.clone());
    this.walkers = [this.actor('walkerA'), this.actor('walkerB')];
    this.janitor = this.actor('janitor');
    this.cop = this.actor('cop');

    const water = box(3, 0.025, 1.3, glow(C.cyan, 0.8), 0, 0.006, 0.02);
    const sign = buildWetSign();
    sign.position.set(-1.45, 0, 0.35);
    sign.scale.setScalar(0.85);
    this.patch.add(water, sign);
    for (let i = 0; i < 6; i++) this.patch.add(box(0.3, 0.03, 0.09, glow(C.white), -1.2 + i * 0.48, 0.016, -0.25 + (i % 2) * 0.55));
    this.patch.add(box(3, 0.07, 0.05, glow(C.white, 0.85), 0, 0.02, 0.9));
    this.scene.add(this.patch);

    for (let i = 0; i < 6; i++) {
      const m = plane(5, 2.75, new THREE.MeshBasicMaterial({ color: 0x03020a, transparent: true, opacity: 0, depthWrite: false }));
      m.visible = false;
      this.darks.push(m);
      this.scene.add(m);
    }
    this.frameCamera(8, 16.6);
  }

  private actor(kind: Parameters<typeof buildCharacter>[0]): Actor {
    const rig = buildCharacter(kind);
    const shadow = contactShadow(kind === 'cop' ? 0.55 : 0.42);
    this.scene.add(rig.root, shadow);
    return { rig, shadow };
  }

  // ---- static architecture ----------------------------------------------------------

  private buildSky(): void {
    const geometry = new THREE.PlaneGeometry(90, 34, 1, 8);
    const colours: number[] = [];
    const stops = [new THREE.Color(0x7a3f8f), new THREE.Color(0x35246e), new THREE.Color(0x17103c), new THREE.Color(0x0a0620)];
    const position = geometry.getAttribute('position');
    for (let i = 0; i < position.count; i++) {
      const v = Math.min(0.999, Math.max(0, (position.getY(i) + 17) / 22)) * (stops.length - 1);
      const k = Math.floor(v);
      const c = stops[k].clone().lerp(stops[k + 1], v - k);
      colours.push(c.r, c.g, c.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
    const sky = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true }));
    sky.position.set(24, floorY(ROOF) + 12, -9);
    this.scene.add(sky);
    const far = group('far');
    for (let i = 0; i < 150; i++) {
      const x = ((i * 733) % 523) / 10 - 2;
      const y = floorY(ROOF) + 2 + ((i * 397) % 211) / 18;
      far.add(box(i % 11 === 0 ? 0.11 : 0.06, i % 11 === 0 ? 0.11 : 0.06, 0.02, glow(i % 5 ? C.pearl : C.yellow), x, y, -8.6));
    }
    far.add(ball(0.75, glow(C.cream), 19, floorY(ROOF) + 7.6, -8.4, 18), ball(0.18, glow(C.sand), 18.8, floorY(ROOF) + 7.85, -7.65));
    // A city skyline behind the roof.
    for (let i = 0; i < 12; i++) {
      const h = 0.9 + ((i * 7) % 5) * 0.34;
      const x = 12 + i * 3.4;
      far.add(box(1.8 + (i % 3) * 0.4, h, 0.2, 0x2c1f5c, x, floorY(ROOF) + h / 2, -7.4));
      for (let w = 0; w < 4; w++) {
        if ((i + w * 3) % 4 === 0) continue;
        far.add(box(0.14, 0.16, 0.02, glow(0xa8864a), x - 0.5 + (w % 2) * 0.9, floorY(ROOF) + 0.35 + (w >> 1) * 0.45, -7.28));
      }
    }
    this.scene.add(bake(far));
    // The tall tower the zip line starts from.
    const tower = buildSkyscraper(8.2, 1, 3.4);
    tower.position.set(0.7, floorY(ROOF) - 0.5, -3.4);
    this.scene.add(bake(tower));
    // The cable, from the tower to the anchor post.
    const dx = ZIPLINE.postX - ZIPLINE.fromX;
    const dy = ZIPLINE.postY - ZIPLINE.fromY;
    const cable = box(Math.hypot(dx, dy) + 0.5, 0.035, 0.035, glow(C.pearl), (ZIPLINE.fromX + ZIPLINE.postX) / 2 - 0.2,
      (ZIPLINE.fromY + ZIPLINE.postY) / 2 + 0.035, -0.05);
    cable.rotation.z = Math.atan2(dy, dx);
    const post = group('post', box(0.12, ZIPLINE.postY - floorY(ROOF), 0.12, C.silver, ZIPLINE.postX, (ZIPLINE.postY + floorY(ROOF)) / 2, -0.4),
      box(0.12, 0.1, 0.45, C.silver, ZIPLINE.postX, ZIPLINE.postY, -0.22), ball(0.1, glow(C.red), ZIPLINE.postX, ZIPLINE.postY + 0.14, -0.4),
      box(0.55, 0.08, 0.5, C.slate, ZIPLINE.postX, floorY(ROOF) + 0.04, -0.4));
    this.scene.add(cable, bake(post));
  }

  private buildArchitecture(): void {
    const g = group('architecture');
    const walls: Record<number, [number, number]> = {
      4: [C.lavender, C.purple], 3: [C.mint, C.teal], 2: [0x8f7ad0, C.dusk], 1: [C.sand, C.tan],
    };
    const trims = [C.yellow, C.coral, C.cyan, C.lime, C.magenta, C.orange];
    for (let f = 0; f <= ROOF; f++) {
      const y = floorY(f);
      // Floor slabs, open where shafts pass through and where escalators arrive.
      const holes = SHAFTS.filter((s) => serves(s, f) && f > s.bottom).map((s) => [s.x - CAR_HALF, s.x + CAR_HALF]);
      let lo = -0.4;
      const spans: Array<[number, number]> = [];
      for (const [a, b] of holes.sort((p, q) => p[0] - q[0])) {
        spans.push([lo, a]);
        lo = b;
      }
      spans.push([lo, LEVEL_W + 0.4]);
      const arrival = ESCALATORS.find((e) => e.top === f);
      for (const [a, b] of spans) {
        const pieces: Array<[number, number, number, number]> = [];
        const cut: [number, number] | null = arrival
          ? [Math.min(arrival.xt - 1.9, arrival.xt), arrival.xt - 0.1] : null;
        if (cut && cut[0] > a && cut[1] < b) {
          pieces.push([a, cut[0], -2.3, 0.9], [cut[1], b, -2.3, 0.9], [cut[0], cut[1], -0.42, 0.9], [cut[0], cut[1], -2.3, -1.14]);
        } else {
          pieces.push([a, b, -2.3, 0.9]);
        }
        for (const [x0, x1, z0, z1] of pieces) {
          g.add(box(x1 - x0, 0.23, z1 - z0, C.slate, (x0 + x1) / 2, y - 0.135, (z0 + z1) / 2));
          // Tiles.
          for (let x = x0; x < x1 - 0.001;) {
            const next = Math.min(x1, Math.floor(x + 1.0001));
            const odd = Math.floor(x + 0.001) % 2 === 0;
            const tile = f === ROOF ? (odd ? C.steel : C.slate) : f === 0 ? (odd ? C.steel : 0x77758a) : odd ? C.pearl : C.silver;
            g.add(box(next - x, 0.02, z1 - z0, tile, (x + next) / 2, y - 0.01, (z0 + z1) / 2));
            x = next;
          }
          // A neon lip along the front edge.
          if (z1 > 0.8) g.add(box(x1 - x0, 0.055, 0.04, glow(trims[f]), (x0 + x1) / 2, y - 0.05, 0.92));
        }
      }
      if (f < ROOF) {
        for (let x = 5; x < LEVEL_W; x += 10.5) {
          if (SHAFTS.some((s) => Math.abs(s.x - x) < 1.4)) continue;
          const label = textPlane(FLOOR_NAMES[f], 0.7, 0.19, { color: C.white, background: C.black });
          label.position.set(x, y - 0.14, 0.935);
          g.add(label);
        }
      }
    }
    // Back walls between the storefronts.
    for (let f = 1; f <= 4; f++) {
      const y = floorY(f);
      const [wall, dado] = walls[f];
      const gaps = [
        ...STOREFRONTS.filter((s) => s.floor === f).map((s) => [s.x - STOREFRONT_W / 2, s.x + STOREFRONT_W / 2, 0]),
        ...SHAFTS.filter((s) => serves(s, f)).map((s) => [s.x - 0.98, s.x + 0.98, 1]),
      ].sort((a, b) => a[0] - b[0]);
      let lo = 0;
      for (const [a, b, shaft] of [...gaps, [LEVEL_W, LEVEL_W, 1]]) {
        if (a - lo > 0.02) {
          const w = a - lo;
          g.add(box(w, FLOOR_H - 0.25, 0.1, wall, lo + w / 2, y + (FLOOR_H - 0.25) / 2, -1.3),
            box(w, 0.55, 0.05, dado, lo + w / 2, y + 0.275, -1.23), box(w, 0.05, 0.05, glow(trims[f], 1), lo + w / 2, y + 2.55, -1.23));
          for (let x = lo + 0.5; x < a - 0.3; x += 1.9) g.add(box(0.12, FLOOR_H - 0.25, 0.08, dado, x, y + (FLOOR_H - 0.25) / 2, -1.24));
        }
        // Above a storefront's sign.
        if (shaft === 0) g.add(box(b - a, 0.32, 0.1, dado, (a + b) / 2, y + 2.61, -1.28));
        lo = b;
      }
      g.add(box(0.5, FLOOR_H, 2.2, C.slate, -0.28, y + FLOOR_H / 2 - 0.2, -0.6), box(0.5, FLOOR_H, 2.2, C.slate, LEVEL_W + 0.28, y + FLOOR_H / 2 - 0.2, -0.6));
    }
    // The roof: parapet, vents and the machine rooms.
    const top = floorY(ROOF);
    g.add(box(LEVEL_W - 5, 0.5, 0.25, C.steel, 2.6 + (LEVEL_W - 2.6) / 2 + 1.2, top + 0.25, -2.2),
      box(LEVEL_W - 5, 0.07, 0.34, C.silver, 2.6 + (LEVEL_W - 2.6) / 2 + 1.2, top + 0.53, -2.2));
    for (const x of [10.5, 20, 22.5, 33, 36.5, 44]) {
      g.add(box(1.1, 0.7, 0.7, C.silver, x, top + 0.35, -1.55), box(0.9, 0.08, 0.05, C.slate, x, top + 0.45, -1.19),
        box(0.9, 0.08, 0.05, C.slate, x, top + 0.25, -1.19), cylinder(0.16, 0.16, 0.35, C.slate, x + 0.2, top + 0.85, -1.55));
    }
    // The car park.
    g.add(box(LEVEL_W, FLOOR_H - 0.2, 0.2, 0x59576c, LEVEL_W / 2, (FLOOR_H - 0.2) / 2, -2.05),
      box(LEVEL_W, 0.16, 0.03, C.yellow, LEVEL_W / 2, 0.85, -1.93), box(0.5, FLOOR_H, 2.4, C.slate, -0.28, 1.3, -0.7),
      box(0.5, FLOOR_H, 2.4, C.slate, LEVEL_W + 0.28, 1.3, -0.7));
    for (const x of PILLARS) {
      g.add(box(0.55, FLOOR_H - 0.24, 0.55, C.silver, x, (FLOOR_H - 0.24) / 2, -1.45), box(0.57, 0.35, 0.57, C.yellow, x, 0.18, -1.45),
        box(0.58, 0.09, 0.58, C.black, x, 0.28, -1.45));
      const bay = textPlane(`B${PILLARS.indexOf(x) + 2}`, 0.4, 0.28, { color: C.white, background: C.blue });
      bay.position.set(x, 1.5, -1.16);
      g.add(bay);
    }
    for (let x = 4; x < LEVEL_W; x += 6) g.add(box(2.2, 0.06, 0.2, glow(C.cream), x, FLOOR_H - 0.32, -1.2));
    for (let x = 1; x < LEVEL_W; x += 3) g.add(box(0.08, 0.012, 1.5, C.white, x, 0.006, -1.1));
    this.scene.add(bake(g));
  }

  private buildShafts(): void {
    const g = group('shafts');
    SHAFTS.forEach((s, index) => {
      for (let f = s.bottom; f <= s.top; f++) {
        const y = floorY(f);
        const h = f === s.top ? CAR_H + 0.35 : FLOOR_H;
        // A dark shaft with guide rails, framed so the opening reads clearly.
        g.add(box(1.82, h, 0.08, 0x151024, s.x, y + h / 2, -1.34), box(0.07, h, 0.07, C.steel, s.x - 0.55, y + h / 2, -1.2),
          box(0.07, h, 0.07, C.steel, s.x + 0.55, y + h / 2, -1.2));
        for (let k = 0.25; k < h; k += 0.5) g.add(box(1.1, 0.035, 0.03, C.slate, s.x, y + k, -1.25));
        for (const side of [-1, 1]) {
          g.add(box(0.1, 2.75, 0.14, C.gold, s.x + side * 0.96, y + 1.375, -1.08),
            box(0.05, 0.5, 0.05, C.black, s.x + side * 0.96, y + 0.25, -0.98), box(0.052, 0.12, 0.052, C.yellow, s.x + side * 0.96, y + 0.25, -0.98));
        }
        g.add(box(2.02, 0.12, 0.14, C.gold, s.x, y + 2.69, -1.06));
        const floorLabel = textPlane(FLOOR_NAMES[f], 0.44, 0.18, { color: C.yellow, background: C.black });
        floorLabel.position.set(s.x - 0.58, y + 2.5, -1.0);
        g.add(floorLabel);
        const lamp = box(0.32, 0.12, 0.05, glow(C.walnut), s.x + 0.55, y + 2.5, -0.99);
        this.scene.add(lamp);
        const grate = buildGrate();
        grate.position.set(s.x, y, 0);
        this.scene.add(grate);
        this.grates.push({ shaft: index, floor: f, mesh: grate, lamp });
      }
      // The bottom of the pit, and the machinery on top.
      g.add(box(1.8, 0.04, 1.4, C.black, s.x, floorY(s.bottom) - 0.03, -0.3));
      const cap = floorY(s.top) + CAR_H + 0.35;
      g.add(box(2.1, 0.16, 1.1, C.slate, s.x, cap + 0.09, -0.75), box(0.5, 0.2, 0.4, C.gold, s.x, cap + 0.26, -0.8));
      if (s.top === ROOF) {
        g.add(box(2.25, 0.18, 0.9, C.coral, s.x, cap + 0.2, -1.0), box(0.12, CAR_H + 0.35, 0.9, C.steel, s.x - 1.06, floorY(ROOF) + (CAR_H + 0.35) / 2, -1.05),
          box(0.12, CAR_H + 0.35, 0.9, C.steel, s.x + 1.06, floorY(ROOF) + (CAR_H + 0.35) / 2, -1.05));
      }
      const car = buildCar(s.id);
      car.group.position.x = s.x;
      this.cars.push(car);
      this.scene.add(car.group);
    });
    this.scene.add(bake(g));
  }

  private buildFurniture(): void {
    const g = group('furniture');
    const put = (o: THREE.Object3D, x: number, floor: number, z: number): void => {
      o.position.set(x, floorY(floor), z);
      g.add(o);
    };
    for (const k of KIOSKS) put(buildKiosk(), k.x, k.floor, -0.8);
    for (const b of BENCHES) put(buildBench(), b.x, b.floor, -0.86);
    for (const p of PLANTS) put(buildPlant(), p.x, p.floor, -0.78);
    for (const [x, z] of [[4.6, -0.7], [12.4, -0.9], [15.8, -0.8], [30, -0.85]]) put(buildCone(), x, 0, z);
    this.scene.add(bake(g));
    const booth = buildPhotoBooth();
    booth.position.set(PHOTO_BOOTH.x, floorY(PHOTO_BOOTH.floor), -0.78);
    this.boothCurtain = booth.getObjectByName('curtain') ?? null;
    this.scene.add(booth);
    for (const f of FOUNTAINS) {
      const model = buildFountain();
      model.group.position.set(f.x, floorY(f.floor), -0.62);
      this.fountains.push(model);
      this.scene.add(model.group);
    }
    this.wagon.group.position.set(GETAWAY_CAR.x, 0, -0.85);
    this.scene.add(this.wagon.group);
  }

  // ---- camera ------------------------------------------------------------------------

  private viewSize(): [number, number] {
    return [MALL_VIEW_W, (MALL_VIEW_W * this.rect.h) / this.rect.w];
  }

  frameCamera(x: number, y: number, shakeX = 0, shakeY = 0): void {
    this.focus.set(x, y);
    const [w, h] = this.viewSize();
    aimCamera(this.camera, x + shakeX, y + shakeY, 0, MALL_PITCH, w, h);
  }

  /** Where the camera wants to be for the agent: level edges are clamped. */
  static target(g: Game): [number, number] {
    const a = g.mall.agent;
    const arriving = a.mode === 'zip' || a.mode === 'drop' || a.mode === 'land' || a.mode === 'selfie';
    // A little look-ahead, small enough that anyone aiming is still in frame.
    const x = arriving ? Math.max(8, a.x) : a.x + a.facing * 0.6;
    return [
      Math.max(MALL_VIEW_W / 2, Math.min(LEVEL_W - MALL_VIEW_W / 2, x)),
      Math.max(4.5, Math.min(floorY(ROOF) + 1.8, a.y + (arriving ? 0.6 : 1.15))),
    ];
  }

  follow(g: Game, steps: number, shake: THREE.Vector2): void {
    this.rect = PLAY_RECT;
    const [tx, ty] = MallView.target(g);
    let { x, y } = this.focus;
    if (Math.abs(tx - x) > 7 || Math.abs(ty - y) > 5.5) {
      x = tx;
      y = ty;
    } else if (steps > 0) {
      x += (tx - x) * (1 - Math.pow(0.87, steps));
      y += (ty - y) * (1 - Math.pow(0.83, steps));
    }
    this.frameCamera(x, y, shake.x, shake.y);
  }

  /** The title screen pans past the shop windows, one floor after another. */
  titlePan(t: number, rect: ViewRect): void {
    this.rect = rect;
    const { floor, x } = titlePath(t);
    this.focus.set(x, floorY(floor) + 1.25);
    const w = 13.5;
    aimCamera(this.camera, x, floorY(floor) + 1.22, 0, MALL_PITCH, w, (w * rect.h) / rect.w);
  }

  get view(): View3D {
    return { scene: this.scene, camera: this.camera, rect: this.rect };
  }

  // ---- per frame ---------------------------------------------------------------------------

  /** Update every moving thing from the state. `showActors` hides people on the title. */
  sync(g: Game, steps: number, showActors = true): void {
    const t = g.frame;
    this.syncStores(g, t);
    this.syncShafts(g, steps);
    for (const e of this.escalators) e.update(t);
    g.mall.fountains.forEach((f, i) => this.fountains[i].update(t + i * 9, f.spray > 0));
    this.syncLamps(g, t);
    this.syncAgent(g, steps, showActors);
    this.syncSpies(g, showActors);
    this.syncPeople(g, t, showActors);
    this.syncPickups(g, t, showActors);
    this.wagon.lights[0].visible = true;
  }

  private syncStores(g: Game, t: number): void {
    const blink = t % 56 < 30;
    for (const s of this.stores) {
      const cleared = !!g.stores[s.def.id]?.cleared;
      if (s.door) {
        s.door.material = s.def.role === 'target'
          ? cleared ? DOOR_MATERIALS.dark : blink ? DOOR_MATERIALS.targetOn : DOOR_MATERIALS.targetOff
          : DOOR_MATERIALS.shop;
      }
      s.dim.visible = cleared;
      s.sale.visible = g.blackFriday && s.def.role !== 'closed' && !cleared;
      // Displays only animate when they can be seen.
      if (Math.abs(s.def.x - this.focus.x) < 12) for (const d of s.displays) d.update(t);
    }
  }

  private syncShafts(g: Game, steps: number): void {
    SHAFTS.forEach((s, i) => {
      const car = carOf(g.mall, s.id);
      const model = this.cars[i];
      model.group.position.y = car.y;
      const want = car.moving ? 1 : 0;
      this.gateShut[i] += (want - this.gateShut[i]) * Math.min(1, 0.22 * Math.max(1, steps));
      setGates(model, this.gateShut[i]);
      const length = Math.max(0.01, shaftCeiling(s) - car.y - CAR_H);
      model.cable.scale.y = length;
      model.cable.position.y = CAR_H + length / 2;
    });
    for (const grate of this.grates) {
      const car = carOf(g.mall, SHAFTS[grate.shaft].id);
      const state = openingState(car, grate.floor);
      grate.mesh.visible = state === 'grate';
      const here = state === 'level';
      const called = car.call === grate.floor;
      grate.lamp.material = glow(here ? C.lime : called ? (g.frame % 20 < 10 ? C.yellow : C.walnut) : C.walnut);
    }
  }

  private syncLamps(g: Game, t: number): void {
    g.mall.lamps.forEach((lamp, i) => {
      let model = this.lamps[i];
      if (!model) {
        const base = lamp.kind === 'disco' ? buildDiscoBall() : buildLamp();
        const debris = group('debris', rotated(box(0.28, 0.05, 0.14, lamp.kind === 'disco' ? C.silver : C.red, -0.2, 0.03, 0), 0, 0.5, 0),
          rotated(box(0.18, 0.05, 0.1, C.gold, 0.22, 0.03, 0.1), 0, -0.7, 0), box(0.08, 0.04, 0.08, glow(C.white), 0.02, 0.02, -0.08),
          box(0.06, 0.03, 0.06, glow(C.pearl), 0.38, 0.015, -0.05));
        model = { ...base, debris };
        this.lamps[i] = model;
        this.scene.add(model.group, debris);
      }
      const base = floorY(lamp.floor);
      const rolling = lamp.state === 'rolling';
      model.group.visible = lamp.state !== 'gone';
      model.debris.visible = lamp.state === 'gone';
      model.debris.position.set(lamp.x, base, -0.35);
      model.group.position.set(lamp.x, base + lamp.h, rolling ? -0.05 : lamp.state === 'falling' ? -0.35 : -0.55);
      const hanging = lamp.state === 'hanging';
      model.cord.visible = hanging;
      const top = lamp.kind === 'disco' ? 0.52 : 0.42;
      const length = Math.max(0.01, FLOOR_H - 0.25 - lamp.h - top);
      model.cord.scale.y = length;
      model.cord.position.y = top + length / 2;
      if (lamp.kind === 'disco') {
        model.shade.rotation.set(0, hanging ? t * 0.03 : 0, rolling ? -(lamp.x / 0.27) : 0);
      } else {
        model.shade.rotation.z = hanging ? Math.sin(t * 0.02 + i) * 0.04 : (lamp.h - 1) * 0.5 * lamp.dir;
      }
    });
    this.darks.forEach((m, i) => {
      const d = g.mall.dark[i];
      m.visible = !!d;
      if (!d) return;
      // Behind doors and signs, so their colours still tell the shops apart.
      m.position.set(d.x, floorY(d.floor) + 1.37, -1.145);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.68 * Math.min(1, d.frames / (LAMP_DARK_FRAMES * 0.35));
    });
  }

  private ground(actor: Actor, x: number, y: number, z: number, floorHeight: number): void {
    actor.rig.root.position.set(x, y, z);
    const lift = Math.max(0, y - floorHeight);
    actor.shadow.position.set(x, floorHeight + 0.014, z);
    const k = Math.max(0.35, 1 - lift * 0.35);
    actor.shadow.scale.set(k, 0.6 * k, 1);
  }

  private syncAgent(g: Game, steps: number, show: boolean): void {
    const a = g.mall.agent;
    const visible = show && a.mode !== 'booth' && a.mode !== 'exit'
      && !(a.invuln > 0 && a.mode === 'normal' && Math.floor(g.frame / 4) % 2 === 0);
    this.agent.rig.root.visible = visible;
    this.agent.shadow.visible = visible;
    if (this.boothCurtain) this.boothCurtain.scale.x = a.mode === 'booth' ? 1.12 : 1;
    const { pose, t } = agentPose(a, g.frame);
    applyPose(this.agent.rig, pose, t);
    const want = a.mode === 'selfie' ? 0.15 : a.mode === 'escalator' ? yawFor(a.facing) : yawFor(a.facing);
    this.agentYaw += (want - this.agentYaw) * (1 - Math.pow(0.55, Math.max(1, steps)));
    this.agent.rig.root.rotation.y = this.agentYaw;
    // What the contact shadow rests on.
    let floor = floorY(Math.max(0, Math.min(ROOF, Math.floor((a.y + 0.05) / FLOOR_H))));
    if (a.inCar) floor = carOf(g.mall, a.inCar).y;
    if (a.onRoof) floor = carOf(g.mall, a.onRoof).y + CAR_H;
    if (a.mode === 'escalator' || a.mode === 'zip') floor = a.mode === 'zip' ? floorY(ROOF) : a.y;
    let z = 0.02;
    let rise = 0;
    if (a.mode === 'escalator' && a.escalator) {
      // Riding crosses the floor slab: bring the figure in front of it, keeping
      // the same place on screen (a step above the lane, on the escalator).
      const blend = Math.min(1, Math.min(a.escalator.t, 1 - a.escalator.t) * 6);
      z = 1.25 * blend;
      rise = z * Math.tan(MALL_PITCH) + 0.13 * blend;
    }
    this.ground(this.agent, a.x, a.y + a.lift + rise, z, floor + rise);
    this.agent.shadow.visible = visible && a.mode !== 'escalator';
    const star = g.player.powers.star;
    const flash = star > 0 && Math.floor(g.frame / 4) % 2 === 0 ? [0x888800, 0x008888, 0x880088][Math.floor(g.frame / 8) % 3] : null;
    flashMaterials(this.agentMaterials, this.agentEmissive, flash);
  }

  private syncSpies(g: Game, show: boolean): void {
    const seen = new Set<number>();
    for (const s of g.mall.spies) {
      seen.add(s.id);
      let actor = this.spies.get(s.id);
      if (!actor) {
        actor = this.actor('spy');
        this.spies.set(s.id, actor);
      }
      const { pose, t } = spyPose(s);
      applyPose(actor.rig, pose, t);
      const emerging = s.state === 'emerge';
      const p = emerging ? Math.min(1, s.timer / 36) : 1;
      const depth = (s.id % 3) * 0.035 - 0.02;
      const z = (s.from === 'door' ? -1.05 : -0.5) * (1 - p) + depth;
      actor.rig.root.rotation.y = emerging ? yawFor(s.facing) * p : yawFor(s.facing);
      const floor = s.inCar ? carOf(g.mall, s.inCar).y : floorY(s.floor);
      this.ground(actor, s.x, s.y, z, floor);
      const blink = s.state === 'die' && s.timer > 14 && g.frame % 4 < 2;
      actor.rig.root.visible = show && !blink;
      actor.shadow.visible = show;
    }
    for (const [id, actor] of this.spies) {
      if (seen.has(id)) continue;
      this.scene.remove(actor.rig.root, actor.shadow);
      this.spies.delete(id);
    }
  }

  private syncPeople(g: Game, t: number, show: boolean): void {
    const m = g.mall;
    m.walkers.forEach((w, i) => {
      const actor = this.walkers[i];
      applyPose(actor.rig, w.hey > 0 ? 'stun' : 'powerwalk', t + i * 13);
      actor.rig.root.rotation.y = w.hey > 0 ? 0 : yawFor(w.dir);
      this.ground(actor, w.x, floorY(w.floor), -0.12, floorY(w.floor));
      actor.rig.root.visible = actor.shadow.visible = show;
    });
    const j = m.janitor;
    applyPose(this.janitor.rig, j.state === 'mop' ? 'mop' : 'walk', j.state === 'mop' ? t : t * 0.6);
    this.janitor.rig.root.rotation.y = yawFor(j.dir);
    this.ground(this.janitor, j.x, floorY(JANITOR_BEAT.floor), -0.4, floorY(JANITOR_BEAT.floor));
    this.janitor.rig.root.visible = this.janitor.shadow.visible = show;
    this.syncCop(m.cop, t, show);
    this.patch.visible = !!m.patch;
    if (m.patch) this.patch.position.set(m.patch.x, floorY(JANITOR_BEAT.floor), 0);
  }

  private syncCop(c: Cop, t: number, show: boolean): void {
    const on = show && c.floor >= 0;
    applyPose(this.cop.rig, c.chase > COP_CHASE_FRAMES - 70 ? 'whistle' : 'ride', t);
    this.cop.rig.root.rotation.y = yawFor(c.dir);
    this.ground(this.cop, c.x, floorY(Math.max(0, c.floor)), -0.15, floorY(Math.max(0, c.floor)));
    this.cop.rig.root.visible = this.cop.shadow.visible = on;
  }

  private syncPickups(g: Game, t: number, show: boolean): void {
    const m = g.mall;
    const used: Record<'0' | '1', number> = { 0: 0, 1: 0 };
    for (const b of this.bullets) b.mesh.visible = false;
    for (const b of m.bullets) {
      const enemy = b.owner === 'spy';
      const key = enemy ? '1' : '0';
      let nth = used[key]++;
      let model = this.bullets.find((x) => x.enemy === enemy && nth-- === 0);
      if (!model) {
        model = { mesh: buildBullet(enemy), enemy };
        this.bullets.push(model);
        this.scene.add(model.mesh);
      }
      model.mesh.visible = show;
      model.mesh.position.set(b.x, b.y, 0.18);
      model.mesh.rotation.set(0, b.vx < 0 ? Math.PI : 0, Math.atan2(b.vy, Math.abs(b.vx)));
    }
    this.syncMap(this.coins, m.coins, (c) => buildCoin(c.gold), (mesh, c) => {
      mesh.position.set(c.x, c.y + 0.02, 0.1);
      mesh.rotation.y = c.age * 0.22;
      mesh.visible = show && !(c.age > 380 && c.age % 8 < 4);
    });
    this.syncMap(this.items, m.items, (i) => buildItem(i.type), (mesh, i) => {
      mesh.position.set(i.x, i.y + 0.5 + Math.sin(t * 0.08) * 0.08, 0.05);
      mesh.rotation.y = Math.sin(t * 0.04) * 0.4;
      mesh.visible = show && !(i.life < 150 && i.life % 10 < 5);
    });
  }

  private syncMap<T extends { id: number }>(
    cache: Map<number, THREE.Group>, list: T[], make: (item: T) => THREE.Group, update: (mesh: THREE.Group, item: T) => void,
  ): void {
    const seen = new Set<number>();
    for (const item of list) {
      seen.add(item.id);
      let mesh = cache.get(item.id);
      if (!mesh) {
        mesh = make(item);
        cache.set(item.id, mesh);
        this.scene.add(mesh);
      }
      update(mesh, item);
    }
    for (const [id, mesh] of cache) {
      if (seen.has(id)) continue;
      this.scene.remove(mesh);
      cache.delete(id);
    }
  }

  /** Forget level-specific models when a new level begins. */
  resetLevel(): void {
    for (const actor of this.spies.values()) this.scene.remove(actor.rig.root, actor.shadow);
    this.spies.clear();
    for (const cache of [this.coins, this.items]) {
      for (const mesh of cache.values()) this.scene.remove(mesh);
      cache.clear();
    }
  }
}
