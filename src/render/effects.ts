// Short-lived particles, driven by the rules' effect events. Purely cosmetic:
// they draw their own randomness and never touch the game's.
import * as THREE from 'three';
import type { FxKind } from '../rules/types';
import { ball, box, glow } from './kit';
import { C } from './palette';

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  age: number;
  gravity: number;
  grow: number;
  spin: number;
}

interface Burst {
  count: number;
  colours: number[];
  size: number;
  speed: number;
  life: number;
  gravity: number;
  grow?: number;
  lift?: number;
  opacity?: number;
}

const BURSTS: Record<FxKind, Burst> = {
  muzzle: { count: 5, colours: [C.yellow, C.white, C.orange], size: 0.12, speed: 0.045, life: 7, gravity: 0 },
  puff: { count: 10, colours: [C.pearl, C.silver, C.white], size: 0.2, speed: 0.04, life: 26, gravity: -0.001, grow: -0.7 },
  smoke: { count: 22, colours: [C.pearl, C.silver, C.lavender], size: 0.3, speed: 0.045, life: 55, gravity: -0.0016, grow: 0.9, opacity: 0.75 },
  sparks: { count: 7, colours: [C.yellow, C.white], size: 0.07, speed: 0.09, life: 14, gravity: 0.006 },
  glass: { count: 24, colours: [C.glass, C.white, C.yellow], size: 0.11, speed: 0.1, life: 38, gravity: 0.008, lift: 0.06 },
  coins: { count: 8, colours: [C.yellow, C.gold], size: 0.1, speed: 0.08, life: 28, gravity: 0.007, lift: 0.08 },
  flash: { count: 1, colours: [C.white], size: 2.4, speed: 0, life: 10, gravity: 0, grow: 1, opacity: 0.55 },
  splash: { count: 16, colours: [C.glass, C.cyan, C.white], size: 0.09, speed: 0.07, life: 28, gravity: 0.007, lift: 0.08 },
  ping: { count: 6, colours: [C.white, C.cyan], size: 0.09, speed: 0.07, life: 12, gravity: 0 },
  dust: { count: 8, colours: [C.sand, C.pearl], size: 0.16, speed: 0.045, life: 22, gravity: -0.0008, grow: -0.8 },
  confetti: { count: 34, colours: [C.red, C.yellow, C.cyan, C.lime, C.magenta], size: 0.11, speed: 0.08, life: 55, gravity: 0.003, lift: 0.07 },
};

export class Particles {
  readonly group = new THREE.Group();
  private live: Particle[] = [];
  private seed = 1;

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  burst(kind: FxKind, x: number, y: number, z: number): void {
    const b = BURSTS[kind];
    for (let i = 0; i < b.count && this.live.length < 220; i++) {
      const colour = b.colours[i % b.colours.length];
      const paint = glow(colour, b.opacity ?? 0.95);
      const mesh = kind === 'flash' ? ball(b.size / 2, paint, 0, 0, 0, 16) : box(b.size, b.size, b.size, paint);
      mesh.position.set(x, y, z);
      const angle = this.rand() * Math.PI * 2;
      const speed = b.speed * (0.35 + this.rand() * 0.75);
      this.group.add(mesh);
      this.live.push({
        mesh, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed + (b.lift ?? 0) * this.rand(),
        vz: (this.rand() - 0.5) * speed, life: b.life * (0.7 + this.rand() * 0.3), age: 0, gravity: b.gravity,
        grow: b.grow ?? 0, spin: this.rand() * 0.3,
      });
    }
  }

  /** Advance by one simulation frame. */
  step(): void {
    this.live = this.live.filter((p) => {
      p.age++;
      p.vy -= p.gravity;
      p.mesh.position.x += p.vx;
      p.mesh.position.y += p.vy;
      p.mesh.position.z += p.vz;
      p.mesh.rotation.x += p.spin;
      p.mesh.rotation.y += p.spin * 0.7;
      const k = p.age / p.life;
      p.mesh.scale.setScalar(Math.max(0.02, 1 + p.grow * k - Math.max(0, k - 0.65) * 2.4));
      if (p.age < p.life) return true;
      this.group.remove(p.mesh);
      return false;
    });
  }

  clear(): void {
    for (const p of this.live) this.group.remove(p.mesh);
    this.live = [];
  }
}

/** Camera shake that dies away. */
export class Shake {
  readonly offset = new THREE.Vector2();
  private power = 0;
  private t = 0;

  add(amount: number): void {
    this.power = Math.max(this.power, amount);
  }

  step(): void {
    this.t++;
    this.power *= 0.86;
    if (this.power < 0.2) this.power = 0;
    this.offset.set(Math.sin(this.t * 2.3) * this.power * 0.022, Math.cos(this.t * 3.1) * this.power * 0.026);
  }
}
