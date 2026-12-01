// Level clear: the station wagon leaves the car park while a spy gives chase,
// waving a receipt.
import * as THREE from 'three';
import { CLEAR_PHASES } from '../rules/level';
import type { Game } from '../rules/types';
import { addLights, bake, box, contactShadow, glow, group, rotated, textPlane } from './kit';
import { applyPose, buildCharacter } from './models/characters';
import { buildCone, buildWagon } from './models/props';
import { C } from './palette';
import { aimCamera, FULL_RECT, type View3D } from './view';

export class ClearView {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.OrthographicCamera();
  private wagon = buildWagon();
  private spy = buildCharacter('spy');
  private receipt: THREE.Group[] = [];
  private shadow = contactShadow(0.5);
  private puffs: THREE.Mesh[] = [];
  private readonly hand = new THREE.Vector3();

  constructor() {
    this.scene.background = new THREE.Color(C.ink);
    addLights(this.scene);
    const g = group('garage', box(60, 0.3, 8, 0x4c4a60, 0, -0.16, -0.5), box(60, 6, 0.3, 0x59576c, 0, 3, -4),
      box(60, 0.28, 0.05, C.yellow, 0, 1.1, -3.82), box(60, 0.5, 1.2, C.slate, 0, 5.4, -3.4));
    for (let x = -12; x <= 14; x += 4.4) {
      g.add(box(0.7, 5, 0.7, C.silver, x, 2.5, -3.1), box(0.72, 0.5, 0.72, C.yellow, x, 0.3, -3.1), box(0.74, 0.14, 0.74, C.black, x, 0.42, -3.1),
        box(2.2, 0.09, 0.3, glow(C.cream), x + 2.2, 4.75, -0.5), box(0.09, 0.012, 3.2, C.white, x + 2.2, 0.006, -1.9));
    }
    for (let x = -13; x < 15; x += 1.8) g.add(box(0.9, 0.012, 0.12, C.yellow, x, 0.008, 1.7));
    const exit = textPlane('EXIT →', 2.2, 0.6, { color: C.white, background: C.forest, pad: 2 });
    exit.position.set(3.4, 2.7, -3.8);
    const level = textPlane('LEVEL P', 2.2, 0.5, { color: C.yellow });
    level.position.set(-1, 2.7, -3.8);
    g.add(exit, level);
    for (const [x, z] of [[-6.2, 0.9], [-5.5, 1.1], [6.6, -2.2]]) {
      const cone = buildCone();
      cone.position.set(x, 0, z);
      g.add(cone);
    }
    this.scene.add(bake(g));
    // A very long receipt that streams out behind the spy's raised hand.
    for (let i = 0; i < 13; i++) {
      const link = group('receipt', box(0.21, 0.3, 0.02, glow(C.white)), box(0.12, 0.028, 0.03, C.slate, 0, 0.06, 0),
        box(0.15, 0.028, 0.03, C.slate, 0, -0.05, 0));
      this.receipt.push(link);
      this.scene.add(link);
    }
    for (let i = 0; i < 8; i++) {
      const puff = box(0.22, 0.22, 0.22, glow(C.steel, 0.45));
      this.puffs.push(puff);
      this.scene.add(puff);
    }
    this.scene.add(this.wagon.group, this.spy.root, this.shadow);
    aimCamera(this.camera, 0, 2.05, 0, 0.2, 14, 14 * (FULL_RECT.h / FULL_RECT.w));
  }

  get view(): View3D {
    return { scene: this.scene, camera: this.camera, rect: FULL_RECT };
  }

  sync(g: Game): void {
    const clear = g.clear;
    if (!clear) return;
    const t = g.frame;
    const driving = clear.phase === 'drive' ? clear.t / CLEAR_PHASES.drive : 1;
    // Pull away slowly, then floor it.
    const x = -5.2 + Math.pow(driving, 1.7) * 17;
    this.wagon.group.position.set(x, Math.abs(Math.sin(t * 0.5)) * 0.02, 0.2);
    for (const w of this.wagon.wheels) w.rotation.z = -x * 3.3;
    const sx = -9.5 + driving * 11.5;
    const running = clear.phase === 'drive' && driving < 0.93;
    applyPose(this.spy, running ? 'walk' : 'idle', t * 1.5);
    this.spy.armL.rotation.set(-2.5 + Math.sin(t * 0.3) * 0.45, 0, -0.5);
    this.spy.root.position.set(sx, 0, 0.55);
    this.spy.root.rotation.y = Math.PI / 2 - 0.4;
    this.shadow.position.set(sx, 0.015, 0.55);
    this.spy.root.updateMatrixWorld(true);
    const hand = this.spy.foreL.localToWorld(this.hand.set(0, -0.27, 0));
    const wave = (i: number): number => Math.sin(t * 0.32 - i * 0.65) * Math.min(1, i / 4) * 0.2 - i * i * 0.004;
    this.receipt.forEach((link, i) => {
      link.position.set(hand.x - i * 0.19, hand.y + wave(i), 0.9);
      link.rotation.z = Math.atan2(wave(i) - wave(i + 1), 0.19);
    });
    this.puffs.forEach((p, i) => {
      const age = ((t + i * 7) % 56) / 56;
      p.visible = clear.phase === 'drive' && clear.t > 30;
      p.position.set(x - 2 - age * 2.2, 0.35 + age * 0.7, 0.4 + (i % 2) * 0.2);
      p.scale.setScalar(0.4 + age * 1.3 * (1 - age * 0.6));
      rotated(p, age * 3, age * 2, 0);
    });
  }
}
