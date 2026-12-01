// Window displays for all thirteen storefronts. Each pair shows what the store
// sells without reading the sign, staged in depth behind the glass, with a
// little life of its own. A window is 1.5 wide, 1.45 tall and 0.85 deep:
// x -0.75..0.75, y 0..1.45, z 0 (glass) back to -0.85.
import * as THREE from 'three';
import { STORE_SIGNS } from '../../data/copy';
import type { StoreId } from '../../data/mall';
import { ball, box, cylinder, glow, group, mat, pivot, pixelTexture, rotated, textPlane, torus } from '../kit';
import { C } from '../palette';

export interface Display {
  group: THREE.Group;
  /** Idle animation; t counts frames. */
  update(t: number): void;
}

const still = (name: string, ...parts: THREE.Object3D[]): Display => ({ group: group(name, ...parts), update() {} });

const plinth = (x: number, z: number, h: number, colour: number = C.pearl, r = 0.18): THREE.Mesh =>
  cylinder(r, r + 0.03, h, colour, x, h / 2, z, 12);

// ---- 4F -----------------------------------------------------------------------

function mannequin(x: number, z: number, top: number, bottom: number, skirt: boolean): THREE.Group {
  return pivot('mannequin', x, 0, z,
    cylinder(0.2, 0.22, 0.07, C.slate, 0, 0.035, 0), cylinder(0.025, 0.025, 0.3, C.silver, 0, 0.2, 0),
    skirt ? cylinder(0.09, 0.24, 0.36, bottom, 0, 0.52, 0) : box(0.2, 0.46, 0.14, bottom, 0, 0.52, 0),
    box(0.28, 0.33, 0.17, top, 0, 0.87, 0), box(0.06, 0.34, 0.08, C.cream, -0.2, 0.84, 0),
    rotated(box(0.06, 0.34, 0.08, C.cream, 0.21, 0.86, 0), 0, 0, 0.3),
    cylinder(0.045, 0.045, 0.08, C.cream, 0, 1.07, 0), ball(0.11, C.cream, 0, 1.2, 0));
}

function foreverMannequins(): Display {
  const a = mannequin(-0.32, -0.35, C.magenta, C.yellow, true);
  const b = mannequin(0.32, -0.5, C.cyan, C.navy, false);
  return {
    group: group('mannequins', a, b, ball(0.09, C.coral, -0.32, 1.33, -0.37), box(0.3, 0.05, 0.22, C.red, 0.32, 1.32, -0.5)),
    update(t) {
      a.rotation.y = Math.sin(t * 0.018) * 0.55;
      b.rotation.y = Math.sin(t * 0.013 + 2) * 0.4;
    },
  };
}

function foreverRack(): Display {
  const hung: THREE.Group[] = [];
  const colours = [C.red, C.yellow, C.cyan, C.magenta, C.lime, C.orange];
  colours.forEach((c, i) => {
    hung.push(pivot('hanger', -0.52 + i * 0.21, 1.08, -0.45,
      box(0.02, 0.1, 0.02, C.silver, 0, -0.04, 0), box(0.13, 0.17, 0.4, c, 0, -0.18, 0), box(0.12, 0.42, 0.3, c, 0, -0.46, 0)));
  });
  return {
    group: group('rack', box(1.34, 0.04, 0.04, C.silver, 0, 1.1, -0.45), box(0.04, 1.1, 0.04, C.silver, -0.66, 0.55, -0.45),
      box(0.04, 1.1, 0.04, C.silver, 0.66, 0.55, -0.45), ...hung),
    update(t) {
      hung.forEach((h, i) => (h.rotation.z = Math.sin(t * 0.04 + i * 0.8) * 0.07));
    },
  };
}

/** Rolling TV static, regenerated a few times a second. */
function staticScreen(w: number, h: number): { mesh: THREE.Mesh; update(t: number): void } {
  const texture = pixelTexture(24, 16, (x, y) => [((x * 13 + y * 29) % 7) * 0x202020 + 0x404040, 255]);
  texture.generateMipmaps = false;
  texture.minFilter = THREE.NearestFilter;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture }));
  let seed = (w * 1000) | 0;
  let last = -1;
  return {
    mesh,
    update(t) {
      const tick = Math.floor(t / 4);
      if (tick === last) return;
      last = tick;
      const data = texture.image.data as Uint8Array;
      for (let i = 0; i < data.length; i += 4) {
        seed = (seed * 1103515245 + 12345) >>> 0;
        const row = Math.floor(i / 4 / 24);
        const v = Math.min(255, ((seed >>> 24) & 0xc0) + (Math.abs(row - (tick % 20)) < 2 ? 80 : 20));
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = Math.min(255, v + 20);
        data[i + 3] = 255;
      }
      texture.needsUpdate = true;
    },
  };
}

function radioTvs(): Display {
  const parts: THREE.Object3D[] = [];
  const screens: Array<ReturnType<typeof staticScreen>> = [];
  const sets: Array<[number, number, number, number, number]> = [
    [-0.38, 0.27, -0.45, 0.62, 0.5], [0.33, 0.25, -0.4, 0.58, 0.46], [-0.1, 0.78, -0.52, 0.66, 0.5], [0.46, 0.67, -0.55, 0.42, 0.34],
  ];
  for (const [x, y, z, w, h] of sets) {
    parts.push(box(w, h, 0.34, C.walnut, x, y, z), box(0.04, 0.04, 0.02, glow(C.red), x + w / 2 - 0.05, y - h / 2 + 0.05, z + 0.18));
    const s = staticScreen(w - 0.14, h - 0.12);
    s.mesh.position.set(x - 0.02, y + 0.01, z + 0.175);
    parts.push(s.mesh);
    screens.push(s);
  }
  parts.push(rotated(box(0.015, 0.4, 0.015, C.silver, -0.2, 1.2, -0.55), 0, 0, 0.5), rotated(box(0.015, 0.4, 0.015, C.silver, 0, 1.2, -0.55), 0, 0, -0.5));
  return { group: group('tvs', ...parts), update: (t) => screens.forEach((s, i) => s.update(t + i * 2)) };
}

function radioWalkies(): Display {
  const lights: THREE.Mesh[] = [];
  const walkie = (x: number, z: number, h: number, c: number): THREE.Group => {
    const led = ball(0.035, glow(C.lime), 0.07, 0.52, 0.09);
    lights.push(led);
    return pivot('walkie', x, h, z, box(0.26, 0.56, 0.16, c, 0, 0.3, 0), box(0.18, 0.2, 0.02, C.black, 0, 0.2, 0.09),
      box(0.18, 0.1, 0.02, glow(C.mint), 0, 0.41, 0.09), cylinder(0.018, 0.018, 0.34, C.black, -0.08, 0.74, 0), led);
  };
  return {
    group: group('walkies', plinth(-0.35, -0.4, 0.3), plinth(0.35, -0.48, 0.45), walkie(-0.35, -0.4, 0.3, C.slate),
      walkie(0.35, -0.48, 0.45, C.orange), textPlane('10-4', 0.5, 0.2, { color: C.lime }).translateY(1.35).translateZ(-0.8)),
    update(t) {
      lights.forEach((l, i) => (l.visible = Math.floor(t / 20 + i) % 2 === 0));
    },
  };
}

function crookChair(): Display {
  const chair = pivot('chair', 0, 0, -0.45,
    box(0.62, 0.22, 0.52, C.walnut, 0, 0.3, 0), box(0.54, 0.12, 0.46, C.tan, 0, 0.46, 0.02),
    rotated(box(0.58, 0.74, 0.18, C.walnut, -0.0, 0.82, -0.3), -0.3), rotated(box(0.46, 0.62, 0.08, C.tan, 0, 0.84, -0.2), -0.3),
    box(0.16, 0.34, 0.56, C.walnut, -0.38, 0.5, 0), box(0.16, 0.34, 0.56, C.walnut, 0.38, 0.5, 0),
    rotated(box(0.5, 0.12, 0.3, C.tan, 0, 0.24, 0.34), 0.5), box(0.1, 0.04, 0.1, glow(C.lime), 0.38, 0.69, 0.14),
    box(0.3, 0.13, 0.1, C.sand, 0, 1.12, -0.34));
  chair.rotation.y = 0.45;
  return {
    group: group('massage', chair),
    update(t) {
      // Buzz for a while, rest for a while.
      const on = t % 240 < 150;
      chair.position.x = on ? Math.sin(t * 2.1) * 0.012 : 0;
      chair.position.y = on ? Math.abs(Math.sin(t * 1.7)) * 0.008 : 0;
    },
  };
}

function crookGadgets(): Display {
  const a = pivot('a', -0.46, 0.6, -0.35, box(0.22, 0.22, 0.22, C.silver), torus(0.17, 0.016, glow(C.cyan)));
  const b = pivot('b', 0.02, 0.88, -0.55, cylinder(0.001, 0.16, 0.28, C.gold, 0, 0.1, 0, 6), ball(0.1, C.slate, 0, -0.08, 0));
  const c = pivot('c', 0.46, 0.5, -0.3, torus(0.13, 0.05, C.red), ball(0.06, glow(C.yellow)));
  return {
    group: group('pedestals', plinth(-0.46, -0.35, 0.4, C.pearl, 0.14), plinth(0.02, -0.55, 0.62, C.pearl, 0.14),
      plinth(0.46, -0.3, 0.32, C.pearl, 0.14), a, b, c),
    update(t) {
      a.rotation.set(t * 0.012, t * 0.02, 0);
      b.rotation.y = t * 0.03;
      c.rotation.y = t * 0.025;
      c.position.y = 0.52 + Math.sin(t * 0.05) * 0.04;
    },
  };
}

function gamestonkConsoles(): Display {
  const leds: THREE.Mesh[] = [];
  const parts: THREE.Object3D[] = [];
  [C.slate, C.silver, C.black].forEach((c, i) => {
    const led = box(0.05, 0.04, 0.02, glow(i === 1 ? C.red : C.lime), -0.52, 0.1 + i * 0.19, -0.2);
    leds.push(led);
    parts.push(box(0.66, 0.15, 0.4, c, -0.3, 0.09 + i * 0.19, -0.42), box(0.28, 0.025, 0.02, C.black, -0.22, 0.12 + i * 0.19, -0.215), led);
  });
  for (let i = 0; i < 4; i++) {
    parts.push(rotated(box(0.2, 0.26, 0.07, [C.red, C.yellow, C.cyan, C.magenta][i], 0.22 + (i % 2) * 0.28, 0.14 + Math.floor(i / 2) * 0.3, -0.32 - i * 0.04), 0, (i % 2) * -0.3, 0),
      box(0.13, 0.07, 0.02, C.white, 0.22 + (i % 2) * 0.28, 0.17 + Math.floor(i / 2) * 0.3, -0.27 - i * 0.04));
  }
  parts.push(pivot('pad', -0.3, 0.68, -0.38, box(0.36, 0.07, 0.18, C.pearl), box(0.05, 0.03, 0.05, C.red, 0.1, 0.05, 0), box(0.1, 0.03, 0.035, C.black, -0.09, 0.05, 0)));
  return { group: group('consoles', ...parts), update: (t) => leds.forEach((l, i) => (l.visible = Math.floor(t / 30 + i) % 3 !== 0)) };
}

function gamestonkRocket(): Display {
  const poster = textPlane(STORE_SIGNS.toTheMoon.split(' ').length > 2 ? ['TO THE', 'MOON'] : STORE_SIGNS.toTheMoon, 0.82, 0.34, { color: C.yellow, background: C.night });
  poster.position.set(-0.28, 1.04, -0.76);
  const rocket = pivot('rocket', -0.3, 0.48, -0.7,
    cylinder(0.09, 0.09, 0.34, C.white, 0, 0, 0), cylinder(0.001, 0.09, 0.16, C.red, 0, 0.25, 0),
    ball(0.045, C.cyan, 0, 0.04, 0.08), box(0.3, 0.09, 0.03, C.red, 0, -0.16, 0), cylinder(0.06, 0.001, 0.18, glow(C.orange), 0, -0.28, 0));
  rocket.rotation.z = -0.5;
  const screen = box(0.46, 0.32, 0.02, glow(C.lime), 0.36, 0.55, -0.24);
  const bar = box(0.09, 0.09, 0.01, glow(C.white), 0.36, 0.55, -0.225);
  const screens = [glow(C.lime), glow(C.cyan), glow(C.pink), glow(C.yellow)];
  return {
    group: group('rocketposter', box(0.92, 1.3, 0.02, C.night, -0.28, 0.76, -0.8), poster, rocket,
      ball(0.13, C.cream, -0.58, 0.82, -0.78), box(0.56, 0.44, 0.34, C.slate, 0.36, 0.55, -0.42),
      box(0.3, 0.32, 0.26, C.walnut, 0.36, 0.16, -0.42), screen, bar),
    update(t) {
      rocket.position.y = 0.45 + Math.sin(t * 0.06) * 0.07;
      screen.material = screens[Math.floor(t / 40) % screens.length];
      bar.position.set(0.36 + Math.sin(t * 0.07) * 0.15, 0.55 + Math.cos(t * 0.11) * 0.09, -0.225);
    },
  };
}

// ---- 3F -----------------------------------------------------------------------------

function furBear(x: number, z: number, scale: number): { g: THREE.Group; arm: THREE.Group } {
  const arm = pivot('arm', 0.16, 0.42, 0.04, ball(0.065, C.tan, 0.03, -0.05, 0.04));
  const g = pivot('bear', x, 0, z,
    ball(0.2, C.tan, 0, 0.25, 0), ball(0.11, C.cream, 0, 0.23, 0.12), ball(0.075, C.tan, -0.13, 0.07, 0.12),
    ball(0.075, C.tan, 0.13, 0.07, 0.12), ball(0.065, C.tan, -0.19, 0.36, 0.05), arm, ball(0.15, C.tan, 0, 0.55, 0),
    ball(0.055, C.cream, 0, 0.52, 0.13), box(0.03, 0.025, 0.02, C.black, 0, 0.545, 0.18),
    box(0.025, 0.03, 0.02, C.black, -0.055, 0.6, 0.14), box(0.025, 0.03, 0.02, C.black, 0.055, 0.6, 0.14),
    // The fur hat, with a red star.
    cylinder(0.15, 0.14, 0.17, C.black, 0, 0.73, 0), box(0.06, 0.12, 0.2, C.black, -0.15, 0.63, 0),
    box(0.06, 0.12, 0.2, C.black, 0.15, 0.63, 0), box(0.05, 0.05, 0.02, C.red, 0, 0.73, 0.15));
  g.scale.setScalar(scale);
  return { g, arm };
}

function kgbBears(): Display {
  const a = furBear(-0.4, -0.3, 1);
  const b = furBear(0.08, -0.55, 1.25);
  const c = furBear(0.48, -0.28, 0.8);
  return {
    group: group('bears', a.g, b.g, c.g),
    update(t) {
      a.arm.rotation.z = Math.max(0, Math.sin(t * 0.08)) * 1.5;
      b.g.rotation.y = Math.sin(t * 0.02) * 0.2;
    },
  };
}

function kgbRobot(): Display {
  const arm = pivot('arm', 0.22, 0.62, 0, box(0.09, 0.32, 0.09, C.silver, 0, 0.12, 0), box(0.14, 0.1, 0.12, C.red, 0, 0.32, 0));
  const robot = pivot('robot', -0.32, 0, -0.45,
    box(0.14, 0.24, 0.16, C.slate, -0.1, 0.12, 0), box(0.14, 0.24, 0.16, C.slate, 0.1, 0.12, 0),
    box(0.38, 0.44, 0.26, C.red, 0, 0.48, 0), box(0.22, 0.14, 0.02, C.silver, 0, 0.5, 0.14),
    box(0.28, 0.24, 0.22, C.silver, 0, 0.85, 0), box(0.06, 0.05, 0.02, glow(C.yellow), -0.07, 0.88, 0.12),
    box(0.06, 0.05, 0.02, glow(C.yellow), 0.07, 0.88, 0.12), box(0.025, 0.14, 0.025, C.silver, 0, 1.04, 0),
    ball(0.045, glow(C.red), 0, 1.13, 0), box(0.09, 0.3, 0.09, C.silver, -0.25, 0.5, 0), arm);
  const rocket = pivot('toyrocket', 0.36, 0.55, -0.4,
    cylinder(0.13, 0.13, 0.44, C.white, 0, 0, 0), cylinder(0.001, 0.13, 0.22, C.red, 0, 0.33, 0), ball(0.06, C.sky, 0, 0.06, 0.11),
    box(0.46, 0.14, 0.04, C.red, 0, -0.2, 0), box(0.04, 0.14, 0.4, C.red, 0, -0.2, 0));
  return {
    group: group('robot-rocket', robot, plinth(0.36, -0.4, 0.2, C.blue), rocket),
    update(t) {
      arm.rotation.z = -0.35 - Math.sin(t * 0.09) * 0.6;
      rocket.position.y = 0.58 + Math.sin(t * 0.05) * 0.09;
      rocket.rotation.y = t * 0.012;
    },
  };
}

function shutter(top: number, bottom: number, colour: number = C.steel): THREE.Group {
  const parts: THREE.Object3D[] = [];
  const n = Math.ceil((top - bottom) / 0.13);
  const h = (top - bottom) / n;
  for (let i = 0; i < n; i++) {
    parts.push(box(1.52, h * 0.8, 0.05, i % 2 ? colour : C.silver, 0, bottom + h * (i + 0.5), -0.06),
      box(1.52, h * 0.2, 0.03, C.slate, 0, bottom + h * i, -0.08));
  }
  return group('shutter', ...parts);
}

function leaseWindow(): Display {
  const sign = textPlane(STORE_SIGNS.forLease.split(' '), 0.9, 0.55, { color: C.red, background: C.white, pad: 2 });
  sign.position.set(0, 0.8, -0.02);
  sign.rotation.z = 0.06;
  return still('forlease', shutter(1.45, 0, C.steel), sign);
}

function vhsPoster(): Display {
  const title = textPlane(STORE_SIGNS.vhs, 0.5, 0.18, { color: C.cream });
  title.position.set(0, 1.02, -0.005);
  return still('vhsposter', shutter(1.45, 0, C.steel),
    box(0.74, 1.02, 0.02, C.slate, 0, 0.7, -0.025), box(0.66, 0.94, 0.01, C.sand, 0, 0.7, -0.012),
    box(0.46, 0.28, 0.01, C.walnut, 0, 0.58, -0.006), cylinder(0.08, 0.08, 0.005, C.tan, -0.11, 0.58, 0).rotateX(Math.PI / 2),
    cylinder(0.08, 0.08, 0.005, C.tan, 0.11, 0.58, 0).rotateX(Math.PI / 2), box(0.5, 0.05, 0.005, C.tan, 0, 0.34, 0), title);
}

function lavaLamp(): Display {
  const blobs: THREE.Mesh[] = [];
  const parts: THREE.Object3D[] = [];
  const lamp = (x: number, z: number, scale: number, liquid: number, wax: number): void => {
    const g = pivot('lava', x, 0, z, cylinder(0.17, 0.24, 0.3, C.silver, 0, 0.15, 0),
      cylinder(0.12, 0.2, 0.76, glow(liquid, 0.4), 0, 0.68, 0), cylinder(0.07, 0.13, 0.18, C.silver, 0, 1.15, 0));
    for (let i = 0; i < 3; i++) {
      const blob = ball(0.075 - i * 0.012, glow(wax), 0, 0.4 + i * 0.2, 0.06);
      blobs.push(blob);
      g.add(blob);
    }
    g.scale.setScalar(scale);
    parts.push(g);
  };
  lamp(-0.22, -0.4, 1.12, C.magenta, C.yellow);
  lamp(0.38, -0.55, 0.85, C.cyan, C.lime);
  return {
    group: group('lavalamps', ...parts),
    update(t) {
      blobs.forEach((b, i) => {
        const p = (Math.sin(t * 0.017 * (1 + (i % 3) * 0.35) + i * 1.9) + 1) / 2;
        b.position.y = 0.38 + p * 0.58;
        b.position.x = Math.sin(t * 0.01 + i) * 0.035;
        b.scale.set(1, 1 + Math.sin(t * 0.04 + i) * 0.35, 1);
      });
    },
  };
}

function plasmaBall(): Display {
  const arcs: THREE.Group[] = [];
  const core = pivot('core', 0, 0.78, -0.4);
  for (let i = 0; i < 7; i++) {
    const a = pivot('arc', 0, 0, 0, box(0.018, 0.2, 0.018, glow(C.pink), 0, 0.1, 0), rotated(box(0.016, 0.22, 0.016, glow(C.lavender), 0.03, 0.28, 0), 0, 0, -0.28));
    arcs.push(a);
    core.add(a);
  }
  core.add(ball(0.06, glow(C.white)));
  return {
    group: group('plasma', cylinder(0.22, 0.3, 0.34, C.black, 0, 0.17, -0.4), cylinder(0.12, 0.2, 0.1, C.slate, 0, 0.38, -0.4),
      core, ball(0.42, mat(C.lavender, { opacity: 0.22 }), 0, 0.78, -0.4, 18)),
    update(t) {
      const tick = Math.floor(t / 5);
      arcs.forEach((a, i) => {
        a.rotation.set(Math.sin(tick * 1.3 + i * 4) * 1.2, i * 0.9, (i / 7) * Math.PI * 2 + Math.sin(tick * 0.7 + i) * 0.5);
        a.visible = (tick + i) % 5 !== 0;
      });
    },
  };
}

// ---- 2F -------------------------------------------------------------------------------------

function vinyl(): Display {
  const records: THREE.Group[] = [];
  const disc = (x: number, y: number, z: number, r: number, label: number): THREE.Group => {
    const g = pivot('record', x, y, z,
      rotated(cylinder(r, r, 0.03, C.black, 0, 0, 0, 20), Math.PI / 2), torus(r * 0.7, 0.006, C.slate, 0, 0, 0.018),
      rotated(cylinder(r * 0.36, r * 0.36, 0.035, label, 0, 0, 0.002, 12), Math.PI / 2), box(r * 0.5, 0.025, 0.01, C.white, 0, r * 0.18, 0.024));
    records.push(g);
    return g;
  };
  const tapes: THREE.Object3D[] = [];
  [C.yellow, C.cyan, C.magenta, C.lime].forEach((c, i) => {
    tapes.push(rotated(pivot('tape', 0.4, 0.09 + i * 0.16, -0.3, box(0.44, 0.14, 0.26, c), box(0.28, 0.07, 0.02, C.white, 0, 0, 0.135),
      box(0.05, 0.04, 0.025, C.black, -0.07, 0, 0.14), box(0.05, 0.04, 0.025, C.black, 0.07, 0, 0.14)), 0, (i % 2 ? 1 : -1) * 0.18, 0));
  });
  return {
    group: group('vinyl', disc(-0.34, 0.95, -0.7, 0.34, C.red), disc(0.32, 1.05, -0.74, 0.28, C.cyan), disc(-0.42, 0.36, -0.35, 0.3, C.yellow), ...tapes),
    update: (t) => records.forEach((r, i) => (r.rotation.z = -t * (0.03 + i * 0.006))),
  };
}

function boombox(): Display {
  const cones: THREE.Group[] = [];
  const speaker = (x: number): THREE.Group => {
    const cone = pivot('cone', x, 0.6, -0.24, rotated(cylinder(0.14, 0.14, 0.04, C.slate, 0, 0, 0, 16), Math.PI / 2),
      rotated(cylinder(0.06, 0.06, 0.06, C.silver, 0, 0, 0.01, 12), Math.PI / 2), torus(0.17, 0.022, C.black));
    cones.push(cone);
    return cone;
  };
  const notes: THREE.Group[] = [0, 1].map((i) => pivot('note', -0.5 + i, 1.1, -0.35,
    ball(0.055, glow(C.yellow)), box(0.02, 0.2, 0.02, glow(C.yellow), 0.045, 0.1, 0), box(0.08, 0.04, 0.02, glow(C.yellow), 0.08, 0.19, 0)));
  return {
    group: group('boombox', plinth(0, -0.42, 0.28, C.purple, 0.5), box(1.2, 0.52, 0.3, C.silver, 0, 0.58, -0.42),
      box(0.4, 0.22, 0.02, C.black, 0, 0.66, -0.26), box(0.3, 0.05, 0.02, glow(C.lime), 0, 0.72, -0.248),
      box(0.8, 0.04, 0.05, C.black, 0, 0.98, -0.42), box(0.04, 0.18, 0.05, C.black, -0.4, 0.9, -0.42),
      box(0.04, 0.18, 0.05, C.black, 0.4, 0.9, -0.42), speaker(-0.38), speaker(0.38), ...notes),
    update(t) {
      const beat = Math.max(0, Math.sin(t * 0.22));
      cones.forEach((c) => c.scale.setScalar(1 + beat * 0.2));
      notes.forEach((n, i) => {
        const p = ((t + i * 45) % 90) / 90;
        n.position.y = 0.92 + p * 0.42;
        n.position.x = -0.55 + i * 1.1 + Math.sin(p * 8) * 0.06;
        n.visible = p < 0.9;
      });
    },
  };
}

function vacuum(): Display {
  const bot = pivot('vac', 0, 0.12, -0.38, cylinder(0.27, 0.3, 0.13, C.slate, 0, 0, 0, 18), cylinder(0.18, 0.2, 0.04, C.silver, 0, 0.08, 0, 18),
    box(0.09, 0.03, 0.03, glow(C.lime), 0, 0.11, 0.1), box(0.22, 0.05, 0.04, C.black, 0, 0, 0.29));
  const crumbs: THREE.Mesh[] = [-0.55, -0.2, 0.15, 0.5].map((x, i) => box(0.07, 0.05, 0.07, C.cream, x, 0.09, -0.32 - (i % 2) * 0.2));
  bot.scale.setScalar(1.3);
  // A tilted carpet shows the cleaner from above.
  const stage = pivot('stage', 0, 0.2, -0.08, box(1.45, 0.06, 0.82, C.maroon, 0, 0, -0.37), ...crumbs, bot);
  stage.rotation.x = 0.5;
  const label = textPlane('ROBO-VAC', 0.9, 0.24, { color: C.cyan, background: C.night });
  label.position.set(0, 1.04, -0.74);
  return {
    group: group('vacuum', box(1.3, 0.2, 0.3, C.slate, 0, 0.1, -0.4), stage, label),
    update(t) {
      const p = Math.sin(t * 0.017);
      bot.position.x = p * 0.44;
      bot.rotation.y = Math.cos(t * 0.017) > 0 ? Math.PI / 2 : -Math.PI / 2;
      crumbs.forEach((c) => (c.visible = Math.abs(c.position.x - bot.position.x) > 0.2));
    },
  };
}

function orb(): Display {
  const core = ball(0.24, glow(C.cyan), 0, 0.82, -0.42, 18);
  const halo = ball(0.34, glow(C.cyan, 0.28), 0, 0.82, -0.42, 18);
  const ring = torus(0.42, 0.012, C.silver, 0, 0.82, -0.42);
  return {
    group: group('orb', plinth(0, -0.42, 0.42, C.slate, 0.2), cylinder(0.06, 0.12, 0.14, C.silver, 0, 0.5, -0.42), core, halo, ring),
    update(t) {
      const p = (Math.sin(t * 0.045) + 1) / 2;
      halo.scale.setScalar(0.9 + p * 0.42);
      core.scale.setScalar(0.9 + p * 0.14);
      ring.rotation.set(t * 0.011, t * 0.017, 0);
    },
  };
}

function lemonade(): Display {
  const pump = pivot('pump', -0.12, 1.0, -0.4, cylinder(0.025, 0.025, 0.55, C.silver, 0, 0, 0), box(0.28, 0.07, 0.1, C.red, 0, 0.3, 0),
    cylinder(0.14, 0.14, 0.04, C.white, 0, -0.28, 0));
  const lemons: THREE.Object3D[] = [[0.36, -0.22], [0.52, -0.32], [0.43, -0.45], [0.58, -0.14]].map(([x, z]) => ball(0.09, C.yellow, x, 0.09, z));
  const splash = [0, 1, 2].map((i) => ball(0.03, glow(C.yellow), -0.3 + i * 0.16, 0.82, -0.3));
  return {
    group: group('lemonade', cylinder(0.34, 0.28, 0.68, mat(C.glass, { opacity: 0.35 }), -0.12, 0.38, -0.4, 14),
      cylinder(0.29, 0.26, 0.46, C.yellow, -0.12, 0.29, -0.4, 14), torus(0.34, 0.025, C.red, -0.12, 0.72, -0.4).rotateX(Math.PI / 2),
      pump, ...lemons, ...splash, cylinder(0.08, 0.06, 0.2, C.red, 0.36, 0.28, -0.5)),
    update(t) {
      const p = Math.sin(t * 0.11);
      pump.position.y = 0.98 + p * 0.16;
      splash.forEach((s, i) => {
        s.visible = p < -0.4;
        s.position.y = 0.72 + ((t + i * 5) % 14) * 0.012;
      });
    },
  };
}

function corndogs(): Display {
  const dogs: THREE.Group[] = [];
  const parts: THREE.Object3D[] = [box(1.3, 0.1, 0.5, C.silver, 0, 0.3, -0.4), box(0.06, 0.3, 0.4, C.silver, -0.6, 0.15, -0.4),
    box(0.06, 0.3, 0.4, C.silver, 0.6, 0.15, -0.4), box(1.2, 0.1, 0.26, C.red, 0, 1.28, -0.45), box(1.06, 0.03, 0.14, glow(C.orange), 0, 1.21, -0.4)];
  for (let i = 0; i < 4; i++) {
    const d = pivot('dog', -0.45 + i * 0.3, 0.35, -0.38,
      cylinder(0.016, 0.016, 0.26, C.cream, 0, 0.13, 0), cylinder(0.085, 0.085, 0.36, C.orange, 0, 0.42, 0),
      ball(0.085, C.orange, 0, 0.6, 0), ball(0.085, C.orange, 0, 0.25, 0),
      rotated(box(0.025, 0.24, 0.02, C.yellow, 0, 0.42, 0.085), 0, 0, 0.35), rotated(box(0.025, 0.16, 0.02, C.red, 0.02, 0.38, 0.087), 0, 0, -0.4));
    dogs.push(d);
    parts.push(d);
  }
  return {
    group: group('corndogs', ...parts),
    update: (t) => dogs.forEach((d, i) => {
      d.rotation.y = t * 0.025 + i;
      d.rotation.z = Math.sin(t * 0.03 + i) * 0.08;
    }),
  };
}

function deadTvs(): Display {
  const tv = (x: number, y: number, z: number, w: number): THREE.Group => pivot('deadtv', x, y, z,
    box(w, w * 0.75, 0.3, C.slate), box(w - 0.12, w * 0.75 - 0.12, 0.02, C.black, 0, 0, 0.155),
    rotated(box(w * 0.5, 0.012, 0.01, C.steel, 0, 0.03, 0.17), 0, 0, 0.6));
  return still('deadtvs', tv(-0.38, 0.22, -0.4, 0.58), tv(0.34, 0.2, -0.5, 0.52), tv(-0.02, 0.62, -0.62, 0.5),
    shutter(1.45, 0.72, C.steel));
}

// ---- 1F -----------------------------------------------------------------------------------------

function displayShoe(colour: number, x: number, y: number, z: number): THREE.Group {
  return pivot('shoe', x, y, z, box(0.3, 0.06, 0.15, C.white, 0, 0.03, 0), box(0.2, 0.12, 0.14, colour, -0.04, 0.115, 0),
    box(0.12, 0.06, 0.14, colour, 0.09, 0.085, 0), box(0.1, 0.025, 0.145, C.white, -0.01, 0.12, 0));
}

function sneakerWall(): Display {
  const parts: THREE.Object3D[] = [box(1.5, 1.45, 0.04, C.forest, 0, 0.725, -0.82)];
  const colours = [C.red, C.cyan, C.yellow, C.magenta, C.lime, C.orange, C.white, C.blue, C.pink];
  for (let row = 0; row < 3; row++) {
    parts.push(box(1.42, 0.03, 0.26, C.pearl, 0, 0.18 + row * 0.42, -0.66));
    for (let i = 0; i < 3; i++) parts.push(displayShoe(colours[row * 3 + i], -0.46 + i * 0.46, 0.2 + row * 0.42, -0.64));
  }
  const spot = box(0.4, 0.4, 0.01, glow(C.white, 0.2), 0, 0.6, -0.5);
  parts.push(spot);
  return {
    group: group('sneakerwall', ...parts),
    update(t) {
      const i = Math.floor(t / 50) % 9;
      spot.position.set(-0.46 + (i % 3) * 0.46, 0.3 + Math.floor(i / 3) * 0.42, -0.5);
    },
  };
}

function basketball(): Display {
  const hoopBall = pivot('ball', -0.38, 0.18, -0.35, ball(0.18, C.orange, 0, 0, 0, 14), torus(0.18, 0.008, C.black),
    rotated(torus(0.18, 0.008, C.black), 0, Math.PI / 2));
  const number = textPlane('99', 0.3, 0.24, { color: C.white });
  number.position.set(0.34, 0.76, -0.56);
  return {
    group: group('hoops', box(0.46, 0.6, 0.08, C.red, 0.34, 0.76, -0.62), box(0.13, 0.26, 0.07, C.red, 0.05, 0.94, -0.62),
      box(0.13, 0.26, 0.07, C.red, 0.63, 0.94, -0.62), box(0.16, 0.07, 0.09, C.white, 0.34, 1.05, -0.62), number,
      box(0.02, 0.2, 0.02, C.silver, 0.34, 1.18, -0.62), hoopBall, ball(0.15, C.orange, 0.2, 0.15, -0.28, 14), ball(0.14, C.white, 0.52, 0.14, -0.42, 14)),
    update(t) {
      const p = (t % 48) / 48;
      hoopBall.position.y = 0.18 + 4 * p * (1 - p) * 0.62;
      const squash = p < 0.08 || p > 0.92 ? 0.82 : 1;
      hoopBall.scale.set(2 - squash, squash, 1);
      hoopBall.rotation.z = t * 0.03;
    },
  };
}

function closingSale(side: 'left' | 'right'): Display {
  const banner = textPlane(side === 'left' ? ['CLOSING'] : ['SALE'], 1.2, 0.34, { color: C.white, background: C.red, pad: 2 });
  banner.position.set(0, 0.9, -0.02);
  banner.rotation.z = side === 'left' ? 0.05 : -0.05;
  const books: THREE.Object3D[] = [0, 1, 2, 3].map((i) => box(0.5 - i * 0.05, 0.09, 0.05, [C.forest, C.walnut, C.navy, C.maroon][i], side === 'left' ? -0.25 : 0.25, 0.08 + i * 0.095, -0.01));
  return still('closingsale', shutter(1.45, 0, C.sand), banner, ...books);
}

export const DISPLAYS: Record<StoreId, readonly [() => Display, () => Display]> = {
  forever: [foreverMannequins, foreverRack],
  radio: [radioTvs, radioWalkies],
  crook: [crookChair, crookGadgets],
  gamestonk: [gamestonkConsoles, gamestonkRocket],
  kgb: [kgbBears, kgbRobot],
  blockbluster: [leaseWindow, vhsPoster],
  spenders: [lavaLamp, plasmaBall],
  sambaddy: [vinyl, boombox],
  sharper: [vacuum, orb],
  hotspy: [lemonade, corndogs],
  circuit: [deadTvs, deadTvs],
  footlock: [sneakerWall, basketball],
  borderline: [() => closingSale('left'), () => closingSale('right')],
};
