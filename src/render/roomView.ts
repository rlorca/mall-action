/**
 * Store rooms rendered isometrically (SWAT 2 style cutaway): tall back walls on row 0 / column 0, low front
 * walls, fixtures as textured boxes with closed / rummaged looks. Works for any room size; the camera
 * follows the agent and is clamped to the room.
 */
import * as THREE from 'three';
import { C } from '../core/palette';
import { TINY } from '../art/font';
import { storeById } from '../game/layout';
import { pedestalItemVisible } from '../game/room';
import { TILE } from '../game/rooms';
import { JOKE_ITEMS } from '../game/copy';
import type { GameState, RoomState } from '../game/types';
import { animFrame, customTexture, drawText, fillPal, palColor, tileTexture } from './gfx';
import { RIGHT, S, SpritePool, UP, Y_PER_PX, aimCamera, basic, box, floorQuad, VIEW_H, VIEW_W, HUD_H } from './iso';

const PX = Y_PER_PX;
const WALL_H = 44 * PX;
const LOW_H = 5 * PX;
const FIX_H: Record<string, number> = { F: 22 * PX, R: 38 * PX, T: 26 * PX, C: 14 * PX, D: 16 * PX, V: 10 * PX, P: 6 * PX };

export function roomPoint(x: number, y: number, h = 0): THREE.Vector3 {
  return new THREE.Vector3(x, h * PX, y);
}

export class RoomView {
  readonly scene = new THREE.Scene();
  readonly pool: SpritePool;
  private builtFor: RoomState | null = null;
  private root = new THREE.Group();
  private fixtureMeshes: THREE.Mesh[] = [];
  private fixtureOpen: boolean[] = [];
  private theme = 'fashion';
  private camTarget = new THREE.Vector3();
  private camInit = false;

  constructor(private cam: THREE.OrthographicCamera) {
    this.pool = new SpritePool(cam, 6);
    this.scene.add(this.root);
    this.scene.add(this.pool.group);
  }

  private clear(): void {
    this.root.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    this.scene.remove(this.root);
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.fixtureMeshes = [];
    this.fixtureOpen = [];
  }

  private fixtureMats(kind: string, open: boolean): THREE.Material[] {
    const th = this.theme;
    if (kind === 'R') {
      const tex = customTexture('curtain_' + open, 16, 16, (ctx) => {
        fillPal(ctx, C.darkRed, 0, 0, 16, 16);
        for (let x = 0; x < 16; x += 3) fillPal(ctx, C.crimson, x, 0, 1, 16);
        fillPal(ctx, C.gold, 0, 0, 16, 1);
        if (open) {
          fillPal(ctx, C.black, 3, 1, 10, 15);
          fillPal(ctx, C.pink, 6, 4, 4, 3);
        }
      }, true);
      const side = basic(tileTexture(`${th}_wall`, 1));
      const top = basic(tileTexture(`${th}_fixture_top`, 1));
      return [side, side, top, top, basic(tex), side];
    }
    if (kind === 'C') {
      const s = basic(tileTexture(`${th}_counter_side`));
      const sd = basic(tileTexture(`${th}_counter_side`, 1));
      const t = basic(tileTexture(`${th}_counter_top`));
      return [sd, sd, t, t, s, s];
    }
    if (kind === 'D' || kind === 'V' || kind === 'P') {
      const col = kind === 'P' ? C.gold : kind === 'V' ? C.darkGrey : C.green;
      const top = basic(null, palColor(kind === 'D' ? C.lightGreen : col));
      const fr = basic(null, palColor(kind === 'D' ? C.brown : col));
      const sd = basic(null, palColor(kind === 'D' ? C.darkBrown : C.black));
      return [sd, sd, top, top, fr, fr];
    }
    const side = basic(tileTexture(`${th}_fixture_side${open ? '_open' : ''}`));
    const sideD = basic(tileTexture(`${th}_fixture_side${open ? '_open' : ''}`, 1));
    const top = basic(tileTexture(`${th}_fixture_top${open ? '_open' : ''}`));
    return [sideD, sideD, top, top, side, side];
  }

  private build(g: GameState, room: RoomState): void {
    this.clear();
    this.builtFor = room;
    this.camInit = false;
    const def = storeById(room.storeId);
    this.theme = def.theme ?? 'fashion';
    const th = this.theme;
    const W = room.w * TILE, H = room.h * TILE;
    // floor
    const floorTex = tileTexture(`${th}_floor`).clone();
    floorTex.needsUpdate = true;
    floorTex.repeat.set(room.w, room.h);
    const fm = floorQuad(0, 0, 0, W, H, basic(floorTex));
    // floorQuad maps uv 0..1; with repeat that gives 1 tile per 16 units
    this.root.add(fm);
    const wallF = basic(tileTexture(`${th}_wall`));
    const wallS = basic(tileTexture(`${th}_wall`, 1));
    const wallTop = basic(tileTexture(`${th}_wall`, 2));
    const persist = g.level!.rooms[room.storeId]!;
    for (let ty = 0; ty < room.h; ty++) {
      for (let tx = 0; tx < room.w; tx++) {
        const ch = room.grid[ty][tx];
        const x = tx * TILE, z = ty * TILE;
        if (ch === '#') {
          const back = ty === 0 || tx === 0;
          const h = back ? WALL_H : LOW_H;
          this.root.add(box(x, 0, z, TILE, h, TILE, { front: wallF, side: wallS, top: wallTop }));
        } else if (ch === 'd') {
          this.root.add(floorQuad(x, 0.05, z, TILE, TILE, basic(tileTexture('carpet'))));
        } else if (ch === 'L') {
          this.root.add(floorQuad(x, 0.05, z, TILE, TILE, basic(tileTexture('carpet'))));
        } else if ('FRTCDVP'.includes(ch)) {
          const fi = room.fixtures.findIndex((f) => f.tx === tx && f.ty === ty);
          const open = fi >= 0 ? persist.opened[fi] : false;
          const inset = ch === 'D' || ch === 'V' || ch === 'P' ? 3 : ch === 'R' ? 0 : 1;
          const g2 = new THREE.BoxGeometry(TILE - inset * 2, FIX_H[ch], TILE - inset * 2);
          remapUV(g2, TILE - inset * 2, FIX_H[ch], TILE - inset * 2);
          const m = new THREE.Mesh(g2, this.fixtureMats(ch, open));
          m.position.set(x + TILE / 2, FIX_H[ch] / 2, z + TILE / 2);
          this.root.add(m);
          if (fi >= 0) {
            this.fixtureMeshes[fi] = m;
            this.fixtureOpen[fi] = open;
          }
          if (ch === 'V') this.root.add(box(x + 5, 0, z + 5, 6, 0.01, 6, {}));
        }
      }
    }
    // door posts
    const doorCols = room.grid[room.h - 1].split('').map((c, i) => (c === 'd' ? i : -1)).filter((i) => i >= 0);
    if (doorCols.length) {
      const post = basic(null, palColor(C.lightGrey));
      const postD = basic(null, palColor(C.grey));
      const z = (room.h - 1) * TILE;
      this.root.add(box(doorCols[0] * TILE - 2, 0, z, 2, 8 * PX, TILE, { front: post, side: postD, top: post }));
      this.root.add(box((doorCols[doorCols.length - 1] + 1) * TILE, 0, z, 2, 8 * PX, TILE, { front: post, side: postD, top: post }));
    }
    // listening booth sign
    if (room.grid.some((r) => r.includes('L'))) {
      const ly = room.grid.findIndex((r) => r.includes('L'));
      const lx = room.grid[ly].indexOf('L');
      const tex = customTexture('sideb', 26, 8, (ctx) => {
        fillPal(ctx, C.black, 0, 0, 26, 8);
        drawText(ctx, 'SIDE B', 13, 2, { font: TINY, color: C.cyan, shadow: null, align: 'center' });
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(26 / S, 8 / S), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5 }));
      m.quaternion.copy(this.cam.quaternion);
      m.position.copy(roomPoint(lx * TILE + TILE, ly * TILE, 34));
      this.root.add(m);
    }
    void H;
  }

  update(g: GameState, room: RoomState, t: number): void {
    if (this.builtFor !== room) this.build(g, room);
    const persist = g.level!.rooms[room.storeId]!;
    room.fixtures.forEach((f, i) => {
      const open = persist.opened[i];
      if (this.fixtureOpen[i] !== open && this.fixtureMeshes[i]) {
        this.fixtureMeshes[i].material = this.fixtureMats(f.kind, open);
        this.fixtureOpen[i] = open;
      }
    });
    const pool = this.pool;
    pool.begin();
    const p = room.player;

    // demo TVs, clerk, pedestal item
    room.grid.forEach((row, ty) =>
      row.split('').forEach((ch, tx) => {
        if (ch === 'V') pool.draw('demo_tv', animFrame('demo_tv', t + tx * 3), roomPoint(tx * TILE + 8, ty * TILE + 8, 10), { bias: 2 });
        if (ch === 'K' && room.cave?.clerk) pool.draw('clerk', animFrame('clerk', t), roomPoint(tx * TILE + 8, ty * TILE + 8), {});
        if (ch === 'P' && pedestalItemVisible(room)) {
          const it = JOKE_ITEMS.find((j) => j.id === room.cave!.item)!;
          pool.draw(it.sprite, 0, roomPoint(tx * TILE + 8, ty * TILE + 8, 6 + (Math.floor(t / 16) % 2)), { bias: 2 });
        }
      }),
    );

    // radar: flashing "!" over the package fixture
    if (g.power.radar && Math.floor(t / 10) % 2 === 0) {
      room.fixtures.forEach((f, i) => {
        if (!persist.opened[i] && persist.contents[i].k === 'package') pool.draw('exclaim', animFrame('exclaim', t), roomPoint(f.tx * TILE + 8, f.ty * TILE + 8, (FIX_H[f.kind] ?? 0) / PX + 2), { bias: 12 });
      });
    }

    // guards
    for (const gd of room.guards) {
      if (gd.dead > 0 && gd.dead % 4 < 2 && gd.dead > 20) continue;
      let name: string;
      let flip = false;
      if (gd.kind === 'bot') name = 'bot';
      else if (gd.dead > 0) name = 'tspy_dead';
      else if (gd.undies > 0) name = 'tspy_undies';
      else if (gd.dir === 'up') name = 'tspy_up';
      else if (gd.dir === 'down') name = 'tspy_down';
      else {
        name = 'tspy_side';
        flip = gd.dir === 'left';
      }
      const frame = gd.kind === 'bot' ? animFrame('bot', t) : Math.floor(gd.walkT / 8) % 2;
      const pal = gd.hit > 0 && gd.hit % 2 === 0 ? [C.white, C.white, C.white] : gd.stun > 0 && t % 8 < 4 ? [C.navy, C.blue, C.lightBlue] : undefined;
      pool.draw(name, frame, roomPoint(gd.x, gd.y + 6), { flip, pal });
      if (gd.aim > 0 && gd.aim < 10 && t % 4 < 2) pool.draw('flash', 0, roomPoint(gd.x, gd.y + 6, 8), { bias: 8 });
    }
    for (const toy of room.toys) pool.draw('toy', animFrame('toy', t), roomPoint(toy.x, toy.y + 3), { flip: toy.dir === 'left' });
    for (const pf of room.puffs) pool.draw('smoke', Math.min(2, Math.floor(pf.t / 10)), roomPoint(pf.x, pf.y + 4, pf.big ? 10 : 4), { bias: 14 });
    for (const b of room.bullets) {
      if (b.owner === 'shoe') pool.draw('shoe', 0, roomPoint(b.x, b.y, 8), { anchor: 'center', bias: 8 });
      else pool.draw('bullet', 0, roomPoint(b.x, b.y, 8), { anchor: 'center', pal: b.owner === 'player' ? [C.black, C.yellow, C.white] : [C.black, C.red, C.salmon], bias: 8 });
    }

    // the agent
    const blinkOff = (p.invuln > 0 && Math.floor(t / 3) % 2 === 0) || (p.dead > 60 && t % 4 < 2);
    if (!blinkOff) {
      let name: string;
      let flip = false;
      let frame = Math.floor(p.walkT / 8) % 2;
      if (p.dead > 0) {
        name = 'tspy_dead';
      } else if (p.hold) {
        name = 'tagent_hold';
        frame = 0;
      } else if (p.stun > 0) {
        name = 'tagent_stun';
        frame = animFrame('tagent_stun', t);
      } else if (p.face === 'up') name = 'tagent_up';
      else if (p.face === 'down') name = 'tagent_down';
      else {
        name = 'tagent_side';
        flip = p.face === 'left';
      }
      if (!p.moving && !p.hold && p.stun <= 0) frame = 0;
      const pal = p.dead > 0 ? [C.black, C.red, C.skin] : g.power.invincible > 0 ? (Math.floor(t / 2) % 2 ? [C.black, C.yellow, C.white] : undefined) : undefined;
      pool.draw(name, frame, roomPoint(p.x, p.y + 6), { flip, pal });
      if (p.hold) pool.draw(p.hold.sprite, 0, roomPoint(p.x, p.y + 6, 15), { bias: 8 });
    }

    pool.end();

    // camera: follow, clamped so the view stays inside the room (centred if smaller)
    const target = roomPoint(p.x, p.y, 8);
    const corners = [roomPoint(0, 0, 44), roomPoint(room.w * TILE, 0, 0), roomPoint(0, room.h * TILE, 0), roomPoint(room.w * TILE, room.h * TILE, 0), roomPoint(0, 0, 0), roomPoint(room.w * TILE, 0, 44), roomPoint(0, room.h * TILE, 44)];
    const sx = corners.map((c) => c.dot(RIGHT) * S);
    const sy = corners.map((c) => c.dot(UP) * S);
    const minX = Math.min(...sx), maxX = Math.max(...sx), minY = Math.min(...sy), maxY = Math.max(...sy);
    const halfW = VIEW_W / 2, halfH = (VIEW_H - HUD_H - 16) / 2;
    let tx = target.dot(RIGHT) * S, ty = target.dot(UP) * S;
    tx = maxX - minX <= VIEW_W ? (minX + maxX) / 2 : Math.max(minX + halfW, Math.min(maxX - halfW, tx));
    ty = maxY - minY <= halfH * 2 ? (minY + maxY) / 2 : Math.max(minY + halfH, Math.min(maxY - halfH, ty));
    const want = new THREE.Vector3().addScaledVector(RIGHT, tx / S).addScaledVector(UP, ty / S);
    if (!this.camInit) {
      this.camTarget.copy(want);
      this.camInit = true;
    } else this.camTarget.lerp(want, 0.2);
    const sh = g.fx.shake;
    // view centre sits between the HUD and the bottom store strip
    aimCamera(this.cam, this.camTarget, HUD_H + (VIEW_H - HUD_H - 16) / 2, sh > 0 ? ((t % 3) - 1) * 2 : 0, 0);
  }

}

function remapUV(g: THREE.BoxGeometry, w: number, h: number, d: number): void {
  // one texture tile per face (fixtures are a single tile wide)
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nrm = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const px = pos.getX(i) / w + 0.5, py = pos.getY(i) / h + 0.5, pz = pos.getZ(i) / d + 0.5;
    if (Math.abs(nrm.getY(i)) > 0.5) uv.setXY(i, px, 1 - pz);
    else if (Math.abs(nrm.getX(i)) > 0.5) uv.setXY(i, 1 - pz, py * Math.max(1, h / (16 * PX)));
    else uv.setXY(i, px, py * Math.max(1, h / (16 * PX)));
  }
}
