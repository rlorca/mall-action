// ?gallery=1: every generated model, animated, from any angle.
import * as THREE from 'three';
import type { Pad } from '../core/input';
import { STOREFRONTS } from '../data/mall';
import { POWERUPS, type PowerupType } from '../data/powerups';
import { STORE_ROOMS, type ThemeId } from '../data/stores';
import { addLights, box, group, glow } from './kit';
import { applyBotPose, applyPose, BOT_POSES, buildBot, buildCharacter, POSES, type CharacterKind } from './models/characters';
import { buildCounter, buildDecor, buildDemoTv, buildFixture, buildListeningBooth, buildPillar, THEME_STYLES, themeKinds } from './models/fixtures';
import {
  buildBench, buildBullet, buildCar, buildCoin, buildDiscoBall, buildFountain, buildGrate, buildItem, buildKiosk,
  buildLamp, buildPhotoBooth, buildPlant, buildSkyscraper, buildWagon, buildWetSign, setGates,
} from './models/props';
import { buildStorefront } from './models/storefront';
import { C } from './palette';
import { FULL_RECT, type View3D } from './view';

export interface Label {
  x: number;
  y: number;
  z: number;
  text: string;
}

interface Exhibit {
  object: THREE.Object3D;
  label: string;
  x: number;
  y: number;
  animate?(t: number): void;
  /** Wide things only swing this far. */
  swing?: number;
}

export interface Page {
  title: string;
  build(): Exhibit[];
}

/** Lay items out in rows, top row first. */
function grid(items: Array<Omit<Exhibit, 'x' | 'y'>>, columns: number, dx: number, dy: number): Exhibit[] {
  const rows = Math.ceil(items.length / columns);
  return items.map((item, i) => {
    const row = Math.floor(i / columns);
    const inRow = Math.min(columns, items.length - row * columns);
    return { ...item, x: ((i % columns) - (inRow - 1) / 2) * dx, y: ((rows - 1) / 2 - row) * dy - dy * 0.3 };
  });
}

const characters = (kinds: CharacterKind[]): Array<Omit<Exhibit, 'x' | 'y'>> =>
  kinds.flatMap((kind) => POSES[kind].map((pose) => {
    const rig = buildCharacter(kind);
    return {
      object: rig.root,
      label: `${kind} ${pose}`.toUpperCase(),
      // Poses that play out once replay on a loop.
      animate: (t: number) => applyPose(rig, pose, pose === 'die' ? t % 70 : t),
    };
  }));

const themePage = (theme: ThemeId): Page => ({
  title: `FIXTURES: ${theme.toUpperCase()}`,
  build() {
    const items: Array<Omit<Exhibit, 'x' | 'y'>> = [];
    for (const kind of themeKinds(theme)) {
      for (const opened of [false, true]) {
        items.push({ object: buildFixture(theme, kind, opened, 1), label: `${kind} ${opened ? 'RUMMAGED' : 'CLOSED'}` });
      }
    }
    items.push({ object: buildCounter(theme), label: 'COUNTER' }, { object: buildDecor(theme, 1), label: 'DECOR' },
      { object: buildPillar(theme), label: 'WALL' });
    if (theme === 'games') items.push({ object: buildDemoTv(), label: 'DEMO TV' });
    if (theme === 'music') items.push({ object: buildListeningBooth(), label: 'BOOTH' });
    const style = THEME_STYLES[theme];
    const out = grid(items, 4, 2.1, 2.5);
    for (const e of out) {
      const tile = box(1.15, 0.08, 1.15, style.floor[0], 0, -0.05, 0);
      e.object = group('on-floor', e.object, tile);
    }
    return out;
  },
});

const storefrontPage = (n: number): Page => ({
  title: `STOREFRONTS ${n + 1}`,
  build() {
    return STOREFRONTS.slice(n * 4, n * 4 + 4).map((def, i) => {
      const s = buildStorefront(def);
      s.group.position.set(0, 0, 1.4);
      const holder = group('holder', s.group);
      return {
        object: holder,
        label: def.name,
        x: (i % 2 === 0 ? -1 : 1) * 2.75,
        y: i < 2 ? 0.5 : -2.9,
        swing: 0.65,
        animate: (t: number) => s.displays.forEach((d) => d.update(t)),
      };
    });
  },
});

function propsPage(): Exhibit[] {
  const car = buildCar('A');
  const fountain = buildFountain();
  const lamp = buildLamp();
  const disco = buildDiscoBall();
  for (const h of [lamp, disco]) {
    h.cord.scale.y = 0.6;
    h.cord.position.y = 0.72;
  }
  const wagon = buildWagon();
  const tower = buildSkyscraper(3, 1, 1.8);
  tower.scale.setScalar(0.5);
  const items: Array<Omit<Exhibit, 'x' | 'y'>> = [
    { object: car.group, label: 'ELEVATOR CAR', animate: (t) => setGates(car, Math.floor(t / 90) % 2) },
    { object: buildGrate(), label: 'GRATE' }, { object: wagon.group, label: 'GETAWAY WAGON' }, { object: tower, label: 'TOWER' },
    { object: buildKiosk(), label: 'KIOSK' }, { object: buildPhotoBooth(), label: 'PHOTO BOOTH' },
    { object: fountain.group, label: 'FOUNTAIN', animate: (t) => fountain.update(t, t % 240 < 60) },
    { object: lamp.group, label: 'LAMP' }, { object: disco.group, label: 'DISCO BALL' }, { object: buildBench(), label: 'BENCH' },
    { object: buildPlant(), label: 'PLANT' }, { object: buildWetSign(), label: 'WET FLOOR' },
  ];
  return grid(items, 4, 4, 3);
}

function pickupsPage(): Exhibit[] {
  const types = Object.keys(POWERUPS) as PowerupType[];
  const items: Array<Omit<Exhibit, 'x' | 'y'>> = types.map((type) => ({ object: buildItem(type), label: POWERUPS[type].name }));
  items.push({ object: buildCoin(false), label: 'COIN' }, { object: buildCoin(true), label: 'GOLD COIN' },
    { object: buildBullet(false), label: 'SHOT' }, { object: buildBullet(true), label: 'SPY SHOT' });
  return grid(items, 5, 2.5, 1.7);
}

export const GALLERY_PAGES: Page[] = [
  { title: 'AGENT', build: () => grid(characters(['agent']), 5, 2.15, 2.4) },
  {
    title: 'SPIES AND BOTS',
    build() {
      const bots = BOT_POSES.map((pose) => {
        const rig = buildBot();
        return { object: rig.root, label: `BOT ${pose}`.toUpperCase(), animate: (t: number) => applyBotPose(rig, pose, pose === 'die' ? t % 70 : t) };
      });
      return grid([...characters(['spy']), ...bots], 4, 2.4, 2.4);
    },
  },
  { title: 'MALL PEOPLE', build: () => grid(characters(['janitor', 'walkerA', 'walkerB', 'cop', 'clerk']), 4, 3.1, 2.4) },
  ...[...new Set(Object.values(STORE_ROOMS).map((r) => r!.theme))].map(themePage),
  ...[0, 1, 2, 3].map(storefrontPage),
  { title: 'MALL PROPS', build: propsPage },
  { title: 'PICKUPS', build: pickupsPage },
];

export class GalleryView {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.OrthographicCamera();
  page = 0;
  yaw = 0.35;
  tilt = 0.22;
  zoom = 1;
  spinning = true;
  private exhibits: Exhibit[] = [];
  private root = new THREE.Group();
  private t = 0;
  private readonly bounds = new THREE.Box3();

  constructor() {
    this.scene.background = new THREE.Color(C.night);
    addLights(this.scene);
    this.show(0);
  }

  show(page: number): void {
    this.page = ((page % GALLERY_PAGES.length) + GALLERY_PAGES.length) % GALLERY_PAGES.length;
    this.scene.remove(this.root);
    this.root = new THREE.Group();
    this.exhibits = GALLERY_PAGES[this.page].build();
    for (const e of this.exhibits) {
      const holder = group('exhibit', e.object);
      holder.position.set(e.x, e.y, 0);
      holder.add(box(Math.min(1.7, e.swing ? 5 : 1.3), 0.015, 0.02, glow(C.dusk), 0, -0.1, 0.8));
      this.root.add(holder);
    }
    this.scene.add(this.root);
    this.bounds.setFromObject(this.root);
  }

  /** One frame of input: A/B change page, arrows turn, Select stops the spin. */
  step(pad: Pad): void {
    this.t++;
    if (pad.pressed.a) this.show(this.page + 1);
    if (pad.pressed.b) this.show(this.page - 1);
    if (pad.pressed.select || pad.pressed.start) this.spinning = !this.spinning;
    if (pad.held.left || pad.held.right) {
      this.spinning = false;
      this.yaw += (pad.held.right ? 0.035 : 0) - (pad.held.left ? 0.035 : 0);
    }
    if (pad.held.up) this.tilt = Math.min(1.45, this.tilt + 0.02);
    if (pad.held.down) this.tilt = Math.max(-0.1, this.tilt - 0.02);
    if (this.spinning) this.yaw += 0.008;
  }

  sync(): void {
    for (const e of this.exhibits) {
      e.animate?.(this.t);
      e.object.rotation.y = e.swing ? Math.sin(this.yaw) * e.swing : this.yaw;
    }
    const aspect = FULL_RECT.w / FULL_RECT.h;
    const size = this.bounds.getSize(new THREE.Vector3());
    const centre = this.bounds.getCenter(new THREE.Vector3());
    // Leave room for the title, the hint bar and the labels.
    const w = Math.max(size.x * 1.14, (size.y * 1.3 + 0.8) * aspect) / this.zoom;
    const h = w / aspect;
    this.camera.left = -w / 2;
    this.camera.right = w / 2;
    this.camera.top = h / 2;
    this.camera.bottom = -h / 2;
    this.camera.near = 0.1;
    this.camera.far = 100;
    this.camera.position.set(centre.x, centre.y - 0.15 + Math.sin(this.tilt) * 30, Math.cos(this.tilt) * 30);
    this.camera.rotation.set(-this.tilt, 0, 0);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld(true);
  }

  get view(): View3D {
    return { scene: this.scene, camera: this.camera, rect: FULL_RECT };
  }

  labels(): Label[] {
    return this.exhibits.map((e) => ({ x: e.x, y: e.y - 0.18, z: 0.8, text: e.label }));
  }
}
