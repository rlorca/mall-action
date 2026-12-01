// Everything else in the mall: cars, grates, escalators, street furniture, the
// roof, the car park and the wood-panelled getaway wagon.
import * as THREE from 'three';
import { CAR_H } from '../../core/constants';
import type { ShaftId } from '../../data/mall';
import type { PowerupType } from '../../data/powerups';
import { ball, box, cylinder, glow, group, mat, pivot, rotated, textPlane, torus, type Paint } from '../kit';
import { C } from '../palette';

// ---- elevators --------------------------------------------------------------------

export const CAR_LOOKS: Record<ShaftId, { back: number; roof: number }> = {
  A: { back: C.teal, roof: C.yellow },
  B: { back: C.orange, roof: C.cyan },
  C: { back: C.purple, roof: C.lime },
};

export interface CarModel {
  group: THREE.Group;
  gates: THREE.Group[];
  lamp: THREE.Mesh;
  cable: THREE.Mesh;
}

export function buildCar(id: ShaftId): CarModel {
  const look = CAR_LOOKS[id];
  const g = group(`car-${id}`);
  const lamp = box(0.5, 0.05, 0.3, glow(C.cream), 0, CAR_H - 0.22, -0.4);
  g.add(
    // Floor plate.
    box(1.78, 0.12, 1.5, C.silver, 0, -0.06, -0.15), box(1.78, 0.04, 0.04, C.yellow, 0, -0.04, 0.62),
    // Interior back wall and handrail.
    box(1.74, CAR_H - 0.16, 0.08, look.back, 0, (CAR_H - 0.16) / 2, -0.86),
    box(1.5, 0.06, 0.06, C.gold, 0, 0.95, -0.78),
    box(0.04, CAR_H - 0.3, 0.02, C.white, -0.4, (CAR_H - 0.16) / 2, -0.81),
    box(0.04, CAR_H - 0.3, 0.02, C.white, 0.4, (CAR_H - 0.16) / 2, -0.81),
    // Corner posts.
    box(0.08, CAR_H - 0.16, 0.08, C.pearl, -0.85, (CAR_H - 0.16) / 2, 0.5),
    box(0.08, CAR_H - 0.16, 0.08, C.pearl, 0.85, (CAR_H - 0.16) / 2, 0.5),
    lamp,
    // The roof, striped so it reads as somewhere to stand.
    box(1.8, 0.14, 1.5, C.slate, 0, CAR_H - 0.09, -0.15), box(1.8, 0.06, 1.52, look.roof, 0, CAR_H - 0.03, -0.15),
  );
  for (let i = 0; i < 6; i++) {
    g.add(rotated(box(0.11, 0.14, 0.02, C.black, -0.72 + i * 0.29, CAR_H - 0.09, 0.612), 0, 0, -0.5));
  }
  const letter = textPlane(id === 'C' ? 'C AUTO' : id, 0.7, 0.2, { color: C.white, background: C.black });
  letter.position.set(0, CAR_H - 0.28, -0.8);
  g.add(letter);
  // Lattice gates: spread across while moving, folded away while stopped.
  const gates = [-1, 1].map((side) => {
    const gate = pivot('gate', side * 0.82, 0, 0.55);
    for (let i = 0; i < 5; i++) {
      const bar = box(0.025, CAR_H - 0.34, 0.025, C.gold, 0, (CAR_H - 0.3) / 2, 0);
      bar.name = 'bar';
      gate.add(bar);
    }
    g.add(gate);
    return gate;
  });
  const cable = box(0.035, 1, 0.035, C.black, 0, CAR_H, -0.3);
  g.add(cable);
  return { group: g, gates, lamp, cable };
}

/** `closed` runs 0 (folded open) to 1 (shut). */
export function setGates(car: CarModel, closed: number): void {
  car.gates.forEach((gate, k) => {
    const side = k === 0 ? -1 : 1;
    gate.children.forEach((bar, i) => {
      bar.position.x = -side * i * (0.035 + closed * 0.15);
    });
  });
}

export function buildGrate(): THREE.Group {
  const g = group('grate', box(1.8, 0.03, 0.07, C.gold, 0, -0.015, 0.7), box(1.8, 0.03, 0.07, C.gold, 0, -0.015, -0.55));
  for (let i = 0; i < 8; i++) g.add(box(0.055, 0.05, 1.3, C.silver, -0.79 + i * 0.226, -0.035, 0.07));
  g.add(box(1.8, 0.03, 0.05, C.silver, 0, -0.04, 0.07));
  return g;
}

// ---- escalators --------------------------------------------------------------------

export interface EscalatorModel {
  group: THREE.Group;
  update(t: number): void;
}

export function buildEscalator(xb: number, yb: number, xt: number, yt: number): EscalatorModel {
  const g = group('escalator');
  const dx = xt - xb;
  const dy = yt - yb;
  const length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const z = -0.78;
  const mid = new THREE.Vector3((xb + xt) / 2, (yb + yt) / 2, z);
  const along = (offset: number, thickness: number, paint: Paint, dz: number, depth: number): THREE.Mesh => {
    const m = box(length, thickness, depth, paint, mid.x, mid.y + offset, z + dz);
    m.rotation.z = angle;
    return m;
  };
  g.add(along(-0.3, 0.22, C.slate, 0, 0.62), along(0.62, 0.07, C.black, 0.34, 0.07), along(0.4, 0.34, mat(C.glass, { opacity: 0.24 }), 0.34, 0.03));
  g.add(along(0.62, 0.07, C.black, -0.34, 0.07), along(-0.18, 0.05, C.yellow, 0.33, 0.04));
  const steps: THREE.Mesh[] = [];
  const n = 13;
  for (let i = 0; i < n; i++) {
    const step = box(0.34, 0.11, 0.54, i % 2 ? C.silver : C.pearl, 0, 0, z);
    steps.push(step);
    g.add(step);
  }
  for (const [x, y] of [[xb, yb], [xt, yt]]) {
    g.add(box(0.6, 0.04, 0.7, C.yellow, x, y + 0.012, z + 0.14), box(0.08, 0.7, 0.08, C.silver, x, y + 0.35, z - 0.34));
  }
  const update = (t: number): void => {
    steps.forEach((step, i) => {
      const p = ((i / n + t * 0.004) % 1);
      step.position.set(xb + dx * p, yb + dy * p - 0.08, z);
    });
  };
  update(0);
  return { group: g, update };
}

// ---- corridor furniture ---------------------------------------------------------------

export interface HangingModel {
  group: THREE.Group;
  cord: THREE.Mesh;
  shade: THREE.Group;
}

/** Built with the bottom of the shade at the group's origin plus `shade.y`. */
export function buildLamp(): HangingModel {
  const shade = group('shade', cylinder(0.1, 0.3, 0.28, C.red, 0, 0.18, 0, 12), cylinder(0.08, 0.08, 0.1, C.gold, 0, 0.37, 0),
    ball(0.11, glow(C.yellow), 0, 0.07, 0), cylinder(0.305, 0.305, 0.04, C.gold, 0, 0.05, 0, 12));
  const cord = box(0.03, 1, 0.03, C.black, 0, 0, 0);
  return { group: group('lamp', cord, shade), cord, shade };
}

export function buildDiscoBall(): HangingModel {
  const shade = pivot('shade', 0, 0.25, 0, ball(0.27, C.silver, 0, 0, 0, 12));
  const inner = group('facets');
  for (let i = 0; i < 26; i++) {
    const lat = ((i % 5) - 2) * 0.5;
    const lon = (i / 26) * Math.PI * 2 * 3;
    const facet = box(0.09, 0.09, 0.02, glow([C.white, C.cyan, C.pink, C.pearl][i % 4]),
      Math.cos(lat) * Math.sin(lon) * 0.275, Math.sin(lat) * 0.275, Math.cos(lat) * Math.cos(lon) * 0.275);
    facet.lookAt(facet.position.clone().multiplyScalar(2));
    inner.add(facet);
  }
  shade.add(inner);
  const cord = box(0.025, 1, 0.025, C.silver, 0, 0, 0);
  return { group: group('disco', cord, shade), cord, shade };
}

export function buildKiosk(): THREE.Group {
  const label = textPlane('MAP', 0.7, 0.2, { color: C.yellow, background: C.black });
  label.position.set(0, 1.62, 0.07);
  const g = group('kiosk', box(0.14, 0.7, 0.14, C.silver, 0, 0.35, 0), box(0.5, 0.08, 0.36, C.slate, 0, 0.04, 0),
    box(0.86, 0.82, 0.12, C.navy, 0, 1.1, 0), box(0.74, 0.62, 0.02, glow(C.mint), 0, 1.08, 0.07), box(0.86, 0.24, 0.12, C.black, 0, 1.62, 0), label);
  for (let i = 0; i < 4; i++) g.add(box(0.6, 0.025, 0.01, C.teal, 0, 0.86 + i * 0.15, 0.085));
  g.add(box(0.09, 0.09, 0.01, glow(C.red), 0.12, 1.01, 0.09));
  return g;
}

export function buildPhotoBooth(): THREE.Group {
  const label = textPlane('PHOTOS', 1.2, 0.26, { color: C.white, background: C.magenta });
  label.position.set(0, 2.06, 0.38);
  const g = group('booth', box(1.4, 2.2, 0.1, C.navy, 0, 1.1, -0.35), box(0.1, 2.2, 0.76, C.blue, -0.65, 1.1, 0),
    box(0.1, 2.2, 0.76, C.blue, 0.65, 1.1, 0), box(1.4, 0.4, 0.76, C.blue, 0, 2.06, -0.01), label,
    box(0.22, 0.12, 0.02, glow(C.white), -0.42, 1.72, 0.39));
  const curtain = group('curtain');
  for (let i = 0; i < 7; i++) curtain.add(box(0.15, 1.5, 0.06 + (i % 2) * 0.05, i % 2 ? C.red : C.maroon, -0.45 + i * 0.15, 0.98, 0.3));
  g.add(curtain);
  return g;
}

export interface FountainModel {
  group: THREE.Group;
  update(t: number, spraying: boolean): void;
}

export function buildFountain(): FountainModel {
  const drops: THREE.Mesh[] = [];
  const g = group('fountain', cylinder(0.85, 0.7, 0.34, C.pearl, 0, 0.17, 0, 16), cylinder(0.74, 0.74, 0.06, glow(C.cyan), 0, 0.33, 0, 16),
    cylinder(0.14, 0.2, 0.62, C.silver, 0, 0.6, 0), cylinder(0.38, 0.18, 0.14, C.pearl, 0, 0.96, 0, 14), ball(0.12, C.gold, 0, 1.18, 0));
  for (let i = 0; i < 16; i++) {
    const d = ball(0.045, glow(i % 2 ? C.glass : C.white), 0, 1.2, 0, 6);
    drops.push(d);
    g.add(d);
  }
  return {
    group: g,
    update(t, spraying) {
      drops.forEach((d, i) => {
        const p = ((t * (spraying ? 2.2 : 1) + i * 11) % 44) / 44;
        const a = (i / 16) * Math.PI * 2;
        const reach = (spraying ? 0.85 : 0.52) * p;
        const lift = (spraying ? 1.7 : 0.9) * p * (1 - p * 1.25);
        d.position.set(Math.cos(a) * reach, 1.18 + lift - p * p * 0.55, Math.sin(a) * reach * 0.55);
      });
    },
  };
}

export const buildBench = (): THREE.Group => group('bench', box(1.3, 0.09, 0.4, C.tan, 0, 0.38, 0), box(1.3, 0.28, 0.07, C.tan, 0, 0.66, -0.2),
  box(0.08, 0.38, 0.36, C.slate, -0.55, 0.19, 0), box(0.08, 0.38, 0.36, C.slate, 0.55, 0.19, 0), box(0.06, 0.4, 0.06, C.slate, -0.55, 0.56, -0.2),
  box(0.06, 0.4, 0.06, C.slate, 0.55, 0.56, -0.2));

export function buildPlant(): THREE.Group {
  const g = group('plant', cylinder(0.24, 0.17, 0.38, C.coral, 0, 0.19, 0), cylinder(0.26, 0.26, 0.05, C.walnut, 0, 0.39, 0));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    g.add(pivot('leaf', 0, 0.42, 0, rotated(box(0.09, 0.62, 0.04, i % 2 ? C.green : C.forest, 0, 0.28, 0), Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55)));
  }
  return g;
}

export function buildWetSign(): THREE.Group {
  const text = textPlane(['WET', 'FLOOR'], 0.4, 0.34, { color: C.black });
  text.position.set(0, 0.34, 0.12);
  text.rotation.x = -0.18;
  return group('wetsign', rotated(box(0.48, 0.66, 0.04, C.yellow, 0, 0.33, 0.08), -0.18), rotated(box(0.48, 0.66, 0.04, C.gold, 0, 0.33, -0.08), 0.18), text);
}

// ---- the getaway wagon -----------------------------------------------------------

export interface WagonModel {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  lights: THREE.Mesh[];
}

/** A wood-panelled station wagon, about 3.4 units long, facing +X. */
export function buildWagon(): WagonModel {
  const wheels: THREE.Object3D[] = [];
  const g = group('wagon',
    box(3.4, 0.52, 1.2, C.cream, 0, 0.55, 0), box(2.15, 0.52, 1.16, C.cream, -0.5, 1.05, 0),
    box(2.3, 0.08, 1.22, C.sand, -0.5, 1.34, 0),
    // Wood panelling.
    box(2.9, 0.3, 0.04, C.brown, -0.08, 0.54, 0.615), box(2.96, 0.045, 0.05, C.tan, -0.08, 0.71, 0.62),
    box(2.96, 0.045, 0.05, C.tan, -0.08, 0.37, 0.62), box(2.7, 0.025, 0.05, C.walnut, -0.08, 0.54, 0.622),
    box(0.045, 0.34, 0.05, C.tan, -1.5, 0.54, 0.622), box(0.045, 0.34, 0.05, C.tan, 0.2, 0.54, 0.622), box(0.045, 0.34, 0.05, C.tan, 1.34, 0.54, 0.622),
    // Windows.
    box(0.56, 0.32, 0.03, C.sky, -1.24, 1.08, 0.59), box(0.62, 0.32, 0.03, C.sky, -0.55, 1.08, 0.59),
    box(0.48, 0.32, 0.03, C.sky, 0.15, 1.08, 0.59), rotated(box(0.06, 0.6, 1.04, C.sky, 0.64, 1.03, 0), 0, 0, 0.5),
    // Roof rack and bumpers.
    box(1.9, 0.04, 0.05, C.silver, -0.5, 1.48, 0.4), box(1.9, 0.04, 0.05, C.silver, -0.5, 1.48, -0.4),
    box(0.05, 0.14, 0.85, C.silver, -1.3, 1.42, 0), box(0.05, 0.14, 0.85, C.silver, 0.3, 1.42, 0),
    box(0.12, 0.14, 1.26, C.silver, 1.74, 0.38, 0), box(0.12, 0.14, 1.26, C.silver, -1.74, 0.38, 0),
    box(0.04, 0.12, 0.26, C.silver, 1.72, 0.62, 0.38),
  );
  for (const x of [-1.12, 1.12]) {
    for (const z of [-0.58, 0.58]) {
      const w = pivot('wheel', x, 0.3, z, rotated(cylinder(0.3, 0.3, 0.18, C.black, 0, 0, 0, 16), Math.PI / 2),
        rotated(cylinder(0.14, 0.14, 0.2, C.pearl, 0, 0, 0, 10), Math.PI / 2), box(0.22, 0.04, 0.02, C.slate, 0, 0, Math.sign(z) * 0.105));
      wheels.push(w);
      g.add(w);
    }
  }
  const lights = [box(0.06, 0.13, 0.22, glow(C.yellow), 1.71, 0.62, 0.42), box(0.06, 0.13, 0.22, glow(C.red), -1.71, 0.62, 0.42)];
  g.add(...lights);
  return { group: g, wheels, lights };
}

// ---- pickups and projectiles -----------------------------------------------------------

export const ITEM_LOOKS: Record<PowerupType, { colour: number; mark: string }> = {
  rapid: { colour: C.orange, mark: '>>' },
  spread: { colour: C.cyan, mark: '*' },
  vest: { colour: C.steel, mark: 'V' },
  sneakers: { colour: C.lime, mark: 'S' },
  radar: { colour: C.green, mark: '!' },
  oneup: { colour: C.magenta, mark: '1UP' },
  cinnabomb: { colour: C.brown, mark: '' },
  juice: { colour: C.gold, mark: '' },
  pretzel: { colour: C.tan, mark: '' },
};

export function buildItem(type: PowerupType): THREE.Group {
  const look = ITEM_LOOKS[type];
  const g = group(`item-${type}`);
  if (type === 'cinnabomb') {
    g.add(cylinder(0.26, 0.24, 0.2, C.tan, 0, 0, 0, 14), torus(0.14, 0.04, C.cream, 0, 0.11, 0).rotateX(Math.PI / 2), ball(0.07, C.white, 0, 0.14, 0));
  } else if (type === 'juice') {
    g.add(cylinder(0.18, 0.14, 0.38, C.orange, 0, 0, 0), cylinder(0.19, 0.19, 0.04, C.white, 0, 0.2, 0),
      rotated(box(0.03, 0.26, 0.03, C.red, 0.06, 0.3, 0), 0, 0, -0.35));
  } else if (type === 'pretzel') {
    g.add(torus(0.13, 0.05, C.tan, -0.11, 0, 0), torus(0.13, 0.05, C.tan, 0.11, 0, 0), torus(0.15, 0.05, C.brown, 0, 0.1, -0.02), ball(0.025, C.white, 0, 0.2, 0.06));
  } else {
    g.add(box(0.44, 0.44, 0.22, look.colour), box(0.5, 0.06, 0.24, C.white, 0, 0.23, 0), box(0.5, 0.06, 0.24, C.white, 0, -0.23, 0));
  }
  if (look.mark) {
    const mark = textPlane(look.mark, 0.4, 0.26, { color: C.white, background: C.black });
    mark.position.set(0, 0, 0.3);
    g.add(mark);
  } else {
    g.scale.setScalar(1.3);
  }
  return g;
}

export function buildCoin(gold: boolean): THREE.Group {
  const r = gold ? 0.17 : 0.12;
  return group('coin', rotated(cylinder(r, r, 0.04, glow(gold ? C.white : C.yellow), 0, r, 0, 12), Math.PI / 2),
    rotated(cylinder(r * 0.6, r * 0.6, 0.05, glow(gold ? C.yellow : C.gold), 0, r, 0, 12), Math.PI / 2));
}

export const buildBullet = (enemy: boolean): THREE.Group => group('bullet',
  box(0.24, 0.09, 0.09, glow(enemy ? 0xff4a86 : 0xfff27a)), box(0.3, 0.04, 0.04, glow(enemy ? C.maroon : C.orange, 0.7), -0.22, 0, 0),
  box(0.1, 0.12, 0.05, glow(C.white), 0.06, 0, 0.03));

// ---- the roof, skyline and car park ----------------------------------------------------

/** A tall dark tower with lit windows. */
export function buildSkyscraper(height: number, seed: number, width = 3.4): THREE.Group {
  const g = group('skyscraper', box(width, height, 1.2, C.ink, 0, height / 2, 0), box(width * 0.7, 0.5, 1.0, C.ink, 0, height + 0.25, 0),
    box(0.06, 1.3, 0.06, C.slate, 0, height + 1.1, 0), ball(0.08, glow(C.red), 0, height + 1.8, 0));
  const cols = Math.floor((width - 0.5) / 0.5);
  for (let r = 0; r < Math.floor((height - 0.6) / 0.55); r++) {
    for (let c = 0; c < cols; c++) {
      const v = (seed * 31 + r * 17 + c * 11 + r * c * 7) % 13;
      if (v > 6) continue;
      g.add(box(0.24, 0.28, 0.02, glow(v < 4 ? C.yellow : v === 4 ? C.sky : C.gold), -((cols - 1) * 0.5) / 2 + c * 0.5, 0.55 + r * 0.55, 0.62));
    }
  }
  return g;
}

export function buildCone(): THREE.Group {
  return group('cone', box(0.4, 0.05, 0.4, C.orange, 0, 0.025, 0), cylinder(0.04, 0.14, 0.5, C.orange, 0, 0.3, 0), cylinder(0.08, 0.1, 0.09, C.white, 0, 0.3, 0));
}
