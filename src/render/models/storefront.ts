// One storefront: sign, door coloured by role, and a display window each side.
// Local space: x centred, floor at y = 0, the shop face at z = -1.2.
import * as THREE from 'three';
import { STORE_SIGNS } from '../../data/copy';
import type { Role, StoreId, StorefrontDef } from '../../data/mall';
import { bake, box, glow, group, plane, textPlane, mat, rotated } from '../kit';
import { C } from '../palette';
import { DISPLAYS, type Display } from './displays';

export const FACE_Z = -1.2;
export const WINDOW_X = 1.5;
export const SILL = 0.2;

interface Trim {
  frame: number;
  accent: number;
  interior: number;
}

const TRIMS: Record<StoreId, Trim> = {
  forever: { frame: C.pearl, accent: C.magenta, interior: C.plum },
  radio: { frame: C.steel, accent: C.orange, interior: C.navy },
  crook: { frame: C.walnut, accent: C.gold, interior: C.sand },
  gamestonk: { frame: C.slate, accent: C.red, interior: C.dusk },
  kgb: { frame: C.maroon, accent: C.yellow, interior: C.sky },
  blockbluster: { frame: C.navy, accent: C.gold, interior: C.night },
  spenders: { frame: C.black, accent: C.lime, interior: C.night },
  sambaddy: { frame: C.black, accent: C.cyan, interior: C.purple },
  sharper: { frame: C.silver, accent: C.cyan, interior: C.navy },
  hotspy: { frame: C.red, accent: C.yellow, interior: C.cream },
  circuit: { frame: C.slate, accent: C.red, interior: C.night },
  footlock: { frame: C.white, accent: C.green, interior: C.forest },
  borderline: { frame: C.walnut, accent: C.tan, interior: C.walnut },
};

export const SIGN_COLOURS: Record<Role, number> = { target: 0xff6478, shop: 0x6cc4ff, closed: C.silver };

export interface Storefront {
  def: StorefrontDef;
  group: THREE.Group;
  displays: Display[];
  /** The door leaf, whose material shows the store's state. */
  door: THREE.Mesh | null;
  /** Dims the windows once the package has gone. */
  dim: THREE.Group;
  sale: THREE.Object3D;
}

export const DOOR_MATERIALS = {
  targetOn: new THREE.MeshBasicMaterial({ color: 0xff2e46 }),
  targetOff: new THREE.MeshBasicMaterial({ color: 0x9c0f2a }),
  shop: new THREE.MeshBasicMaterial({ color: 0x2f74ff }),
  dark: new THREE.MeshBasicMaterial({ color: 0x1d1830 }),
};

export function buildStorefront(def: StorefrontDef): Storefront {
  const trim = TRIMS[def.id];
  const g = group(`store-${def.id}`);
  const fixed = group('fixed');
  const z = FACE_Z;

  // The frame around the glass.
  for (const side of [-1, 1]) {
    fixed.add(
      box(1.62, SILL, 0.14, trim.frame, side * WINDOW_X, SILL / 2, z),
      box(0.15, 1.75, 0.16, trim.frame, side * 2.325, 0.875, z + 0.01),
      box(0.17, 1.75, 0.16, trim.frame, side * 0.665, 0.875, z + 0.01),
      // Window box: back, sides, floor and ceiling behind the glass.
      box(1.58, 1.62, 0.05, trim.interior, side * WINDOW_X, 0.9, z - 0.96),
      box(0.05, 1.5, 0.94, trim.interior, side * (WINDOW_X - 0.79), 0.92, z - 0.5),
      box(0.05, 1.5, 0.94, trim.interior, side * (WINDOW_X + 0.79), 0.92, z - 0.5),
      box(1.58, 0.05, 0.94, C.slate, side * WINDOW_X, SILL - 0.025, z - 0.5),
      box(1.58, 0.04, 0.12, glow(C.cream), side * WINDOW_X, 1.66, z - 0.12),
    );
  }
  fixed.add(box(4.8, 0.09, 0.18, trim.accent, 0, 1.73, z + 0.02));
  // Sign board and name.
  fixed.add(box(4.8, 0.66, 0.14, C.night, 0, 2.1, z - 0.02), box(4.8, 0.045, 0.2, trim.accent, 0, 2.45, z + 0.02));
  const sign = textPlane(def.name, 4.5, 0.46, { color: SIGN_COLOURS[def.role] });
  sign.position.set(0, 2.1, z + 0.07);
  fixed.add(sign);

  const displays = DISPLAYS[def.id].map((make, i) => {
    const d = make();
    d.group.position.set((i === 0 ? -1 : 1) * WINDOW_X, SILL, z - 0.06);
    g.add(d.group);
    return d;
  });

  // Glass with a diagonal glint.
  if (def.role !== 'closed') {
    for (const side of [-1, 1]) {
      fixed.add(plane(1.5, 1.44, mat(C.glass, { opacity: 0.07 }), side * WINDOW_X, 0.93, z + 0.015),
        rotated(plane(0.07, 1.2, glow(C.white, 0.14), side * WINDOW_X - 0.4, 0.95, z + 0.02), 0, 0, -0.55));
    }
  }

  // The doorway.
  let door: THREE.Mesh | null = null;
  fixed.add(box(1.16, 0.1, 0.12, trim.accent, 0, 1.66, z + 0.05), box(1.14, 1.7, 0.04, C.black, 0, 0.85, z - 0.06));
  if (def.role === 'closed') {
    const half = def.id === 'circuit';
    for (let i = 0; i < 13; i++) {
      const y = 0.065 + i * 0.125;
      if (half && y < 0.75) continue;
      fixed.add(box(1.08, 0.1, 0.05, i % 2 ? C.steel : C.silver, 0, y, z + 0.04));
    }
  } else {
    door = box(1.02, 1.6, 0.06, def.role === 'target' ? DOOR_MATERIALS.targetOn : DOOR_MATERIALS.shop, 0, 0.8, z + 0.03);
    door.name = 'door';
    g.add(door);
    fixed.add(
      box(0.76, 0.72, 0.02, mat(C.night, { opacity: 0.75 }), 0, 1.05, z + 0.075),
      box(0.05, 1.58, 0.03, C.pearl, 0, 0.8, z + 0.08),
      box(0.05, 0.2, 0.05, C.yellow, -0.1, 0.72, z + 0.1), box(0.05, 0.2, 0.05, C.yellow, 0.1, 0.72, z + 0.1));
  }

  g.add(bake(fixed));

  const dim = group('dim');
  for (const side of [-1, 1]) dim.add(plane(1.58, 1.5, glow(0x050310, 0.72), side * WINDOW_X, 0.92, z + 0.03));
  dim.visible = false;
  g.add(dim);

  const sale = textPlane(STORE_SIGNS.discount, 1.0, 0.3, { color: C.black, background: C.yellow, pad: 2 });
  sale.position.set(0, 1.42, z + 0.16);
  sale.rotation.z = -0.1;
  sale.visible = false;
  g.add(sale);

  g.position.set(def.x, def.floor * 3, 0);
  return { def, group: g, displays, door, dim, sale };
}
