// Jointed low-poly characters and the poses that animate them. Models face +Z,
// with their feet at the origin; the agent stands about 1.5 units tall.
import * as THREE from 'three';
import { ball, box, cylinder, glow, group, mat, pivot, rotated } from '../kit';
import { C } from '../palette';

export type CharacterKind = 'agent' | 'spy' | 'janitor' | 'walkerA' | 'walkerB' | 'cop' | 'clerk';

export type Pose =
  | 'idle' | 'walk' | 'aim' | 'aimLow' | 'duck' | 'duckAim' | 'jump' | 'kick' | 'land' | 'hang' | 'selfie'
  | 'search' | 'hold' | 'slide' | 'stun' | 'die' | 'powerwalk' | 'mop' | 'ride' | 'whistle';

export const POSES: Record<CharacterKind, readonly Pose[]> = {
  agent: ['idle', 'walk', 'aim', 'duck', 'duckAim', 'jump', 'kick', 'land', 'hang', 'selfie', 'search', 'hold', 'slide', 'stun', 'die'],
  spy: ['idle', 'walk', 'aim', 'aimLow', 'duck', 'slide', 'stun', 'die'],
  janitor: ['walk', 'mop'],
  walkerA: ['powerwalk', 'stun'],
  walkerB: ['powerwalk', 'stun'],
  cop: ['ride', 'whistle'],
  clerk: ['idle', 'hold'],
};

export interface Rig {
  kind: CharacterKind;
  root: THREE.Group;
  body: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  foreL: THREE.Group;
  foreR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  shinL: THREE.Group;
  shinR: THREE.Group;
  /** Coat flaps that swing and fold. */
  hem: THREE.Group[];
  gun: THREE.Object3D | null;
  phone: THREE.Object3D | null;
  extra: THREE.Object3D | null;
}

const HIP_Y = 0.64;

interface Look {
  skin: number;
  top: number;
  trim: number;
  legs: number;
  shoes: number;
  sleeves: number;
}

const LOOKS: Record<CharacterKind, Look> = {
  agent: { skin: C.skin, top: C.red, trim: C.maroon, legs: C.navy, shoes: C.black, sleeves: C.red },
  spy: { skin: C.skin, top: C.suit, trim: C.black, legs: C.suit, shoes: C.black, sleeves: C.suit },
  janitor: { skin: C.tanSkin, top: C.teal, trim: C.forest, legs: C.teal, shoes: C.walnut, sleeves: C.teal },
  walkerA: { skin: C.skin, top: C.magenta, trim: C.white, legs: C.magenta, shoes: C.white, sleeves: C.magenta },
  walkerB: { skin: C.tanSkin, top: C.cyan, trim: C.white, legs: C.cyan, shoes: C.white, sleeves: C.cyan },
  cop: { skin: C.skin, top: C.blue, trim: C.navy, legs: C.navy, shoes: C.black, sleeves: C.blue },
  clerk: { skin: C.skin, top: C.walnut, trim: C.tan, legs: C.walnut, shoes: C.black, sleeves: C.walnut },
};

function leg(look: Look, side: number): { legG: THREE.Group; shin: THREE.Group } {
  const shin = pivot('shin', 0, -0.32, 0,
    box(0.15, 0.28, 0.16, look.legs, 0, -0.12, 0),
    box(0.17, 0.09, 0.27, look.shoes, 0, -0.275, 0.045));
  const legG = pivot(side < 0 ? 'legL' : 'legR', side * 0.11, 0, 0,
    box(0.18, 0.34, 0.19, look.legs, 0, -0.16, 0), shin);
  return { legG, shin };
}

function arm(look: Look, side: number): { armG: THREE.Group; fore: THREE.Group } {
  const fore = pivot('fore', 0, -0.23, 0,
    box(0.115, 0.22, 0.13, look.sleeves, 0, -0.09, 0),
    box(0.1, 0.1, 0.11, look.skin, 0, -0.245, 0));
  const armG = pivot(side < 0 ? 'armL' : 'armR', side * 0.285, 0.38, 0,
    box(0.13, 0.27, 0.15, look.sleeves, 0, -0.11, 0), fore);
  return { armG, fore };
}

function face(skin: number): THREE.Group {
  return group('face',
    box(0.3, 0.28, 0.28, skin, 0, 0.17, 0),
    box(0.1, 0.07, 0.1, skin, 0, 0.02, 0),
    box(0.045, 0.045, 0.02, C.black, -0.07, 0.19, 0.142),
    box(0.045, 0.045, 0.02, C.black, 0.07, 0.19, 0.142),
    box(0.05, 0.04, 0.04, skin, 0, 0.14, 0.155),
    box(0.1, 0.022, 0.015, C.maroon, 0, 0.085, 0.142));
}

function gunModel(): THREE.Group {
  return pivot('gun', 0, -0.27, 0,
    box(0.075, 0.24, 0.09, C.slate, 0, -0.1, 0.015),
    box(0.07, 0.08, 0.13, C.black, 0, -0.02, -0.06),
    box(0.05, 0.03, 0.06, C.silver, 0, -0.2, 0.05));
}

export function buildCharacter(kind: CharacterKind): Rig {
  const look = LOOKS[kind];
  const left = leg(look, -1);
  const right = leg(look, 1);
  const armL = arm(look, -1);
  const armR = arm(look, 1);
  const head = pivot('head', 0, 0.46, 0, face(look.skin));
  const torso = pivot('torso', 0, HIP_Y, 0,
    box(0.44, 0.46, 0.27, look.top, 0, 0.22, 0), head, armL.armG, armR.armG);
  const hips = pivot('hips', 0, HIP_Y, 0, left.legG, right.legG,
    box(0.4, 0.12, 0.24, look.legs, 0, -0.02, 0));
  const body = group('body', hips, torso);
  const root = group(kind, body);
  const hem: THREE.Group[] = [];
  let gun: THREE.Object3D | null = null;
  let phone: THREE.Object3D | null = null;
  let extra: THREE.Object3D | null = null;

  const flap = (name: string, x: number, z: number, w: number, d: number, colour: number): void => {
    const f = pivot(name, x, 0.05, z, box(w, 0.4, d, colour, 0, -0.19, 0));
    hips.add(f);
    hem.push(f);
  };

  if (kind === 'agent') {
    // The red trench coat, with a hem that swings and folds.
    flap('hemBack', 0, -0.155, 0.48, 0.06, C.red);
    flap('hemFrontL', -0.145, 0.15, 0.19, 0.055, C.red);
    flap('hemFrontR', 0.145, 0.15, 0.19, 0.055, C.red);
    flap('hemSideL', -0.235, 0, 0.055, 0.29, C.maroon);
    flap('hemSideR', 0.235, 0, 0.055, 0.29, C.maroon);
    torso.add(
      box(0.46, 0.07, 0.29, C.maroon, 0, 0.05, 0),
      box(0.07, 0.07, 0.02, C.yellow, 0, 0.05, 0.155),
      box(0.11, 0.2, 0.02, C.cream, 0, 0.33, 0.137),
      rotated(box(0.09, 0.24, 0.035, C.maroon, -0.1, 0.33, 0.145), 0, 0, -0.4),
      rotated(box(0.09, 0.24, 0.035, C.maroon, 0.1, 0.33, 0.145), 0, 0, 0.4),
      box(0.3, 0.09, 0.06, C.red, 0, 0.45, -0.13));
    head.add(
      box(0.33, 0.1, 0.32, C.hair, 0, 0.34, -0.005),
      box(0.33, 0.24, 0.09, C.hair, 0, 0.22, -0.12),
      box(0.05, 0.16, 0.2, C.hair, -0.155, 0.25, -0.04),
      box(0.05, 0.16, 0.2, C.hair, 0.155, 0.25, -0.04),
      rotated(box(0.24, 0.07, 0.07, C.hair, 0.02, 0.325, 0.14), 0, 0, -0.18));
    gun = gunModel();
    armR.fore.add(gun);
    phone = pivot('phone', 0, -0.3, 0.03,
      box(0.13, 0.2, 0.035, C.black), box(0.1, 0.15, 0.01, glow(C.cyan), 0, 0, -0.022));
    armR.fore.add(phone);
  } else if (kind === 'spy') {
    torso.add(
      box(0.13, 0.26, 0.02, C.white, 0, 0.3, 0.136),
      box(0.045, 0.23, 0.015, C.black, 0, 0.28, 0.15),
      rotated(box(0.09, 0.28, 0.03, C.black, -0.11, 0.31, 0.14), 0, 0, -0.35),
      rotated(box(0.09, 0.28, 0.03, C.black, 0.11, 0.31, 0.14), 0, 0, 0.35),
      box(0.52, 0.09, 0.29, C.suit, 0, 0.42, 0),
      box(0.46, 0.1, 0.29, C.suit, 0, -0.01, 0));
    // Fedora with a wide brim, and sunglasses: readable in silhouette.
    head.add(
      cylinder(0.29, 0.29, 0.04, C.black, 0, 0.315, 0.01, 14),
      cylinder(0.15, 0.18, 0.17, C.suit, 0, 0.41, 0, 12),
      cylinder(0.183, 0.183, 0.04, C.slate, 0, 0.355, 0, 12),
      box(0.34, 0.075, 0.035, C.black, 0, 0.2, 0.155),
      box(0.035, 0.05, 0.16, C.black, -0.162, 0.2, 0.08),
      box(0.035, 0.05, 0.16, C.black, 0.162, 0.2, 0.08),
      box(0.04, 0.022, 0.01, glow(C.white), -0.1, 0.215, 0.175));
    gun = gunModel();
    armR.fore.add(gun);
  } else if (kind === 'janitor') {
    head.add(box(0.32, 0.1, 0.3, C.steel, 0, 0.34, 0), box(0.24, 0.03, 0.14, C.steel, 0, 0.3, 0.19),
      box(0.16, 0.05, 0.03, C.slate, 0, 0.1, 0.15));
    torso.add(box(0.1, 0.1, 0.02, C.yellow, -0.1, 0.32, 0.14));
    extra = pivot('mop', 0.12, 0.72, 0.34,
      rotated(cylinder(0.022, 0.022, 1.15, C.tan, 0, -0.14, 0.1), -0.45),
      box(0.36, 0.09, 0.2, C.pearl, 0, -0.67, 0.36));
    body.add(extra);
  } else if (kind === 'walkerA' || kind === 'walkerB') {
    head.add(
      box(0.33, 0.07, 0.31, kind === 'walkerA' ? C.cyan : C.yellow, 0, 0.29, 0),
      box(0.3, 0.1, 0.28, C.pearl, 0, 0.35, -0.02),
      box(0.32, 0.18, 0.08, C.pearl, 0, 0.22, -0.12));
    if (kind === 'walkerA') head.add(ball(0.1, C.pearl, 0, 0.4, -0.1));
    torso.add(box(0.06, 0.44, 0.015, C.white, 0, 0.22, 0.142),
      box(0.455, 0.06, 0.285, C.white, 0, 0.36, 0));
  } else if (kind === 'cop') {
    head.add(
      ball(0.2, C.white, 0, 0.32, 0, 12),
      box(0.36, 0.05, 0.34, C.white, 0, 0.29, 0.01),
      box(0.07, 0.07, 0.02, C.gold, 0, 0.36, 0.19),
      box(0.2, 0.06, 0.04, C.walnut, 0, 0.1, 0.15));
    torso.add(box(0.1, 0.1, 0.02, C.gold, -0.1, 0.33, 0.14), box(0.46, 0.07, 0.29, C.black, 0, 0.03, 0));
    extra = group('segway',
      rotated(cylinder(0.24, 0.24, 0.1, C.black, -0.36, 0.24, 0, 14), 0, 0, Math.PI / 2),
      rotated(cylinder(0.24, 0.24, 0.1, C.black, 0.36, 0.24, 0, 14), 0, 0, Math.PI / 2),
      rotated(cylinder(0.1, 0.1, 0.12, C.silver, -0.36, 0.24, 0), 0, 0, Math.PI / 2),
      rotated(cylinder(0.1, 0.1, 0.12, C.silver, 0.36, 0.24, 0), 0, 0, Math.PI / 2),
      box(0.62, 0.08, 0.36, C.slate, 0, 0.2, 0),
      rotated(cylinder(0.03, 0.03, 0.94, C.silver, 0, 0.66, 0.28), 0.1),
      box(0.5, 0.05, 0.05, C.black, 0, 1.12, 0.33),
      box(0.1, 0.07, 0.05, glow(C.yellow), 0, 0.96, 0.35));
    body.position.y = 0.24;
    root.add(extra);
  } else if (kind === 'clerk') {
    torso.add(cylinder(0.24, 0.4, 0.92, C.walnut, 0, -0.14, 0, 10), box(0.5, 0.07, 0.3, C.tan, 0, 0.04, 0.02));
    head.add(
      box(0.24, 0.16, 0.09, C.white, 0, 0.02, 0.13),
      rotated(cylinder(0.1, 0.01, 0.24, C.white, 0, -0.11, 0.14), 0.15),
      box(0.09, 0.14, 0.28, C.white, -0.165, 0.18, -0.02),
      box(0.09, 0.14, 0.28, C.white, 0.165, 0.18, -0.02),
      box(0.12, 0.03, 0.02, C.pearl, -0.07, 0.25, 0.145),
      box(0.12, 0.03, 0.02, C.pearl, 0.07, 0.25, 0.145));
  }

  const rig: Rig = {
    kind, root, body, hips, torso, head, armL: armL.armG, armR: armR.armG, foreL: armL.fore, foreR: armR.fore,
    legL: left.legG, legR: right.legG, shinL: left.shin, shinR: right.shin, hem, gun, phone, extra,
  };
  applyPose(rig, POSES[kind][0], 0);
  return rig;
}

function reset(r: Rig): void {
  for (const part of [r.torso, r.head, r.armL, r.armR, r.foreL, r.foreR, r.legL, r.legR, r.shinL, r.shinR]) {
    part.rotation.set(0, 0, 0);
  }
  r.body.rotation.set(0, 0, 0);
  r.body.position.set(0, r.kind === 'cop' ? 0.24 : 0, 0);
  r.hips.position.y = HIP_Y;
  r.torso.position.y = HIP_Y;
  for (const f of r.hem) {
    f.rotation.set(0, 0, 0);
    f.scale.set(1, 1, 1);
  }
  if (r.gun) r.gun.visible = r.kind === 'spy';
  if (r.phone) r.phone.visible = false;
}

const drop = (r: Rig, hips: number): void => {
  r.hips.position.y = hips;
  r.torso.position.y = hips;
};

const bend = (r: Rig, thighL: number, kneeL: number, thighR: number, kneeR: number): void => {
  r.legL.rotation.x = thighL;
  r.shinL.rotation.x = kneeL;
  r.legR.rotation.x = thighR;
  r.shinR.rotation.x = kneeR;
};

/** The hem trails behind when moving and spreads over the knees when crouched. */
function hem(r: Rig, back: number, front: number, side: number, length = 1): void {
  for (const f of r.hem) {
    f.scale.y = length;
    if (f.name === 'hemBack') f.rotation.x = back;
    else if (f.name.startsWith('hemFront')) f.rotation.x = front;
    else f.rotation.z = f.name.endsWith('L') ? -side : side;
  }
}

/**
 * Set every joint for a pose. `t` counts frames and drives the animation;
 * negative X rotations swing limbs forward.
 */
export function applyPose(r: Rig, pose: Pose, t: number): void {
  reset(r);
  switch (pose) {
    case 'idle': {
      const breathe = Math.sin(t * 0.05);
      r.torso.position.y += breathe * 0.008;
      r.armL.rotation.z = -0.07 - breathe * 0.015;
      r.armR.rotation.z = 0.07 + breathe * 0.015;
      hem(r, 0.03 + breathe * 0.015, -0.03, 0.04);
      break;
    }
    case 'walk': {
      const s = Math.sin(t * 0.3);
      const c = Math.cos(t * 0.3);
      bend(r, -s * 0.7, Math.max(0, c) * 0.9, s * 0.7, Math.max(0, -c) * 0.9);
      r.armL.rotation.x = s * 0.6;
      r.armR.rotation.x = -s * 0.6;
      r.foreL.rotation.x = -0.25;
      r.foreR.rotation.x = -0.25;
      r.body.position.y += Math.abs(c) * 0.035;
      r.torso.rotation.x = 0.07;
      hem(r, 0.35 + Math.abs(s) * 0.22, -Math.max(0, Math.abs(s) - 0.2) * 0.55, 0.12 + Math.abs(c) * 0.08);
      break;
    }
    case 'powerwalk': {
      const s = Math.sin(t * 0.4);
      const c = Math.cos(t * 0.4);
      bend(r, -s * 0.6, Math.max(0, c) * 0.8, s * 0.6, Math.max(0, -c) * 0.8);
      r.armL.rotation.x = s * 1.1;
      r.armR.rotation.x = -s * 1.1;
      r.foreL.rotation.x = -1.5;
      r.foreR.rotation.x = -1.5;
      r.torso.rotation.y = s * 0.2;
      r.body.position.y += Math.abs(c) * 0.05;
      break;
    }
    case 'aim': {
      // Upright, wide stance, arm straight out at shoulder height.
      bend(r, -0.32, 0.12, 0.28, 0.1);
      drop(r, HIP_Y - 0.03);
      r.armR.rotation.set(-Math.PI / 2, 0, -0.1);
      r.armL.rotation.set(-0.5, 0, -0.35);
      r.foreL.rotation.x = -1.1;
      r.armR.position.y = 0.4;
      if (r.gun) r.gun.visible = true;
      hem(r, 0.18, -0.12, 0.1);
      break;
    }
    case 'aimLow': {
      // Down on one knee, gun low.
      drop(r, 0.37);
      bend(r, -1.35, 1.45, 0.15, 1.55);
      r.torso.rotation.x = 0.35;
      r.head.rotation.x = -0.25;
      r.armR.rotation.set(-1.12, 0, -0.12);
      r.armL.rotation.set(-0.9, 0, 0.35);
      if (r.gun) r.gun.visible = true;
      hem(r, 0.7, -1.1, 0.35, 0.7);
      break;
    }
    case 'duck':
    case 'duckAim':
    case 'land': {
      drop(r, 0.29);
      bend(r, -1.5, 2.15, -1.05, 2.2);
      r.torso.rotation.x = 0.7;
      r.head.rotation.x = -0.5;
      r.armL.rotation.set(-0.7, 0, -0.35);
      r.armR.rotation.set(-0.55, 0, 0.2);
      if (pose === 'duckAim') {
        r.armR.rotation.set(-Math.PI / 2 - 0.65, 0, -0.1);
        r.foreR.rotation.x = 0;
        if (r.gun) r.gun.visible = true;
      }
      if (pose === 'land') {
        r.armL.rotation.set(0.2, 0, -1.2);
        r.armR.rotation.set(0.2, 0, 1.2);
      }
      // The coat folds up around the knees.
      hem(r, 1.15, -1.45, 0.65, 0.62);
      break;
    }
    case 'jump': {
      bend(r, -0.95, 1.5, -0.25, 1.1);
      r.armL.rotation.set(-0.4, 0, -1.1);
      r.armR.rotation.set(-0.7, 0, 1.0);
      hem(r, 0.75, -0.5, 0.45);
      break;
    }
    case 'kick': {
      bend(r, 0.45, 1.35, -1.55, 0.02);
      r.torso.rotation.x = -0.42;
      r.head.rotation.x = 0.25;
      r.armL.rotation.set(0.7, 0, -0.7);
      r.armR.rotation.set(0.5, 0, 0.8);
      hem(r, 0.95, -0.9, 0.4);
      break;
    }
    case 'hang': {
      const swing = Math.sin(t * 0.12) * 0.18;
      r.armL.rotation.set(-0.08, 0, -Math.PI + 0.28);
      r.armR.rotation.set(-0.08, 0, Math.PI - 0.28);
      bend(r, swing - 0.25, 0.5, swing + 0.1, 0.35);
      r.body.rotation.x = swing * 0.4;
      hem(r, 0.35 + swing, -0.1, 0.18);
      break;
    }
    case 'selfie': {
      r.armR.rotation.set(-1.95, 0, 0.55);
      r.foreR.rotation.x = -0.35;
      r.armL.rotation.set(-0.35, 0, -2.25);
      r.foreL.rotation.x = -0.5;
      r.head.rotation.set(-0.08, 0.18, 0.2);
      r.torso.rotation.z = 0.08;
      bend(r, -0.12, 0, 0.22, 0.45);
      if (r.phone) r.phone.visible = true;
      break;
    }
    case 'search': {
      const s = Math.sin(t * 0.5);
      r.torso.rotation.x = 0.42;
      r.head.rotation.x = 0.15;
      r.armL.rotation.set(-1.25 + s * 0.35, 0, -0.1);
      r.armR.rotation.set(-1.25 - s * 0.35, 0, 0.1);
      r.foreL.rotation.x = -0.45;
      r.foreR.rotation.x = -0.45;
      drop(r, HIP_Y - 0.06);
      bend(r, -0.3, 0.5, 0.15, 0.25);
      hem(r, 0.4, -0.2, 0.15);
      break;
    }
    case 'hold': {
      r.armL.rotation.set(-0.12, 0, -Math.PI + 0.4);
      r.armR.rotation.set(-0.12, 0, Math.PI - 0.4);
      r.head.rotation.x = -0.12;
      bend(r, -0.08, 0, 0.08, 0);
      break;
    }
    case 'slide': {
      const s = Math.sin(t * 0.55);
      bend(r, -0.75, 0.2, 0.7, 0.3);
      drop(r, HIP_Y - 0.12);
      r.torso.rotation.x = -0.22;
      r.armL.rotation.set(s * 1.4, 0, -1.4);
      r.armR.rotation.set(-s * 1.4, 0, 1.4);
      hem(r, 0.55, -0.7, 0.35);
      break;
    }
    case 'stun': {
      const s = Math.sin(t * 0.35);
      r.torso.rotation.z = s * 0.22;
      r.head.rotation.z = -s * 0.35;
      r.armL.rotation.z = -0.5 - s * 0.2;
      r.armR.rotation.z = 0.5 - s * 0.2;
      bend(r, -0.1, 0.25, 0.1, 0.25);
      drop(r, HIP_Y - 0.05);
      break;
    }
    case 'die': {
      // Knocked off their feet.
      const k = Math.min(1, t / 20);
      r.body.rotation.x = -k * 1.45;
      r.body.position.y += Math.sin(k * Math.PI) * 0.35 + k * 0.18;
      r.body.position.z = -k * 0.25;
      r.armL.rotation.set(-k * 2.2, 0, -k * 1.1);
      r.armR.rotation.set(-k * 1.6, 0, k * 1.3);
      bend(r, -k * 0.7, k * 0.5, -k * 0.25, k * 0.9);
      r.head.rotation.x = -k * 0.35;
      hem(r, 0.5 * k, -0.8 * k, 0.5 * k);
      break;
    }
    case 'mop': {
      const s = Math.sin(t * 0.16);
      r.torso.rotation.set(0.3, s * 0.35, 0);
      r.armL.rotation.set(-0.95 - s * 0.2, 0, 0.2);
      r.armR.rotation.set(-0.75 + s * 0.2, 0, -0.25);
      bend(r, -0.2, 0.3, 0.2, 0.15);
      break;
    }
    case 'ride': {
      r.armL.rotation.set(-0.95, 0, 0.12);
      r.armR.rotation.set(-0.95, 0, -0.12);
      r.foreL.rotation.x = -0.25;
      r.foreR.rotation.x = -0.25;
      r.torso.rotation.x = 0.08 + Math.sin(t * 0.08) * 0.02;
      break;
    }
    case 'whistle': {
      r.armL.rotation.set(-0.9, 0, 0.12);
      r.armR.rotation.set(-2.15, 0, -0.5);
      r.foreR.rotation.x = -1.2;
      r.torso.rotation.x = 0.22;
      r.head.rotation.x = -0.1;
      break;
    }
  }
  if (r.kind === 'janitor' && r.extra) {
    r.extra.rotation.y = pose === 'mop' ? Math.sin(t * 0.16) * 0.6 : 0;
    if (pose === 'walk') {
      r.armL.rotation.x = -0.75;
      r.armR.rotation.x = -0.75;
    }
  }
  // The sleeve-length shoulder tweak used while aiming does not carry over.
  if (pose !== 'aim') r.armR.position.y = 0.38;
}

/** A compact description of the joint angles, used to compare poses. */
export function poseSignature(r: Rig): string {
  const parts = [r.body, r.torso, r.head, r.armL, r.armR, r.foreL, r.foreR, r.legL, r.legR, r.shinL, r.shinR, ...r.hem];
  return parts
    .map((p) => [p.rotation.x, p.rotation.y, p.rotation.z, p.position.y, p.scale.y].map((v) => v.toFixed(2)).join(','))
    .join(';');
}

export interface BotRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  eye: THREE.Mesh;
  wheels: THREE.Group;
  arms: THREE.Group[];
}

export type BotPose = 'idle' | 'patrol' | 'hit' | 'die';
export const BOT_POSES: readonly BotPose[] = ['idle', 'patrol', 'hit', 'die'];

/** The security bot: squat, boxy and humourless. */
export function buildBot(): BotRig {
  const eye = box(0.3, 0.07, 0.03, glow(C.red), 0, 0.1, 0.235);
  eye.name = 'eye';
  const head = pivot('head', 0, 0.95, 0,
    ball(0.25, C.silver, 0, 0.06, 0, 12), box(0.38, 0.13, 0.12, C.black, 0, 0.1, 0.17), eye,
    cylinder(0.012, 0.012, 0.22, C.slate, 0.1, 0.36, 0), ball(0.05, glow(C.yellow), 0.1, 0.49, 0));
  const arms = [-1, 1].map((s) => pivot('arm', s * 0.36, 0.7, 0,
    box(0.1, 0.36, 0.12, C.steel, 0, -0.14, 0), box(0.14, 0.1, 0.16, C.yellow, 0, -0.37, 0.02)));
  const body = group('body',
    cylinder(0.27, 0.34, 0.58, C.steel, 0, 0.54, 0, 12), cylinder(0.345, 0.345, 0.07, C.yellow, 0, 0.37, 0, 12),
    box(0.26, 0.2, 0.05, C.slate, 0, 0.62, 0.29), box(0.05, 0.05, 0.02, glow(C.lime), -0.07, 0.65, 0.32),
    box(0.05, 0.05, 0.02, glow(C.red), 0.05, 0.65, 0.32), head, ...arms);
  const wheels = group('wheels');
  for (const [x, z] of [[-0.24, 0.18], [0.24, 0.18], [-0.24, -0.18], [0.24, -0.18]]) {
    wheels.add(rotated(cylinder(0.13, 0.13, 0.1, C.black, x, 0.13, z, 10), 0, 0, Math.PI / 2));
  }
  wheels.add(box(0.5, 0.1, 0.5, C.slate, 0, 0.23, 0));
  return { root: group('bot', wheels, body), body, head, eye, wheels, arms };
}

export function applyBotPose(r: BotRig, pose: BotPose, t: number): void {
  r.body.rotation.set(0, 0, 0);
  r.body.position.set(0, 0, 0);
  r.head.rotation.set(0, 0, 0);
  for (const a of r.arms) a.rotation.set(0, 0, 0);
  r.eye.material = glow(C.red);
  r.eye.scale.x = 1;
  if (pose === 'idle') {
    r.head.rotation.y = Math.sin(t * 0.03) * 0.5;
  } else if (pose === 'patrol') {
    r.head.rotation.y = Math.sin(t * 0.09) * 0.75;
    r.body.position.y = Math.abs(Math.sin(t * 0.3)) * 0.03;
    r.arms[0].rotation.x = Math.sin(t * 0.15) * 0.3;
    r.arms[1].rotation.x = -Math.sin(t * 0.15) * 0.3;
    r.eye.scale.x = 0.55 + Math.abs(Math.sin(t * 0.08)) * 0.45;
  } else if (pose === 'hit') {
    r.body.position.x = Math.sin(t * 2.2) * 0.06;
    r.head.rotation.z = 0.28;
    r.eye.material = glow(C.white);
    for (const a of r.arms) a.rotation.x = -1.2;
  } else {
    const k = Math.min(1, t / 20);
    r.body.rotation.z = k * 0.8;
    r.head.rotation.set(k * 0.9, k * 2, k * 0.6);
    r.body.position.y = -k * 0.2;
    r.eye.material = mat(C.black);
  }
}

export const botSignature = (r: BotRig): string =>
  [r.body, r.head, ...r.arms].map((p) => [p.rotation.x, p.rotation.y, p.rotation.z, p.position.x, p.position.y]
    .map((v) => v.toFixed(2)).join(',')).join(';');
