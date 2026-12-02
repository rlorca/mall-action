/**
 * The mall as an isometric diorama. Game (x, y) maps to world X = x, Y = (P_floor - y) * Y_PER_PX and a
 * walking-lane depth Z, so every floor is a balcony walkway in front of its row of storefronts, stacked
 * in a big atrium. This module only READS game state.
 */
import * as THREE from 'three';
import { C } from '../core/palette';
import { TINY } from '../art/font';
import {
  ANCHOR_X, BENCHES, CAR_H, ESCALATORS, FOUNTAINS, KIOSKS, LEVEL_W, NUM_FLOORS, PARKING, PHOTO_BOOTH, PILLARS, PLANTS,
  SHAFTS, STORES, WAGON, ZIP_START, floorY, shaftServes, type StoreDef,
} from '../game/layout';
import { carAtFloor, zipY } from '../game/mall';
import { floorAt } from '../game/layout';
import type { GameState, LevelState, MallPlayer, MallSpy } from '../game/types';
import { animFrame, customTexture, darker, drawText, fillPal, measure, palColor, spriteTexture, tileTexture } from './gfx';
import { DIR, RIGHT, S, SpritePool, UP, Y_PER_PX, aimCamera, basic, box, floorQuad, wallQuad } from './iso';

export const WALK_D = 22;
export const LANE_Z = 13;
/** vertical render scale: floors are drawn 60 px apart so storefronts show under the balcony above */
export const K = 1.25;
export const SLAB_PX = 4;
const REF_Y = floorY(PARKING);
export const ESC_Z = WALK_D + 8;

export function wy(gy: number): number {
  return (REF_Y - gy) * Y_PER_PX * K;
}
export function mallPoint(gx: number, gy: number, z = LANE_Z): THREE.Vector3 {
  return new THREE.Vector3(gx, wy(gy), z);
}

const PX = Y_PER_PX; // one game pixel of height in world units

interface StoreMeshes {
  def: StoreDef;
  door: THREE.Mesh;
  glass: THREE.Mesh[];
  sale: THREE.Mesh | null;
}

function staticBillboard(tex: THREE.Texture, w: number, h: number, foot: THREE.Vector3, cam: THREE.Camera, bias = 2): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }));
  m.quaternion.copy(cam.quaternion);
  m.scale.set(w / S, h / S, 1);
  const sx = foot.dot(RIGHT) * S, sy = foot.dot(UP) * S;
  const left = Math.round(sx - w / 2), bottom = Math.round(sy);
  m.position.copy(foot).addScaledVector(RIGHT, (left + w / 2 - sx) / S).addScaledVector(UP, (bottom + h / 2 - sy) / S).addScaledVector(DIR, bias);
  return m;
}

function doorTex(kind: string): THREE.Texture {
  return customTexture('door_' + kind, 16, 22, (ctx) => {
    const col: Record<string, [number, number]> = {
      red: [C.darkRed, C.red],
      redHi: [C.red, C.salmon],
      blue: [C.darkBlue, C.blue],
      dark: [C.black, C.darkGrey],
    };
    if (kind === 'shutter') {
      fillPal(ctx, C.grey, 0, 0, 16, 22);
      for (let y = 1; y < 22; y += 3) fillPal(ctx, C.darkGrey, 0, y, 16, 1);
      fillPal(ctx, C.lightGrey, 0, 20, 16, 2);
      return;
    }
    const [a, b] = col[kind] ?? col.dark;
    fillPal(ctx, C.black, 0, 0, 16, 22);
    fillPal(ctx, a, 1, 1, 6, 21);
    fillPal(ctx, a, 9, 1, 6, 21);
    fillPal(ctx, b, 2, 2, 4, 9);
    fillPal(ctx, b, 10, 2, 4, 9);
    fillPal(ctx, C.yellow, 6, 12, 1, 3);
    fillPal(ctx, C.yellow, 9, 12, 1, 3);
  });
}

function facadeTex(s: StoreDef): THREE.Texture {
  const accent: Record<string, number> = {
    f12: C.magenta, radioshock: C.red, crookstone: C.slate, gamestonk: C.purple, kgb: C.crimson, blockbluster: C.navy,
    spenders: C.violet, sambaddy: C.orange, sharper: C.darkGrey, hotspy: C.gold, circuitpity: C.darkRed, footlock: C.darkGrey,
    borderline: C.darkBrown,
  };
  return customTexture('facade_' + s.id, 80, 32, (ctx) => {
    const a = accent[s.id] ?? C.grey;
    fillPal(ctx, a, 0, 0, 80, 32);
    fillPal(ctx, C.black, 0, 0, 80, 1);
    // sign band (role colour) with the store name in the tiny font
    const fg = s.role === 'target' ? C.yellow : s.role === 'powerup' ? C.white : C.grey;
    const bg = s.role === 'target' ? C.darkRed : s.role === 'powerup' ? C.darkBlue : C.black;
    fillPal(ctx, C.black, 1, 1, 78, 9);
    fillPal(ctx, bg, 2, 2, 76, 7);
    const name = s.name.length * 4 - 1 <= 74 ? s.name : s.sign.join(' ');
    drawText(ctx, name, 40, 3, { font: TINY, color: fg, shadow: null, align: 'center' });
    // window frames + glass
    for (const wx of [5, 51]) {
      fillPal(ctx, C.black, wx, 10, 26, 21);
      ctx.clearRect(wx + 1, 11, 24, 20);
      fillPal(ctx, C.white, wx + 2, 12, 2, 1);
      fillPal(ctx, C.white, wx + 2, 13, 1, 1);
    }
    fillPal(ctx, darker(a), 0, 30, 80, 2);
    // door frame
    fillPal(ctx, C.black, 31, 9, 18, 23);
  });
}

function windowGlassTex(dim: boolean): THREE.Texture {
  return customTexture('glass_' + dim, 24, 20, (ctx) => {
    fillPal(ctx, dim ? C.black : C.slate, 0, 0, 24, 20);
    if (!dim) {
      fillPal(ctx, C.teal, 0, 0, 24, 2);
      for (let i = 0; i < 4; i++) fillPal(ctx, C.teal, 3 + i * 6, 3 + i, 1, 3);
    }
  });
}

export class MallView {
  readonly scene = new THREE.Scene();
  readonly pool: SpritePool;
  private stores: StoreMeshes[] = [];
  private grates: { shaft: number; floor: number; mesh: THREE.Mesh }[] = [];
  private cars: { group: THREE.Group; doorL: THREE.Mesh; doorR: THREE.Mesh; light: THREE.Mesh }[] = [];
  private wet: THREE.Mesh[] = [];
  private dark: THREE.Mesh[] = [];
  private water: THREE.Texture;
  private wagon = new THREE.Group();
  private camTarget = new THREE.Vector3();
  private camInit = false;
  private shatters: { x: number; floor: number; t: number }[] = [];
  private lampState = new Map<number, string>();

  constructor(private cam: THREE.OrthographicCamera) {
    this.pool = new SpritePool(cam, 4);
    this.scene.add(this.pool.group);
    this.water = tileTexture('water');
    this.build();
  }

  // ------------------------------------------------------------------ static build
  private build(): void {
    const sc = this.scene;
    const matTop = (t: string, dark = 0) => basic(tileTexture(t, dark));
    const floorMat = matTop('mall_floor');
    const roofMat = matTop('roof');
    const parkMat = matTop('parking');
    const fascia = basic(tileTexture('mall_wall', 2));
    const fasciaSide = basic(tileTexture('mall_wall', 3));
    const wallMat = basic(tileTexture('mall_wall'));
    const brick = basic(tileTexture('brick'));
    const brickDark = basic(tileTexture('brick', 1));
    const slabT = SLAB_PX * PX;

    for (let f = 0; f < NUM_FLOORS; f++) {
      const Y = wy(floorY(f));
      const top = f === 0 ? roofMat : f === PARKING ? parkMat : floorMat;
      const z0 = f === 0 || f === PARKING ? -56 : 0;
      // slab segments around shaft openings
      const holes = SHAFTS.filter((s) => shaftServes(s, f)).map((s) => [s.x, s.x + s.w]).sort((a, b) => a[0] - b[0]);
      let x = 0;
      const segs: [number, number][] = [];
      for (const [h0, h1] of holes) {
        segs.push([x, h0]);
        x = h1;
      }
      segs.push([x, LEVEL_W]);
      for (const [a, b] of segs) if (b > a) sc.add(box(a, Y - slabT, z0, b - a, slabT, WALK_D - z0, { top, front: fascia, side: fasciaSide }));
      // opening rims (back strip behind each hole so the pit reads)
      for (const [h0, h1] of holes) {
        if (z0 < 0) sc.add(box(h0, Y - slabT, z0, h1 - h0, slabT, -z0, { top, front: fascia, side: fasciaSide }));
        sc.add(box(h0, Y - slabT * 3, -2, h1 - h0, slabT * 3, 2, { top: fascia, front: basic(tileTexture('elevator_inside', 2)) }));
      }
      // front railing: posts + rail
      if (f !== PARKING) {
        const railMat = basic(null, palColor(C.lightGrey));
        const railDark = basic(null, palColor(C.grey));
        for (const [a, b] of segs) {
          if (b - a < 4) continue;
          sc.add(box(a, Y + 9 * PX, WALK_D - 1.5, b - a, 1.2 * PX, 1.5, { top: railMat, front: railMat, side: railDark }));
          for (let px = a + 6; px < b - 2; px += 16) sc.add(box(px, Y, WALK_D - 1.2, 1, 9 * PX, 1, { front: railDark, side: railDark, top: railMat }));
        }
      }
      // back wall
      if (f > 0 && f < PARKING) {
        const h = (48 * K - SLAB_PX) * PX;
        // wall segments between storefronts; storefront spans get a recessed dark interior
        const spans = STORES.filter((st) => st.floor === f).map((st) => [st.x, st.x + st.w]).sort((a, b) => a[0] - b[0]);
        let wx0 = 0;
        for (const [a, b] of [...spans, [LEVEL_W, LEVEL_W]]) {
          if (a > wx0) sc.add(box(wx0, Y, -4, a - wx0, h, 4, { front: wallMat, top: wallMat, side: wallMat }));
          if (b > a) {
            sc.add(box(a, Y + 32 * PX, -4, b - a, h - 32 * PX, 4, { front: wallMat, top: wallMat, side: wallMat }));
            sc.add(wallQuad(a, Y, -10, b - a, 32 * PX, basic(null, palColor(C.black))));
            sc.add(floorQuad(a, Y + 0.02, -10, b - a, 10, basic(null, palColor(C.darkGrey))));
          }
          wx0 = Math.max(wx0, b);
        }
      }
      if (f === PARKING) {
        sc.add(box(0, Y, z0 - 4, LEVEL_W, 56 * PX, 4, { front: brick, top: brick, side: brickDark }));
        for (const px of PILLARS) sc.add(box(px - 6, Y, -20, 12, 56 * PX, 12, { front: basic(tileTexture('mall_pillar')), side: basic(tileTexture('mall_pillar', 1)), top: basic(tileTexture('mall_pillar')) }));
        // parking stripes
        for (let px = 40; px < LEVEL_W; px += 56) sc.add(floorQuad(px, Y + 0.05, z0 + 4, 2, 36, basic(null, palColor(C.offWhite))));
      }
      // left end cap
      sc.add(box(-6, Y - slabT, z0, 6, 48 * K * PX, WALK_D - z0, { front: brick, side: brickDark, top: brick }));
    }
    // roof parapet and machine rooms
    const Yr = wy(floorY(0));
    const parapet = basic(tileTexture('mall_wall', 1));
    sc.add(box(0, Yr, -60, LEVEL_W, 6 * PX, 4, { front: parapet, top: basic(tileTexture('mall_wall')), side: parapet }));
    for (const s of SHAFTS) {
      const topY = wy(floorY(s.top));
      const hh = 44 * K * PX;
      const shell = basic(tileTexture('mall_wall', 1));
      const shellTop = basic(tileTexture('roof', 1));
      if (s.top === 0) {
        sc.add(box(s.x - 4, topY + 44 * K * PX, -4, s.w + 8, 6 * PX, WALK_D + 2, { top: shellTop, front: shell, side: basic(tileTexture('mall_wall', 2)) }));
        sc.add(box(s.x - 4, topY, -4, 4, hh, WALK_D, { front: shell, side: basic(tileTexture('mall_wall', 2)), top: shellTop }));
        sc.add(box(s.x + s.w, topY, -4, 4, hh, WALK_D, { front: shell, side: basic(tileTexture('mall_wall', 2)), top: shellTop }));
      }
      // shaft corner posts (glass elevator frame)
      const postMat = basic(null, palColor(C.grey));
      const bottomY = wy(floorY(s.bottom));
      for (const px of [s.x - 1, s.x + s.w]) sc.add(box(px, bottomY, WALK_D - 1, 1, topY - bottomY + 44 * K * PX, 1, { front: postMat, side: postMat, top: postMat }));
      // grates
      for (let f = s.top; f <= s.bottom; f++) {
        const m = floorQuad(s.x, wy(floorY(f)) + 0.02, 0, s.w, WALK_D, basic(tileTexture('grate')));
        m.visible = false;
        sc.add(m);
        this.grates.push({ shaft: SHAFTS.indexOf(s), floor: f, mesh: m });
      }
      // car
      const g = new THREE.Group();
      const ins = basic(tileTexture('elevator_inside'));
      const insD = basic(tileTexture('elevator_inside', 1));
      const doorM = basic(tileTexture('elevator_door'));
      const doorD = basic(tileTexture('elevator_door', 1));
      const roofM = basic(tileTexture('grate', 1));
      g.add(box(0, -3 * PX, 0, s.w, 3 * PX, WALK_D, { top: basic(tileTexture('carpet')), front: insD, side: insD }));
      g.add(box(0, 0, 0, s.w, CAR_H * K * PX, 2, { front: ins, side: insD, top: roofM }));
      g.add(box(0, CAR_H * K * PX, 0, s.w, 3 * PX, WALK_D, { top: roofM, front: doorD, side: doorD }));
      const doorL = box(0, 0, 2, 1.5, CAR_H * K * PX, WALK_D - 2, { side: doorM, front: doorD, top: doorD });
      const doorR = box(s.w - 1.5, 0, 2, 1.5, CAR_H * K * PX, WALK_D - 2, { side: doorM, front: doorD, top: doorD });
      g.add(doorL, doorR);
      const light = box(s.w / 2 - 3, CAR_H * K * PX - 1, 6, 6, 1, 6, { top: basic(null, palColor(C.paleYellow)), front: basic(null, palColor(C.yellow)) });
      g.add(light);
      g.position.set(s.x, 0, 0);
      sc.add(g);
      this.cars.push({ group: g, doorL, doorR, light });
    }

    // storefronts
    for (const s of STORES) {
      const Y = wy(floorY(s.floor));
      const fm = basic(facadeTex(s));
      fm.alphaTest = 0.5;
      sc.add(wallQuad(s.x, Y, 0.05, s.w, 32 * PX, fm));
      const glass: THREE.Mesh[] = [];
      const door = wallQuad(s.x + 32, Y, 0.15, 16, 22 * PX, basic(doorTex('dark')));
      sc.add(door);
      if (s.id === 'circuitpity') {
        const sh = basic(tileTexture('shutter'));
        sc.add(wallQuad(s.x + 4, Y + 11 * PX, 0.2, s.w - 8, 11 * PX, sh));
      }
      let sale: THREE.Mesh | null = null;
      if (s.role !== 'closed') {
        const tex = customTexture('sale70', 24, 9, (ctx) => {
          fillPal(ctx, C.black, 0, 0, 24, 9);
          fillPal(ctx, C.yellow, 1, 1, 22, 7);
          drawText(ctx, '70%OFF', 12, 2, { font: TINY, color: C.red, shadow: null, align: 'center' });
        });
        sale = staticBillboard(tex, 24, 9, mallPoint(s.x + 18, floorY(s.floor) - 2, 4), this.cam, 3);
        sale.visible = false;
        sc.add(sale);
      }
      this.stores.push({ def: s, door, glass, sale });
    }

    // escalators (in the atrium, in front of the walkways)
    for (const e of ESCALATORS) {
      const yb = wy(floorY(e.floorBottom)), yt = wy(floorY(e.floorTop));
      const z0 = WALK_D, z1 = WALK_D + 16;
      const geo = new THREE.BufferGeometry();
      const v = [e.xBottom, yb, z0, e.xTop, yt, z0, e.xTop, yt, z1, e.xBottom, yb, z1];
      const len = Math.hypot(e.xTop - e.xBottom, (yt - yb) / PX);
      geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, len / 16, 0, len / 16, 1, 0, 1], 2));
      geo.setIndex([0, 2, 1, 0, 3, 2]);
      const stepMat = basic(tileTexture('escalator'));
      stepMat.side = THREE.DoubleSide;
      sc.add(new THREE.Mesh(geo, stepMat));
      // side panel (front, facing +Z)
      const pg = new THREE.BufferGeometry();
      const lo = 6 * PX;
      pg.setAttribute('position', new THREE.Float32BufferAttribute([e.xBottom, yb - lo, z1, e.xTop, yt - lo, z1, e.xTop, yt + 8 * PX, z1, e.xBottom, yb + 8 * PX, z1], 3));
      pg.setIndex([0, 1, 2, 0, 2, 3]);
      const pm = basic(null, palColor(C.grey));
      pm.side = THREE.DoubleSide;
      sc.add(new THREE.Mesh(pg, pm));
      const rail = new THREE.BufferGeometry();
      rail.setAttribute('position', new THREE.Float32BufferAttribute([e.xBottom, yb + 8 * PX, z1, e.xTop, yt + 8 * PX, z1, e.xTop, yt + 9.5 * PX, z1, e.xBottom, yb + 9.5 * PX, z1], 3));
      rail.setIndex([0, 1, 2, 0, 2, 3]);
      const rm = basic(null, palColor(C.black));
      rm.side = THREE.DoubleSide;
      sc.add(new THREE.Mesh(rail, rm));
    }

    // kiosks
    for (const k of KIOSKS) {
      const Y = wy(floorY(k.floor));
      sc.add(box(k.x - 5, Y, 4, 10, 18 * PX, 6, { top: basic(null, palColor(C.lightGrey)), front: basic(tileTexture('mall_pillar')), side: basic(tileTexture('mall_pillar', 1)) }));
      const scr = customTexture('kiosk_scr', 8, 8, (ctx) => {
        fillPal(ctx, C.navy, 0, 0, 8, 8);
        fillPal(ctx, C.lightBlue, 1, 1, 6, 1);
        fillPal(ctx, C.red, 2, 4, 2, 2);
        fillPal(ctx, C.white, 5, 3, 1, 3);
      });
      sc.add(wallQuad(k.x - 4, Y + 8 * PX, 10.05, 8, 8 * PX, basic(scr)));
    }
    // photo booth
    {
      const b = PHOTO_BOOTH;
      const Y = wy(floorY(b.floor));
      const curtain = customTexture('booth_curtain', 16, 16, (ctx) => {
        fillPal(ctx, C.darkRed, 0, 0, 16, 16);
        for (let x = 0; x < 16; x += 4) fillPal(ctx, C.red, x, 0, 2, 16);
      });
      const shell = basic(null, palColor(C.purple));
      const shellD = basic(null, palColor(C.navy));
      sc.add(box(b.x, Y, 0, b.w, 36 * PX, 12, { top: basic(null, palColor(C.violet)), front: basic(curtain), side: shellD, back: shell }));
      const label = customTexture('booth_label', 22, 7, (ctx) => {
        fillPal(ctx, C.black, 0, 0, 22, 7);
        drawText(ctx, 'PHOTO', 11, 1, { font: TINY, color: C.yellow, shadow: null, align: 'center' });
      });
      sc.add(wallQuad(b.x + 1, Y + 37 * PX, 12.05, 22, 7 * PX, basic(label)));
    }
    // fountains
    for (const fo of FOUNTAINS) {
      const Y = wy(floorY(fo.floor));
      const rim = basic(tileTexture('tile_white'));
      const rimD = basic(tileTexture('tile_white', 1));
      sc.add(box(fo.x, Y, 2, fo.w, 6 * PX, 18, { top: rim, front: rim, side: rimD }));
      sc.add(floorQuad(fo.x + 2, Y + 6 * PX + 0.05, 4, fo.w - 4, 14, basic(this.water)));
      sc.add(box(fo.x + fo.w / 2 - 2, Y + 6 * PX, 9, 4, 12 * PX, 4, { top: basic(this.water), front: rim, side: rimD }));
    }
    // benches & plants
    for (const b of BENCHES) {
      const Y = wy(floorY(b.floor));
      const wood = basic(tileTexture('wood_panel'));
      sc.add(box(b.x - 10, Y + 4 * PX, 2, 20, 2 * PX, 8, { top: wood, front: basic(tileTexture('wood_panel', 1)), side: basic(tileTexture('wood_panel', 1)) }));
      sc.add(box(b.x - 9, Y, 3, 2, 4 * PX, 6, { front: basic(null, palColor(C.darkGrey)) }));
      sc.add(box(b.x + 7, Y, 3, 2, 4 * PX, 6, { front: basic(null, palColor(C.darkGrey)) }));
    }
    for (const p of PLANTS) {
      const Y = wy(floorY(p.floor));
      sc.add(box(p.x - 5, Y, 2, 10, 7 * PX, 8, { top: basic(null, palColor(C.darkBrown)), front: basic(null, palColor(C.brown)), side: basic(null, palColor(C.darkBrown)) }));
      const leaves = basic(null, palColor(C.green));
      const leavesD = basic(null, palColor(C.darkGreen));
      sc.add(box(p.x - 7, Y + 7 * PX, 1, 14, 10 * PX, 10, { top: basic(null, palColor(C.lightGreen)), front: leaves, side: leavesD }));
      sc.add(box(p.x - 4, Y + 17 * PX, 3, 8, 6 * PX, 6, { top: basic(null, palColor(C.lightGreen)), front: leaves, side: leavesD }));
    }

    // parking: station wagon
    this.buildWagon();
    // skyscraper + zip-line
    {
      const sky = basic(tileTexture('sky_window'));
      const skyD = basic(tileTexture('sky_window', 1));
      const top = wy(ZIP_START.y - 30);
      const bottom = wy(floorY(PARKING));
      const sk = box(-170, bottom, -120, 120, top - bottom, 90, { front: sky, side: skyD, top: basic(null, palColor(C.darkGrey)) });
      sc.add(sk);
      const a = mallPoint(ZIP_START.x - 40, zipY(ZIP_START.x - 40), LANE_Z);
      const b = mallPoint(ANCHOR_X, floorY(0) - 24, LANE_Z);
      const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-60, top, -40), a, b]);
      sc.add(new THREE.Line(lg, new THREE.LineBasicMaterial({ color: palColor(C.lightGrey) })));
      sc.add(box(ANCHOR_X - 1.5, wy(floorY(0)), LANE_Z - 1.5, 3, 24 * PX, 3, { front: basic(null, palColor(C.grey)), side: basic(null, palColor(C.darkGrey)), top: basic(null, palColor(C.lightGrey)) }));
      // rooftop AC units
      for (const ax of [200, 470, 600]) {
        sc.add(box(ax, wy(floorY(0)), -40, 30, 14 * PX, 20, { top: basic(tileTexture('grate')), front: basic(tileTexture('mall_pillar', 1)), side: basic(tileTexture('mall_pillar', 2)) }));
      }
    }

    // wet floor decals & darkness volumes (pooled)
    for (let i = 0; i < 4; i++) {
      const wetTex = customTexture('wet', 16, 16, (ctx) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x + y * 3) % 5 === 0 || (x * 7 + y) % 11 === 0) fillPal(ctx, C.lightBlue, x, y, 1, 1);
      }, true);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: wetTex, alphaTest: 0.5 }));
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      sc.add(m);
      this.wet.push(m);
    }
    for (let i = 0; i < 4; i++) {
      const dt = customTexture('dither', 4, 4, (ctx) => {
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2 === 0 || (x % 2 === 0 && y % 2 === 0)) fillPal(ctx, C.black, x, y, 1, 1);
      }, true);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: dt, alphaTest: 0.5 }));
      m.visible = false;
      m.renderOrder = 5;
      sc.add(m);
      this.dark.push(m);
    }
  }

  private buildWagon(): void {
    const g = this.wagon;
    const wood = basic(tileTexture('wood_panel'));
    const woodD = basic(tileTexture('wood_panel', 1));
    const body = basic(null, palColor(C.cream));
    const bodyD = basic(null, palColor(C.gold));
    const glass = basic(null, palColor(C.slate));
    const tire = basic(null, palColor(C.black));
    const L = WAGON.w, D = 24;
    g.add(box(0, 3 * PX, 0, L, 9 * PX, D, { top: body, front: wood, side: woodD }));
    g.add(box(4, 12 * PX, 1, L - 16, 8 * PX, D - 2, { top: body, front: glass, side: glass }));
    g.add(box(L - 12, 12 * PX, 1, 2, 8 * PX, D - 2, { top: body, front: body, side: bodyD }));
    g.add(box(4, 20 * PX, 1, L - 16, 1.5 * PX, D - 2, { top: basic(null, palColor(C.lightGrey)), front: bodyD, side: bodyD }));
    for (const wx of [8, L - 18]) {
      g.add(box(wx, 0, -1, 10, 6 * PX, 3, { front: tire, side: tire, top: tire }));
      g.add(box(wx, 0, D - 2, 10, 6 * PX, 3, { front: tire, side: tire, top: tire }));
    }
    g.add(box(L - 1, 5 * PX, 3, 1.5, 3 * PX, 4, { side: basic(null, palColor(C.paleYellow)) }));
    g.add(box(L - 1, 5 * PX, D - 7, 1.5, 3 * PX, 4, { side: basic(null, palColor(C.paleYellow)) }));
    g.position.set(WAGON.x, wy(floorY(PARKING)), -30);
    this.scene.add(g);
  }

  // ------------------------------------------------------------------ per frame
  /** Draw the mall for the given level (or a static showcase when level is null). */
  update(g: GameState | null, l: LevelState | null, t: number, camOverride?: THREE.Vector3): void {
    const pool = this.pool;
    pool.begin();
    this.water.offset.set(Math.floor(t / 12) / 16, 0);
    const blink = Math.floor(t / 20) % 2 === 0;

    // storefronts: door colour shows the role
    for (const sm of this.stores) {
      const s = sm.def;
      const cleared = !!l?.cleared[s.id];
      let kind = 'dark';
      if (s.role === 'closed') kind = 'shutter';
      else if (s.role === 'powerup') kind = 'blue';
      else if (!cleared) kind = blink ? 'red' : 'redHi';
      const mat = sm.door.material as THREE.MeshBasicMaterial;
      const tex = doorTex(kind);
      if (mat.map !== tex) {
        mat.map = tex;
        mat.needsUpdate = true;
      }
      for (const gl of sm.glass) {
        const gm = gl.material as THREE.MeshBasicMaterial;
        const gt = windowGlassTex(cleared || s.role === 'closed');
        if (gm.map !== gt) {
          gm.map = gt;
          gm.needsUpdate = true;
        }
      }
      if (sm.sale) sm.sale.visible = !!g?.blackFriday && !(s.role === 'target' && cleared);
      const fy = floorY(s.floor);
      for (const [side, wx] of [['l', 18], ['r', 64]] as const) {
        const name = `disp_${s.id}_${side}`;
        pool.draw(name, animFrame(name, t + wx), new THREE.Vector3(s.x + wx - 5, wy(fy) - 4 * PX, -5), { dark: cleared ? 2 : 0, bias: 0 });
      }
    }

    // cars & grates
    const cars = l?.cars;
    SHAFTS.forEach((s, i) => {
      const cy = cars ? cars[i].y : floorY(s.startFloor);
      const cm = this.cars[i];
      cm.group.position.y = wy(cy);
      const open = cars ? !cars[i].moving && carAtFloor(cars[i]) >= 0 : true;
      cm.doorL.visible = !open;
      cm.doorR.visible = !open;
    });
    for (const gr of this.grates) {
      const cy = cars ? cars[gr.shaft].y : floorY(SHAFTS[gr.shaft].startFloor);
      gr.mesh.visible = floorY(gr.floor) > cy + 0.5;
    }

    if (l && g) this.drawActors(g, l, t);
    else this.drawShowcase(t);

    // camera
    let target: THREE.Vector3;
    if (camOverride) target = camOverride;
    else if (l) {
      const p = l.player;
      const gx = Math.max(116, Math.min(LEVEL_W - 116, p.x));
      const gy = Math.max(floorY(0) - 40, Math.min(floorY(PARKING) - 30, p.y - 20));
      target = mallPoint(gx, gy, LANE_Z);
    } else target = mallPoint(384, floorY(3) - 20);
    if (!this.camInit || camOverride) {
      this.camTarget.copy(target);
      this.camInit = !camOverride;
    } else {
      this.camTarget.x += (target.x - this.camTarget.x) * 0.2;
      this.camTarget.y += (target.y - this.camTarget.y) * 0.12;
      this.camTarget.z = target.z;
      if (Math.abs(target.x - this.camTarget.x) < 0.3) this.camTarget.x = target.x;
      if (Math.abs(target.y - this.camTarget.y) < 0.3) this.camTarget.y = target.y;
    }
    const sh = g?.fx.shake ?? 0;
    const shx = sh > 0 ? (((t * 7) % 3) - 1) * Math.min(3, Math.ceil(sh / 4)) : 0;
    const shy = sh > 0 ? (((t * 5) % 3) - 1) * Math.min(2, Math.ceil(sh / 4)) : 0;
    aimCamera(this.cam, this.camTarget, undefined, shx, shy);
    pool.end();
  }

  resetCamera(): void {
    this.camInit = false;
  }

  private drawShowcase(t: number): void {
    // a few idle actors for the title screen
    const pool = this.pool;
    const fy = floorY(3);
    const wx = 100 + ((t * 0.5) % 500);
    pool.draw('walker_a', animFrame('walker_a', t), mallPoint(wx, fy), {});
    pool.draw('walker_b', animFrame('walker_b', t + 4), mallPoint(wx - 22, fy), {});
    pool.draw('spy_walk', animFrame('spy_walk', t), mallPoint(560 - ((t * 0.4) % 300), floorY(4)), { flip: true });
  }

  private playerSprite(g: GameState, p: MallPlayer, t: number): { name: string; frame: number } | null {
    switch (p.mode) {
      case 'zip':
        return { name: 'agent_hang', frame: animFrame('agent_hang', t) };
      case 'drop':
        return { name: 'agent_jump', frame: 0 };
      case 'crouch':
        return { name: 'agent_crouch', frame: 0 };
      case 'selfie':
        return { name: 'agent_selfie', frame: 0 };
      case 'dead':
        return { name: 'agent_dead', frame: p.t < 30 ? 0 : 1 };
      case 'hidden':
        return null;
      case 'door':
        return { name: 'agent_back', frame: 0 };
      default:
        break;
    }
    if (p.airborne) return { name: p.kick ? 'agent_kick' : 'agent_jump', frame: 0 };
    if (p.slide !== 0) return { name: p.kick ? 'agent_kick' : 'agent_stand', frame: 0 };
    if (p.duck) return { name: p.shootPose > 0 ? 'agent_duckshoot' : 'agent_duck', frame: 0 };
    if (p.shootPose > 0) return { name: 'agent_shoot', frame: 0 };
    if (p.mode === 'escalator' || (p.vx !== 0 && !p.airborne)) return { name: 'agent_walk', frame: Math.floor(p.walkT / 6) % 3 };
    void g;
    return { name: 'agent_stand', frame: 0 };
  }

  private spySprite(s: MallSpy, t: number): { name: string; frame: number } {
    switch (s.mode) {
      case 'dead':
        return { name: 'spy_dead', frame: s.t < 10 ? 0 : 1 };
      case 'aim':
        return { name: s.aimLow ? 'spy_aim_low' : 'spy_aim_high', frame: 0 };
      case 'recover':
        return { name: s.aimLow ? 'spy_aim_low' : 'spy_aim_high', frame: 0 };
      case 'duck':
        return { name: 'spy_duck', frame: 0 };
      case 'walk':
        return s.walkT > 0 && t % 2 >= 0 ? { name: 'spy_walk', frame: Math.floor(s.walkT / 8) % 2 } : { name: 'spy_stand', frame: 0 };
      default:
        return { name: 'spy_stand', frame: 0 };
    }
  }

  private drawActors(g: GameState, l: LevelState, t: number): void {
    const pool = this.pool;
    // lamps & disco balls
    l.lamps.forEach((lamp, i) => {
      const prev = this.lampState.get(i);
      if (prev !== lamp.state && lamp.state === 'gone') this.shatters.push({ x: lamp.x, floor: lamp.floor, t: 0 });
      this.lampState.set(i, lamp.state);
      if (lamp.state === 'gone') return;
      const name = lamp.disco ? 'discoball' : 'lamp';
      const fy = floorY(lamp.floor);
      const y = lamp.state === 'hang' ? fy - 30 : lamp.y;
      pool.draw(name, lamp.disco ? animFrame(name, t) : 0, mallPoint(lamp.x, y + (lamp.state === 'hang' ? 0 : 6), LANE_Z - 2), { anchor: lamp.state === 'hang' ? 'foot' : 'foot' });
      if (lamp.state === 'hang') {
        // cord up to the ceiling
        for (let k = 0; k < 2; k++) pool.draw('bullet', 0, mallPoint(lamp.x, fy - 46 + k * 0, LANE_Z - 2), { pal: [C.black, C.black, C.black], dy: -k });
      }
    });
    for (const sh of this.shatters) {
      sh.t++;
      pool.draw('shards', animFrame('shards', sh.t), mallPoint(sh.x, floorY(sh.floor)), {});
    }
    this.shatters = this.shatters.filter((s) => s.t < 50);

    // wet patches
    this.wet.forEach((m, i) => {
      const w = l.wet[i];
      m.visible = !!w;
      if (!w) return;
      m.scale.set(w.x1 - w.x0, WALK_D - 6, 1);
      m.position.set((w.x0 + w.x1) / 2, wy(floorY(w.floor)) + 0.05, (WALK_D - 6) / 2 + 3);
      pool.draw('wetsign', 0, mallPoint(w.x0 + 4, floorY(w.floor), 5), {});
    });
    // darkness
    this.dark.forEach((m, i) => {
      const d = l.darkness[i];
      m.visible = !!d;
      if (!d) return;
      m.scale.set(112, 56 * PX, 1);
      m.position.set(d.x, wy(floorY(d.floor)) + 28 * PX, WALK_D + 0.5);
    });

    // NPCs
    const j = l.janitor;
    const jn = j.mode === 'mop' ? 'janitor_mop' : 'janitor_walk';
    pool.draw(jn, animFrame(jn, t), mallPoint(j.x, floorY(4), LANE_Z - 3), { flip: j.dir < 0 });
    for (const w of l.walkers) {
      const n = l.walkers.indexOf(w) === 0 ? 'walker_a' : 'walker_b';
      pool.draw(n, Math.floor(w.walkT / 8) % 2, mallPoint(w.x, floorY(w.floor), LANE_Z + 1), { flip: w.dir < 0 });
    }
    const c = l.cop;
    pool.draw(c.whistle > 0 ? 'cop_whistle' : 'cop_ride', Math.floor(c.walkT / 6) % 2, mallPoint(c.x, floorY(c.floor), LANE_Z + 2), { flip: c.dir < 0 });

    // spies
    for (const s of l.spies) {
      const sp = this.spySprite(s, t);
      let z = LANE_Z;
      if (s.mode === 'emerge') z = 1 + (LANE_Z - 1) * Math.min(1, s.t / 30);
      const flash = s.mode === 'dead' && s.t > 24 && s.t % 4 < 2;
      if (!flash) pool.draw(sp.name, sp.frame, mallPoint(s.x, s.y, z), { flip: s.face < 0, bias: s.mode === 'emerge' ? 1 : 4 });
      if (s.mode === 'aim' && s.t > 20 && s.t % 4 < 2) pool.draw('flash', 0, mallPoint(s.x + s.face * 10, s.y - (s.aimLow ? 2 : 12), z), {});
    }

    // pickups, coins
    for (const pk of l.pickups) if (pk.t > 120 || pk.t % 8 < 4) pool.draw('pu_' + pk.kind, 0, mallPoint(pk.x, pk.y, LANE_Z + 2), {});
    for (const cn of l.coins) {
      if (cn.t < 120 && cn.t % 8 >= 4) continue;
      const n = cn.gold ? 'coin_gold' : 'coin';
      pool.draw(n, animFrame(n, t), mallPoint(cn.x, cn.y + 1, LANE_Z + 3), {});
    }

    // player
    const p = l.player;
    const blinkOff = (p.invuln > 0 && Math.floor(t / 3) % 2 === 0) || (p.mode === 'dead' && p.t > 70 && t % 4 < 2);
    const sp = this.playerSprite(g, p, t);
    if (sp && !blinkOff) {
      let z = LANE_Z;
      if (p.mode === 'escalator') z = ESC_Z;
      if (p.mode === 'door') z = Math.max(2, LANE_Z - (g.fade?.t ?? 0) * 0.5);
      const pal = g.power.invincible > 0 ? (Math.floor(t / 2) % 3 === 0 ? [C.black, C.yellow, C.white] : Math.floor(t / 2) % 3 === 1 ? [C.black, C.magenta, C.skin] : undefined) : undefined;
      pool.draw(sp.name, sp.frame, mallPoint(p.x, p.y, z), { flip: p.face < 0, pal, bias: 5 });
      if (p.shootPose > 7) pool.draw('flash', 0, mallPoint(p.x + p.face * 11, p.y - (p.duck ? 2 : 12), z), {});
    }
    if (p.mode === 'selfie' && l.arrival.t > 8 && l.arrival.t < 24) pool.draw('flash', 0, mallPoint(p.x + 6, p.y - 22, LANE_Z), {});

    // bullets
    for (const b of l.bullets) {
      const bf = floorY(floorAt(b.y0 + 10));
      pool.draw('bullet', 0, new THREE.Vector3(b.x, wy(bf) + (bf - b.y - 2) * PX, LANE_Z), { pal: b.owner === 'player' ? [C.black, C.yellow, C.white] : [C.black, C.red, C.salmon], bias: 6 });
    }
  }

  /** World position of a mall game point (for overlay projections). */
  point(gx: number, gy: number, z = LANE_Z): THREE.Vector3 {
    return mallPoint(gx, gy, z);
  }

  /** Level-clear cutscene: wagon drives off, a spy chases waving a receipt. */
  drawClearScene(t: number): void {
    const pool = this.pool;
    pool.begin();
    const drive = Math.max(0, t - 60);
    const dx = drive * drive * 0.0016;
    this.wagon.position.x = WAGON.x + dx;
    const spyX = WAGON.x - 30 + Math.min(dx, t * 0.9);
    pool.draw('spy_receipt', animFrame('spy_receipt', t), mallPoint(spyX, floorY(PARKING), LANE_Z), {});
    const target = mallPoint(WAGON.x + 30 + Math.min(dx, 140), floorY(PARKING) - 40, LANE_Z);
    aimCamera(this.cam, target);
    // cars & grates keep their last state
    pool.end();
  }

  resetWagon(): void {
    this.wagon.position.x = WAGON.x;
  }
}
