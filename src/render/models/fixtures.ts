// Store furniture. Every model fits the one-unit cell it is solid in, and has a
// closed look and an opened (rummaged) look.
import * as THREE from 'three';
import type { ThemeId } from '../../data/stores';
import type { FixtureKind } from '../../rules/types';
import { ball, box, cylinder, glow, group, mat, pivot, rotated, textPlane, torus } from '../kit';
import { C } from '../palette';

type Parts = THREE.Object3D[];

const pick = <T>(list: readonly T[], i: number): T => list[((i % list.length) + list.length) % list.length];

const BRIGHT = [C.red, C.yellow, C.cyan, C.lime, C.magenta, C.orange, C.blue, C.pink] as const;

/** Bits strewn in front of a rummaged fixture. */
function litter(seed: number, colours: readonly number[], w = 0.16, h = 0.05, d = 0.12): Parts {
  return [0, 1, 2].map((i) => rotated(
    box(w, h, d, pick(colours, seed + i * 3), -0.3 + i * 0.3, h / 2 + i * 0.004, 0.37 - (i % 2) * 0.05),
    0, ((seed + i * 5) % 7) * 0.45, 0));
}

// ---- fashion ------------------------------------------------------------------

function garment(colour: number, x: number, y = 0.66, z = 0): THREE.Group {
  return pivot('garment', x, y, z,
    box(0.04, 0.05, 0.04, C.silver, 0, 0.27, 0),
    box(0.1, 0.18, 0.5, colour, 0, 0.14, 0),
    box(0.09, 0.3, 0.4, colour, 0, -0.09, 0));
}

function rack(seed: number, opened: boolean): Parts {
  const parts: Parts = [
    box(0.06, 1.02, 0.06, C.silver, -0.44, 0.51, 0), box(0.06, 1.02, 0.06, C.silver, 0.44, 0.51, 0),
    box(0.94, 0.05, 0.05, C.silver, 0, 1.0, 0), box(0.1, 0.06, 0.6, C.slate, -0.43, 0.03, 0),
    box(0.1, 0.06, 0.6, C.slate, 0.43, 0.03, 0),
  ];
  if (!opened) {
    for (let i = 0; i < 6; i++) parts.push(garment(pick(BRIGHT, seed + i), -0.34 + i * 0.136));
  } else {
    // Shoved to one end, with the rest on the floor.
    for (let i = 0; i < 3; i++) parts.push(rotated(garment(pick(BRIGHT, seed + i), -0.37 + i * 0.07), 0, 0, 0.12 * i));
    parts.push(...litter(seed, BRIGHT, 0.3, 0.08, 0.2), rotated(box(0.4, 0.07, 0.32, pick(BRIGHT, seed + 4), 0.2, 0.05, 0.05), 0, 0.7, 0));
  }
  return parts;
}

function clothesTable(seed: number, opened: boolean): Parts {
  const parts: Parts = [
    box(0.92, 0.07, 0.82, C.tan, 0, 0.55, 0), box(0.82, 0.5, 0.72, C.walnut, 0, 0.27, 0),
  ];
  if (!opened) {
    for (let i = 0; i < 4; i++) {
      const x = i % 2 ? 0.2 : -0.2;
      const z = i < 2 ? -0.18 : 0.18;
      for (let k = 0; k < 3; k++) parts.push(box(0.3, 0.055, 0.28, pick(BRIGHT, seed + i + k), x, 0.62 + k * 0.058, z));
    }
  } else {
    for (let i = 0; i < 6; i++) {
      parts.push(rotated(box(0.3, 0.05, 0.22, pick(BRIGHT, seed + i), -0.25 + (i % 3) * 0.25, 0.62 + (i % 2) * 0.05, -0.15 + (i % 2) * 0.3), 0, i, (i % 3 - 1) * 0.2));
    }
    parts.push(box(0.28, 0.4, 0.04, pick(BRIGHT, seed + 2), 0.12, 0.4, 0.42), ...litter(seed, BRIGHT));
  }
  return parts;
}

function fittingRoom(_seed: number, opened: boolean): Parts {
  const parts: Parts = [
    box(0.07, 1.55, 0.9, C.cream, -0.455, 0.775, 0), box(0.07, 1.55, 0.9, C.cream, 0.455, 0.775, 0),
    box(0.84, 1.55, 0.07, C.cream, 0, 0.775, -0.42), box(0.98, 0.08, 0.1, C.maroon, 0, 1.52, 0.42),
    box(0.84, 0.03, 0.8, C.plum, 0, 0.02, 0),
  ];
  if (!opened) {
    for (let i = 0; i < 7; i++) {
      parts.push(box(0.125, 1.28, 0.05 + (i % 2) * 0.035, i % 2 ? C.magenta : C.maroon, -0.36 + i * 0.12, 0.84, 0.4));
    }
  } else {
    for (let i = 0; i < 3; i++) parts.push(box(0.07, 1.28, 0.08, i % 2 ? C.magenta : C.maroon, -0.38 + i * 0.06, 0.84, 0.4));
    parts.push(box(0.5, 0.95, 0.03, glow(C.glass), 0.08, 0.8, -0.37), box(0.55, 1.0, 0.02, C.gold, 0.08, 0.8, -0.38),
      ...litter(3, BRIGHT, 0.24, 0.06, 0.16));
  }
  return parts;
}

// ---- electronics ------------------------------------------------------------------

function gadgetShelf(seed: number, opened: boolean): Parts {
  const parts: Parts = [
    box(0.94, 0.06, 0.6, C.slate, 0, 0.06, 0), box(0.94, 0.05, 0.6, C.slate, 0, 0.5, 0), box(0.94, 0.05, 0.6, C.slate, 0, 0.96, 0),
    box(0.05, 1.0, 0.6, C.steel, -0.47, 0.5, 0), box(0.05, 1.0, 0.6, C.steel, 0.47, 0.5, 0),
  ];
  for (let shelf = 0; shelf < 2; shelf++) {
    for (let i = 0; i < 3; i++) {
      const y = 0.24 + shelf * 0.45;
      if (opened && (i + shelf + seed) % 2 === 0) continue;
      const b = box(0.24, 0.28 - (i % 2) * 0.06, 0.4, pick([C.orange, C.cyan, C.yellow, C.silver], seed + i + shelf), -0.29 + i * 0.29, y, 0);
      if (opened) rotated(b, 0, 0.5, 0.25);
      parts.push(b, box(0.1, 0.04, 0.02, C.black, -0.29 + i * 0.29, y, 0.22));
    }
  }
  if (opened) parts.push(...litter(seed, [C.orange, C.cyan, C.black], 0.18, 0.12, 0.14));
  return parts;
}

function tvStack(seed: number, opened: boolean): Parts {
  const parts: Parts = [box(0.9, 0.18, 0.7, C.walnut, 0, 0.09, 0)];
  const sets: Array<[number, number, number, number]> = [[-0.22, 0.41, 0.42, 0.42], [0.23, 0.38, 0.42, 0.36], [0, 0.8, 0.54, 0.38]];
  sets.forEach(([x, y, w, h], i) => {
    parts.push(box(w, h, 0.45, C.slate, x, y, -0.02),
      box(w - 0.1, h - 0.1, 0.02, opened ? mat(C.black) : glow(pick([C.cyan, C.sky, C.lime], seed + i)), x, y, 0.215),
      box(0.04, 0.04, 0.02, glow(C.red), x + w / 2 - 0.05, y - h / 2 + 0.03, 0.225));
  });
  if (opened) {
    parts.push(rotated(box(0.38, 0.03, 0.28, C.steel, -0.2, 0.22, 0.34), -0.2, 0.4, 0),
      rotated(torus(0.1, 0.012, C.black, 0.25, 0.03, 0.36), Math.PI / 2),
      ...litter(seed, [C.yellow, C.slate], 0.1, 0.03, 0.08));
  }
  return parts;
}

// ---- toys ----------------------------------------------------------------------------

function bear(x: number, y: number, z: number, scale = 1): THREE.Group {
  const g = pivot('bear', x, y, z,
    ball(0.12, C.tan, 0, 0.12, 0), ball(0.09, C.tan, 0, 0.29, 0), ball(0.035, C.tan, -0.075, 0.36, 0),
    ball(0.035, C.tan, 0.075, 0.36, 0), ball(0.035, C.cream, 0, 0.27, 0.08),
    box(0.02, 0.02, 0.02, C.black, -0.035, 0.31, 0.085), box(0.02, 0.02, 0.02, C.black, 0.035, 0.31, 0.085),
    cylinder(0.075, 0.07, 0.1, C.black, 0, 0.43, 0));
  g.scale.setScalar(scale);
  return g;
}

function toyChest(seed: number, opened: boolean): Parts {
  const colour = pick([C.red, C.blue, C.green], seed);
  const parts: Parts = [
    box(0.86, 0.48, 0.62, colour, 0, 0.25, 0), box(0.9, 0.07, 0.66, C.yellow, 0, 0.1, 0),
    box(0.12, 0.14, 0.03, C.gold, 0, 0.36, 0.32),
  ];
  if (!opened) {
    parts.push(box(0.9, 0.14, 0.66, colour, 0, 0.56, 0), box(0.92, 0.04, 0.68, C.yellow, 0, 0.64, 0));
  } else {
    parts.push(pivot('lid', 0, 0.5, -0.31, rotated(box(0.9, 0.1, 0.62, colour, 0, 0.24, -0.02), -1.9)),
      box(0.78, 0.04, 0.54, C.black, 0, 0.495, 0), ball(0.09, C.cyan, -0.2, 0.55, 0.05),
      box(0.16, 0.16, 0.16, C.lime, 0.18, 0.55, 0.1), ...litter(seed, BRIGHT, 0.12, 0.1, 0.12));
  }
  return parts;
}

function bearBin(seed: number, opened: boolean): Parts {
  const parts: Parts = [box(0.86, 0.34, 0.66, C.purple, 0, 0.18, 0), box(0.9, 0.05, 0.7, C.yellow, 0, 0.36, 0)];
  if (!opened) {
    parts.push(bear(-0.24, 0.36, -0.1), bear(0.2, 0.36, -0.08, 1.1), bear(-0.02, 0.34, 0.16, 0.9));
  } else {
    parts.push(rotated(bear(-0.22, 0.4, -0.12), 0, 0, 1.2), box(0.72, 0.03, 0.52, C.black, 0, 0.39, 0),
      rotated(bear(0.22, 0.04, 0.36, 0.7), -1.35, 0, 0.5), ...litter(seed, BRIGHT, 0.1, 0.1, 0.1));
  }
  return parts;
}

function toyShelf(seed: number, opened: boolean): Parts {
  const parts: Parts = [
    box(0.06, 1.3, 0.5, C.blue, -0.45, 0.65, 0), box(0.06, 1.3, 0.5, C.blue, 0.45, 0.65, 0),
    box(0.9, 1.3, 0.05, C.sky, 0, 0.65, -0.24),
  ];
  for (let s = 0; s < 3; s++) parts.push(box(0.92, 0.05, 0.52, C.yellow, 0, 0.1 + s * 0.42, 0));
  parts.push(box(0.96, 0.08, 0.56, C.red, 0, 1.3, 0));
  const toys = group('toys');
  for (let s = 0; s < 3; s++) {
    for (let i = 0; i < 3; i++) {
      const x = -0.27 + i * 0.27;
      const y = 0.13 + s * 0.42;
      const kind = (seed + s + i) % 3;
      // Little wind-up robots, balls and blocks.
      if (kind === 0) {
        toys.add(box(0.13, 0.17, 0.12, pick(BRIGHT, seed + i), x, y + 0.09, 0.08),
          box(0.09, 0.08, 0.08, C.silver, x, y + 0.22, 0.08), box(0.02, 0.06, 0.02, C.gold, x, y + 0.29, 0.08));
      } else if (kind === 1) toys.add(ball(0.09, pick(BRIGHT, seed + s + i), x, y + 0.09, 0.08));
      else toys.add(box(0.15, 0.15, 0.15, pick(BRIGHT, seed + s * 2 + i), x, y + 0.08, 0.08));
    }
  }
  if (opened) {
    toys.children.forEach((t, i) => {
      if (i % 3 === 0) t.visible = false;
      else t.rotation.z = ((i % 5) - 2) * 0.25;
    });
    parts.push(...litter(seed, BRIGHT, 0.13, 0.11, 0.12));
  }
  parts.push(toys);
  return parts;
}

// ---- food court ---------------------------------------------------------------------

function fryer(seed: number, opened: boolean): Parts {
  const parts: Parts = [
    box(0.9, 0.62, 0.7, C.silver, 0, 0.31, 0), box(0.94, 0.06, 0.74, C.red, 0, 0.5, 0),
    box(0.1, 0.06, 0.03, C.black, -0.25, 0.3, 0.36), box(0.06, 0.06, 0.03, glow(C.lime), 0.25, 0.3, 0.36),
    box(0.7, 0.03, 0.48, C.slate, 0, 0.63, 0),
  ];
  if (!opened) {
    parts.push(box(0.72, 0.16, 0.5, C.pearl, 0, 0.73, 0), box(0.2, 0.05, 0.06, C.black, 0, 0.84, 0));
  } else {
    parts.push(rotated(box(0.72, 0.08, 0.46, C.pearl, 0, 0.9, -0.26), -1.25),
      box(0.62, 0.03, 0.4, C.gold, 0, 0.66, 0));
    for (let i = 0; i < 9; i++) {
      parts.push(rotated(box(0.035, 0.18, 0.035, C.yellow, -0.3 + i * 0.075, 0.72 + (i % 3) * 0.02, (i % 2) * 0.1 - 0.05), (i % 4) * 0.2, 0, (i % 5 - 2) * 0.25));
    }
    parts.push(...litter(seed, [C.yellow, C.red], 0.18, 0.03, 0.04));
  }
  return parts;
}

function coolCabinet(seed: number, opened: boolean): Parts {
  const parts: Parts = [box(0.84, 1.12, 0.5, C.cream, 0, 0.56, -0.1), box(0.9, 0.12, 0.58, C.yellow, 0, 1.12, -0.08)];
  const shelves: Parts = [];
  for (let s = 0; s < 3; s++) {
    shelves.push(box(0.7, 0.03, 0.04, C.slate, 0, 0.24 + s * 0.3, 0.16));
    for (let i = 0; i < 4; i++) {
      if (opened && (i + s + seed) % 3 === 0) continue;
      shelves.push(cylinder(0.05, 0.05, 0.18, pick([C.red, C.yellow, C.lime, C.orange], seed + s + i), -0.24 + i * 0.16, 0.34 + s * 0.3, 0.17));
    }
  }
  if (!opened) {
    parts.push(box(0.76, 0.96, 0.04, mat(C.glass, { opacity: 0.45 }), 0, 0.54, 0.23), box(0.04, 0.4, 0.05, C.red, 0.3, 0.55, 0.27), ...shelves);
  } else {
    parts.push(box(0.74, 0.92, 0.02, C.black, 0, 0.54, 0.15), ...shelves,
      pivot('door', -0.4, 0.54, 0.2, rotated(box(0.28, 0.96, 0.04, C.cream, 0.12, 0, 0.08), 0, -0.75, 0)),
      ...litter(seed, [C.red, C.yellow, C.lime], 0.08, 0.08, 0.16));
  }
  return parts;
}

// ---- sports -------------------------------------------------------------------------------

function sneaker(colour: number, x: number, y: number, z: number): THREE.Group {
  return pivot('sneaker', x, y, z,
    box(0.24, 0.05, 0.13, C.white, 0, 0.025, 0), box(0.17, 0.1, 0.12, colour, -0.025, 0.095, 0),
    box(0.09, 0.055, 0.12, colour, 0.075, 0.07, 0), box(0.1, 0.02, 0.125, C.white, -0.02, 0.1, 0));
}

function shoeShelf(seed: number, opened: boolean): Parts {
  const parts: Parts = [box(0.96, 1.1, 0.12, C.forest, 0, 0.55, -0.4)];
  for (let s = 0; s < 3; s++) {
    parts.push(box(0.92, 0.04, 0.42, C.pearl, 0, 0.18 + s * 0.34, -0.15));
    for (let i = 0; i < 3; i++) {
      if (opened && (i + s * 2 + seed) % 3 === 0) continue;
      const shoe = sneaker(pick(BRIGHT, seed + s + i * 2), -0.29 + i * 0.29, 0.2 + s * 0.34, -0.1);
      if (opened) shoe.rotation.y = ((i + s) % 4 - 1.5) * 0.5;
      parts.push(shoe);
    }
  }
  if (opened) {
    parts.push(rotated(box(0.3, 0.14, 0.2, C.orange, -0.2, 0.08, 0.28), 0, 0.5, 0),
      rotated(box(0.31, 0.03, 0.21, C.walnut, 0.22, 0.02, 0.34), 0, -0.4, 0), sneaker(C.red, 0.2, 0.04, 0.2));
  } else {
    parts.push(box(0.28, 0.14, 0.2, C.orange, -0.25, 0.07, 0.15), box(0.28, 0.14, 0.2, C.orange, 0.1, 0.07, 0.18));
  }
  return parts;
}

function ballBin(seed: number, opened: boolean): Parts {
  const parts: Parts = [];
  for (const [x, z] of [[-0.4, -0.34], [0.4, -0.34], [-0.4, 0.34], [0.4, 0.34]]) parts.push(box(0.05, 0.62, 0.05, C.silver, x, 0.31, z));
  for (const y of [0.14, 0.58]) {
    parts.push(box(0.84, 0.04, 0.04, C.silver, 0, y, -0.34), box(0.84, 0.04, 0.04, C.silver, 0, y, 0.34),
      box(0.04, 0.04, 0.72, C.silver, -0.4, y, 0), box(0.04, 0.04, 0.72, C.silver, 0.4, y, 0));
  }
  const spots: Array<[number, number, number]> = [[-0.2, 0.3, -0.14], [0.18, 0.3, -0.12], [-0.12, 0.3, 0.17], [0.22, 0.3, 0.18], [0, 0.58, 0], [-0.22, 0.6, 0.08]];
  spots.forEach(([x, y, z], i) => {
    if (opened && i > 2) return;
    parts.push(ball(0.17, i % 3 === 2 ? C.white : C.orange, x, y, z), torus(0.17, 0.007, C.walnut, x, y, z));
  });
  if (opened) parts.push(ball(0.12, C.orange, -0.3, 0.12, 0.37), ball(0.11, C.white, 0.18, 0.11, 0.38), ...litter(seed, [C.white], 0.1, 0.02, 0.08));
  return parts;
}

// ---- music ---------------------------------------------------------------------------------

function recordBin(seed: number, opened: boolean): Parts {
  const parts: Parts = [
    box(0.9, 0.5, 0.74, C.walnut, 0, 0.25, 0), box(0.94, 0.05, 0.78, C.magenta, 0, 0.5, 0),
    box(0.8, 0.02, 0.64, C.black, 0, 0.53, 0),
  ];
  for (let i = 0; i < 8; i++) {
    const sleeve = box(0.36, 0.3, 0.03, pick(BRIGHT, seed + i), i % 2 ? 0.2 : -0.2, 0.67, -0.24 + Math.floor(i / 2) * 0.16);
    if (opened) rotated(sleeve, i % 3 === 0 ? -1.2 : -0.35, 0, (i % 4 - 1.5) * 0.35);
    else sleeve.rotation.x = -0.14;
    parts.push(sleeve);
  }
  if (opened) {
    for (let i = 0; i < 3; i++) parts.push(cylinder(0.12, 0.12, 0.015, C.black, -0.28 + i * 0.27, 0.02 + i * 0.01, 0.36, 14),
      cylinder(0.04, 0.04, 0.02, pick(BRIGHT, i), -0.28 + i * 0.27, 0.028 + i * 0.01, 0.36));
  }
  return parts;
}

function tapeRack(seed: number, opened: boolean): Parts {
  const parts: Parts = [box(0.88, 1.08, 0.1, C.navy, 0, 0.54, -0.3), box(0.94, 0.1, 0.5, C.slate, 0, 0.05, -0.12)];
  for (let s = 0; s < 4; s++) {
    parts.push(box(0.86, 0.03, 0.26, C.silver, 0, 0.2 + s * 0.23, -0.16));
    for (let i = 0; i < 6; i++) {
      if (opened && (i * 3 + s + seed) % 4 === 0) continue;
      const tape = box(0.1, 0.16, 0.12, pick(BRIGHT, seed + s * 2 + i), -0.33 + i * 0.132, 0.3 + s * 0.23, -0.14);
      if (opened) tape.rotation.z = ((i + s) % 3 - 1) * 0.4;
      parts.push(tape);
    }
  }
  if (opened) parts.push(...litter(seed, BRIGHT, 0.17, 0.05, 0.11), ...litter(seed + 4, BRIGHT, 0.1, 0.04, 0.07));
  return parts;
}

// ---- gadgets -------------------------------------------------------------------------------

function pedestal(seed: number, opened: boolean): Parts {
  const parts: Parts = [
    cylinder(0.3, 0.38, 0.14, C.slate, 0, 0.07, 0, 14), cylinder(0.16, 0.16, 0.46, C.pearl, 0, 0.36, 0, 12),
    cylinder(0.34, 0.34, 0.08, C.silver, 0, 0.63, 0, 14),
  ];
  const colour = pick([C.cyan, C.lime, C.magenta, C.yellow], seed);
  if (!opened) {
    parts.push(box(0.2, 0.14, 0.2, C.black, 0, 0.76, 0), ball(0.08, glow(colour), 0, 0.9, 0),
      ball(0.29, mat(C.glass, { opacity: 0.28 }), 0, 0.78, 0, 14), box(0.06, 0.05, 0.06, C.gold, 0, 1.08, 0));
  } else {
    parts.push(box(0.2, 0.03, 0.2, C.black, 0, 0.69, 0),
      rotated(ball(0.24, mat(C.glass, { opacity: 0.32 }), 0.18, 0.24, 0.22, 12), 0.5, 0, 0.5),
      rotated(box(0.18, 0.12, 0.16, C.black, -0.24, 0.07, 0.34), 0, 0.5, 0.3), ball(0.05, colour, -0.02, 0.05, 0.42));
  }
  return parts;
}

function gadgetCabinet(seed: number, opened: boolean): Parts {
  const parts: Parts = [box(0.9, 0.8, 0.56, C.navy, 0, 0.4, -0.12), box(0.94, 0.05, 0.6, C.silver, 0, 0.82, -0.12)];
  for (let i = 0; i < 3; i++) {
    const y = 0.17 + i * 0.24;
    const pull = opened ? 0.12 + ((i + seed) % 3) * 0.1 : 0;
    parts.push(box(0.8, 0.2, 0.3, C.steel, 0, y, 0.02 + pull), box(0.2, 0.035, 0.03, C.yellow, 0, y, 0.18 + pull));
    if (opened) parts.push(box(0.7, 0.02, 0.2, C.black, 0, y + 0.105, 0.04 + pull));
  }
  if (!opened) {
    parts.push(box(0.26, 0.1, 0.22, C.black, -0.2, 0.9, -0.1), ball(0.1, glow(pick([C.cyan, C.magenta], seed)), 0.22, 0.95, -0.1));
  } else parts.push(...litter(seed, [C.silver, C.cyan, C.black], 0.11, 0.07, 0.09));
  return parts;
}

// ---- novelty (black light) ------------------------------------------------------------------

const NEON = [C.magenta, C.lime, C.cyan, C.yellow, C.orange] as const;

function lavaTable(seed: number, opened: boolean): Parts {
  const parts: Parts = [box(0.84, 0.07, 0.74, C.black, 0, 0.5, 0), box(0.12, 0.48, 0.12, C.plum, 0, 0.24, 0),
    box(0.92, 0.05, 0.06, glow(pick(NEON, seed)), 0, 0.5, 0.39)];
  const lamp = (x: number, z: number, c: number): THREE.Group => pivot('lamp', x, 0.54, z,
    cylinder(0.08, 0.12, 0.1, C.silver, 0, 0.05, 0), cylinder(0.065, 0.1, 0.38, glow(c, 0.55), 0, 0.29, 0),
    ball(0.045, glow(C.yellow), 0.01, 0.2, 0.05), ball(0.035, glow(C.yellow), -0.01, 0.37, 0.04),
    cylinder(0.04, 0.07, 0.08, C.silver, 0, 0.52, 0));
  if (!opened) parts.push(lamp(-0.22, 0, pick(NEON, seed)), lamp(0.22, -0.1, pick(NEON, seed + 2)));
  else {
    parts.push(rotated(lamp(-0.1, 0.06, pick(NEON, seed)), 0, 0, -1.45), box(0.4, 0.015, 0.2, glow(pick(NEON, seed), 0.7), 0.12, 0.545, 0.1),
      box(0.34, 0.34, 0.03, C.purple, 0.24, 0.34, 0.39), ...litter(seed, NEON, 0.12, 0.04, 0.1));
  }
  return parts;
}

function gagBin(seed: number, opened: boolean): Parts {
  const parts: Parts = [box(0.84, 0.44, 0.62, C.purple, 0, 0.22, 0), box(0.88, 0.05, 0.66, glow(pick(NEON, seed + 1)), 0, 0.46, 0)];
  if (!opened) {
    for (let i = 0; i < 6; i++) {
      parts.push(rotated(cylinder(0.065, 0.065, 0.55, glow(pick(NEON, seed + i)), -0.27 + (i % 3) * 0.27, 0.72, i < 3 ? -0.14 : 0.12), 0, 0, (i % 3 - 1) * 0.1));
    }
  } else {
    for (let i = 0; i < 2; i++) parts.push(rotated(cylinder(0.065, 0.065, 0.55, glow(pick(NEON, seed + i)), -0.24 + i * 0.5, 0.66, -0.1), 0, 0, (i * 2 - 1) * 0.6));
    parts.push(box(0.5, 0.012, 0.3, glow(pick(NEON, seed + 3)), -0.08, 0.02, 0.33), ball(0.09, C.pink, 0.3, 0.09, 0.38),
      box(0.72, 0.03, 0.5, C.black, 0, 0.485, 0));
  }
  return parts;
}

// ---- games ------------------------------------------------------------------------------------

function gameShelf(seed: number, opened: boolean): Parts {
  const parts: Parts = [box(0.92, 1.05, 0.14, C.black, 0, 0.53, -0.34), box(0.96, 0.08, 0.5, C.red, 0, 0.04, -0.15)];
  for (let s = 0; s < 3; s++) {
    parts.push(box(0.9, 0.03, 0.3, C.slate, 0, 0.16 + s * 0.31, -0.14));
    for (let i = 0; i < 5; i++) {
      if (opened && (i + s * 3 + seed) % 3 === 0) continue;
      const game = box(0.14, 0.22, 0.06, pick(BRIGHT, seed + s + i), -0.32 + i * 0.16, 0.29 + s * 0.31, -0.06);
      if (opened) game.rotation.z = ((i + s) % 3 - 1) * 0.45;
      parts.push(game);
    }
  }
  if (opened) parts.push(...litter(seed, BRIGHT, 0.14, 0.04, 0.2));
  return parts;
}

function consoleKiosk(seed: number, opened: boolean): Parts {
  const parts: Parts = [
    box(0.72, 0.6, 0.6, C.red, 0, 0.3, -0.05), box(0.8, 0.07, 0.68, C.black, 0, 0.63, -0.05),
    box(0.56, 0.4, 0.14, C.slate, 0, 0.9, -0.26),
    box(0.46, 0.3, 0.02, opened ? mat(C.black) : glow(pick([C.lime, C.sky, C.pink], seed)), 0, 0.9, -0.18),
  ];
  if (!opened) {
    parts.push(box(0.36, 0.1, 0.24, C.silver, -0.1, 0.72, 0.05), box(0.14, 0.05, 0.09, C.black, 0.24, 0.69, 0.17));
  } else {
    parts.push(box(0.5, 0.4, 0.02, C.black, 0, 0.3, 0.26), rotated(box(0.5, 0.03, 0.3, C.maroon, -0.1, 0.1, 0.34), -0.25, 0.25, 0),
      rotated(box(0.36, 0.1, 0.24, C.silver, 0.18, 0.72, 0.02), 0, 0.6, 0.15), ...litter(seed, [C.silver, C.black], 0.1, 0.03, 0.1));
  }
  return parts;
}

type Builder = (seed: number, opened: boolean) => Parts;

const THEMES: Record<ThemeId, Partial<Record<FixtureKind, Builder>>> = {
  fashion: { '1': rack, '2': clothesTable, F: fittingRoom },
  electronics: { '1': gadgetShelf, '2': tvStack },
  toys: { '1': toyChest, '2': bearBin, Y: toyShelf },
  food: { '1': fryer, '2': coolCabinet },
  sports: { '1': shoeShelf, '2': ballBin },
  music: { '1': recordBin, '2': tapeRack },
  gadgets: { '1': pedestal, '2': gadgetCabinet },
  novelty: { '1': lavaTable, '2': gagBin },
  games: { '1': gameShelf, '2': consoleKiosk },
};

/** The searchable fixture kinds a theme has models for. */
export const themeKinds = (theme: ThemeId): FixtureKind[] => Object.keys(THEMES[theme]) as FixtureKind[];

/** Nudge strewn pieces back so nothing leaves the fixture's own cell. */
function tuck(root: THREE.Group): THREE.Group {
  const bounds = new THREE.Box3();
  for (const part of root.children) {
    part.updateMatrixWorld(true);
    bounds.setFromObject(part);
    part.position.x += Math.max(0, -0.51 - bounds.min.x) - Math.max(0, bounds.max.x - 0.51);
    part.position.z += Math.max(0, -0.51 - bounds.min.z) - Math.max(0, bounds.max.z - 0.51);
  }
  return root;
}

export function buildFixture(theme: ThemeId, kind: FixtureKind, opened: boolean, seed = 0): THREE.Group {
  const builder = THEMES[theme][kind];
  if (!builder) throw new Error(`no ${kind} fixture in theme ${theme}`);
  return tuck(group(`${theme}-${kind}-${opened ? 'open' : 'closed'}`, ...builder(seed, opened)));
}

// ---- solid, unsearchable furniture --------------------------------------------------

export interface ThemeStyle {
  floor: [number, number];
  wall: number;
  stripe: number;
  counter: number;
  counterTop: number;
  pattern: 'check' | 'plank' | 'dots' | 'grid' | 'diamond';
  /** Dimmer ambient light (black-light and games). */
  mood?: number;
}

export const THEME_STYLES: Record<ThemeId, ThemeStyle> = {
  fashion: { floor: [C.cream, C.pink], wall: C.lavender, stripe: C.magenta, counter: C.maroon, counterTop: C.purple, pattern: 'diamond' },
  electronics: { floor: [C.silver, C.steel], wall: C.sky, stripe: C.orange, counter: C.slate, counterTop: C.orange, pattern: 'grid' },
  toys: { floor: [C.yellow, C.sand], wall: C.mint, stripe: C.red, counter: C.blue, counterTop: C.yellow, pattern: 'check' },
  food: { floor: [C.white, C.coral], wall: C.cream, stripe: C.yellow, counter: C.red, counterTop: C.white, pattern: 'check' },
  sports: { floor: [C.sand, C.tan], wall: C.pearl, stripe: C.green, counter: C.forest, counterTop: C.white, pattern: 'plank' },
  music: { floor: [0x7a66bc, 0x8e66a8], wall: C.silver, stripe: C.magenta, counter: C.black, counterTop: C.cyan, pattern: 'dots', mood: 0.95 },
  gadgets: { floor: [C.pearl, C.mint], wall: C.teal, stripe: C.cyan, counter: C.navy, counterTop: C.silver, pattern: 'grid' },
  novelty: { floor: [0x3f2f7e, 0x57429c], wall: C.plum, stripe: C.lime, counter: C.black, counterTop: C.magenta, pattern: 'diamond', mood: 0.88 },
  games: { floor: [0x39589e, 0x55489c], wall: C.slate, stripe: C.red, counter: C.red, counterTop: C.silver, pattern: 'check', mood: 0.95 },
};

export function buildCounter(theme: ThemeId, seed = 0): THREE.Group {
  const s = THEME_STYLES[theme];
  const parts: Parts = [
    box(0.98, 0.58, 0.72, s.counter, 0, 0.29, 0), box(1.0, 0.08, 0.82, s.counterTop, 0, 0.62, 0),
    box(0.98, 0.07, 0.02, s.stripe, 0, 0.36, 0.365),
  ];
  if (seed % 3 === 0) parts.push(box(0.28, 0.16, 0.24, C.slate, 0.1, 0.74, -0.08), box(0.2, 0.08, 0.02, glow(C.lime), 0.1, 0.78, 0.05));
  if (seed % 3 === 1 && theme === 'food') parts.push(cylinder(0.1, 0.12, 0.26, C.yellow, -0.2, 0.79, 0), ball(0.07, C.orange, 0.2, 0.72, 0.1));
  return group('counter', ...parts);
}

export function buildDecor(theme: ThemeId, seed = 0): THREE.Group {
  const parts: Parts = [];
  if (theme === 'fashion') {
    // A mannequin on a plinth.
    const outfit = pick(BRIGHT, seed);
    parts.push(cylinder(0.32, 0.34, 0.1, C.slate, 0, 0.05, 0), cylinder(0.03, 0.03, 0.4, C.silver, 0, 0.3, 0),
      cylinder(0.1, 0.26, 0.42, outfit, 0, 0.66, 0), box(0.28, 0.2, 0.16, outfit, 0, 0.95, 0),
      ball(0.11, C.cream, 0, 1.18, 0));
  } else if (theme === 'toys') {
    parts.push(box(0.6, 0.3, 0.6, C.green, 0, 0.15, 0), cylinder(0.001, 0.26, 0.45, C.white, 0, 0.52, 0), bear(0.18, 0.3, 0.18, 0.8));
  } else if (theme === 'sports') {
    parts.push(box(0.9, 0.1, 0.46, C.tan, 0, 0.36, 0), box(0.08, 0.34, 0.4, C.slate, -0.36, 0.17, 0),
      box(0.08, 0.34, 0.4, C.slate, 0.36, 0.17, 0), sneaker(C.red, 0.1, 0.41, 0));
  } else if (theme === 'food') {
    parts.push(cylinder(0.06, 0.08, 0.5, C.silver, 0, 0.25, 0), cylinder(0.36, 0.36, 0.06, C.white, 0, 0.53, 0, 14),
      cylinder(0.07, 0.05, 0.18, C.yellow, 0.1, 0.65, 0.05), box(0.04, 0.12, 0.04, C.red, 0.12, 0.76, 0.05));
  } else {
    // A planter or display stand.
    parts.push(cylinder(0.3, 0.24, 0.34, C.coral, 0, 0.17, 0, 10), ball(0.27, C.forest, 0, 0.54, 0), ball(0.18, C.green, 0.12, 0.68, 0.06));
  }
  return group('decor', ...parts);
}

export function buildPillar(theme: ThemeId): THREE.Group {
  const s = THEME_STYLES[theme];
  return group('pillar', box(0.98, 0.92, 0.98, s.wall, 0, 0.46, 0), box(1.0, 0.1, 1.0, s.stripe, 0, 0.7, 0),
    box(0.9, 0.05, 0.9, s.counterTop, 0, 0.94, 0));
}

/** A demo TV on a stand; the screen is named so it can flicker. */
export function buildDemoTv(): THREE.Group {
  const screen = box(0.56, 0.38, 0.02, glow(C.sky), 0, 0.86, 0.27);
  screen.name = 'screen';
  return group('demotv', box(0.6, 0.4, 0.5, C.walnut, 0, 0.2, 0), box(0.74, 0.56, 0.5, C.slate, 0, 0.85, 0), screen,
    box(0.03, 0.2, 0.03, C.silver, -0.15, 1.22, 0), box(0.03, 0.2, 0.03, C.silver, 0.15, 1.22, 0));
}

/** The listening booth floor tile. */
export function buildListeningBooth(): THREE.Group {
  const sign = textPlane('SIDE B', 0.8, 0.22, { color: C.yellow, background: C.black });
  sign.position.set(0, 1.25, -0.44);
  return group('booth', box(0.9, 0.04, 0.9, C.magenta, 0, 0.02, 0), cylinder(0.32, 0.32, 0.02, glow(C.cyan), 0, 0.05, 0, 16),
    box(0.9, 1.1, 0.06, C.navy, 0, 0.55, -0.47), sign, torus(0.17, 0.03, C.black, 0, 0.82, -0.4),
    box(0.1, 0.14, 0.09, C.red, -0.17, 0.76, -0.4), box(0.1, 0.14, 0.09, C.red, 0.17, 0.76, -0.4));
}
