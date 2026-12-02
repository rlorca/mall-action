/**
 * Isometric camera + pixel-exact billboards.
 *
 * Classic 2:1 pixel isometry: camera yaw 45 deg, elevation 30 deg, orthographic, with S = sqrt(2) screen
 * pixels per world unit on the view plane. Then +X moves 1 px right / 0.5 px down, +Z 1 px left /
 * 0.5 px down, and one game pixel of height (Y_PER_PX world units) is exactly one screen pixel.
 * The camera and every sprite are snapped to whole screen pixels, so nothing shimmers.
 */
import * as THREE from 'three';
import { spriteInfo, spriteTexture } from './gfx';

export const VIEW_W = 256;
export const VIEW_H = 240;
export const HUD_H = 16;
export const S = Math.SQRT2;
const ELEV = Math.PI / 6;
/** world units per game pixel of height */
export const Y_PER_PX = 1 / (Math.cos(ELEV) * S);

export const DIR = new THREE.Vector3(Math.cos(ELEV) * Math.SQRT1_2, Math.sin(ELEV), Math.cos(ELEV) * Math.SQRT1_2).normalize();
export const RIGHT = new THREE.Vector3(Math.SQRT1_2, 0, -Math.SQRT1_2);
export const UP = new THREE.Vector3().crossVectors(RIGHT, DIR).normalize().negate();
// sanity: UP should point mostly +Y
if (UP.y < 0) UP.negate();

export function makeCamera(): THREE.OrthographicCamera {
  const cam = new THREE.OrthographicCamera(-VIEW_W / 2 / S, VIEW_W / 2 / S, VIEW_H / 2 / S, -VIEW_H / 2 / S, 1, 4000);
  cam.up.copy(UP);
  return cam;
}

export function toScreen(p: THREE.Vector3): { x: number; y: number } {
  return { x: p.dot(RIGHT) * S, y: p.dot(UP) * S };
}

const tmp = new THREE.Vector3();
/**
 * Point the camera at `target`, which will appear at screen pixel (VIEW_W/2, centreY) of the 240-line view.
 * Returns the snapped target.
 */
export function aimCamera(cam: THREE.OrthographicCamera, target: THREE.Vector3, centreY = HUD_H + (VIEW_H - HUD_H) / 2, shakeX = 0, shakeY = 0): void {
  const sx = target.dot(RIGHT) * S;
  const sy = target.dot(UP) * S;
  // screen-space offset: the view centre is VIEW_H/2; we want the target at centreY (from top)
  const wantY = sy + (centreY - VIEW_H / 2);
  const rx = Math.round(sx) + shakeX - sx;
  const ry = Math.round(wantY) + shakeY - sy;
  tmp.copy(target).addScaledVector(RIGHT, rx / S).addScaledVector(UP, ry / S);
  cam.position.copy(tmp).addScaledVector(DIR, 1500);
  cam.lookAt(tmp);
  cam.updateMatrixWorld();
}

/** Screen position (pixels from top-left of the 256x240 view) of a world point for the given camera. */
export function projectToView(cam: THREE.Camera, p: THREE.Vector3): { x: number; y: number } {
  const v = p.clone().project(cam);
  return { x: Math.round((v.x + 1) * 0.5 * VIEW_W), y: Math.round((1 - v.y) * 0.5 * VIEW_H) };
}

// ---------------------------------------------------------------- billboard pool
export interface DrawOpts {
  flip?: boolean;
  pal?: readonly number[];
  dark?: number;
  /** extra screen-pixel offsets */
  dx?: number;
  dy?: number;
  /** depth bias toward the camera (world units) */
  bias?: number;
  /** anchor: 'foot' = bottom-centre (default), 'center' */
  anchor?: 'foot' | 'center' | 'top';
  renderOrder?: number;
}

const planeGeo = new THREE.PlaneGeometry(1, 1);

export class SpritePool {
  private meshes: THREE.Mesh[] = [];
  private used = 0;
  readonly group = new THREE.Group();
  constructor(private cam: THREE.OrthographicCamera, private defaultBias = 6) {}

  begin(): void {
    this.used = 0;
  }

  /** Draw sprite `name` frame `frame` with its foot (bottom-centre) at world point p. */
  draw(name: string, frame: number, p: THREE.Vector3, o: DrawOpts = {}): void {
    const info = spriteInfo(name);
    if (!info) return;
    let m = this.meshes[this.used];
    if (!m) {
      m = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide, transparent: false }));
      this.meshes.push(m);
      this.group.add(m);
    }
    this.used++;
    const mat = m.material as THREE.MeshBasicMaterial;
    const tex = spriteTexture(name, frame, o.pal, o.dark ?? 0);
    if (mat.map !== tex) {
      mat.map = tex;
      mat.needsUpdate = true;
    }
    m.visible = true;
    m.renderOrder = o.renderOrder ?? 0;
    m.quaternion.copy(this.cam.quaternion);
    m.scale.set((o.flip ? -1 : 1) * (info.w / S), info.h / S, 1);
    // pixel snap: left edge and bottom edge on whole screen pixels
    const sx = p.dot(RIGHT) * S;
    const sy = p.dot(UP) * S;
    const anchorY = o.anchor === 'center' ? -info.h / 2 : o.anchor === 'top' ? -info.h : 0;
    const left = Math.round(sx - info.w / 2 + (o.dx ?? 0));
    const bottom = Math.round(sy + anchorY - (o.dy ?? 0));
    const cx = left + info.w / 2;
    const cy = bottom + info.h / 2;
    m.position.copy(p).addScaledVector(RIGHT, (cx - sx) / S).addScaledVector(UP, (cy - sy) / S).addScaledVector(DIR, o.bias ?? this.defaultBias);
  }

  end(): void {
    for (let i = this.used; i < this.meshes.length; i++) this.meshes[i].visible = false;
  }
}

// ---------------------------------------------------------------- simple box builder
export interface BoxFaces {
  top?: THREE.Material;
  front?: THREE.Material; // +Z face (screen lower-left)
  side?: THREE.Material; // +X face (screen lower-right)
  back?: THREE.Material;
  left?: THREE.Material;
  bottom?: THREE.Material;
}

/** Axis-aligned box from min corner (x,y,z) with size (w,h,d). Hidden faces default to the front material. */
export function box(x: number, y: number, z: number, w: number, h: number, d: number, f: BoxFaces): THREE.Mesh {
  const g = new THREE.BoxGeometry(w, h, d);
  // UVs in world units / 16 so tile textures repeat at 16 units
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nrm = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const px = pos.getX(i) + w / 2, py = pos.getY(i) + h / 2, pz = pos.getZ(i) + d / 2;
    const nx = nrm.getX(i), ny = nrm.getY(i);
    let u: number, v: number;
    if (Math.abs(ny) > 0.5) {
      u = (x + px) / 16;
      v = -(z + pz) / 16;
    } else if (Math.abs(nx) > 0.5) {
      u = -(z + pz) / 16;
      v = (y + py) / (16 * Y_PER_PX);
    } else {
      u = (x + px) / 16;
      v = (y + py) / (16 * Y_PER_PX);
    }
    uv.setXY(i, u, v);
  }
  const fallback = f.front ?? f.top ?? new THREE.MeshBasicMaterial({ color: 0x404040 });
  // BoxGeometry material order: +x, -x, +y, -y, +z, -z
  const mats = [f.side ?? fallback, f.left ?? fallback, f.top ?? fallback, f.bottom ?? fallback, f.front ?? fallback, f.back ?? fallback];
  const m = new THREE.Mesh(g, mats);
  m.position.set(x + w / 2, y + h / 2, z + d / 2);
  return m;
}

/** A vertical rectangle facing +Z at depth z (for facades/decals), from (x, y) size (w, h). */
export function wallQuad(x: number, y: number, z: number, w: number, h: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(planeGeo, mat);
  m.scale.set(w, h, 1);
  m.position.set(x + w / 2, y + h / 2, z);
  return m;
}

/** A horizontal rectangle facing +Y. */
export function floorQuad(x: number, y: number, z: number, w: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(planeGeo, mat);
  m.rotation.x = -Math.PI / 2;
  m.scale.set(w, d, 1);
  m.position.set(x + w / 2, y, z + d / 2);
  return m;
}

export function basic(tex?: THREE.Texture | null, color?: THREE.Color): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial();
  if (tex) m.map = tex;
  if (color) m.color = color;
  return m;
}

/** Texture with UVs covering a quad exactly once (not tiled). */
export function decal(tex: THREE.Texture, alpha = false): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ map: tex });
  if (alpha) m.alphaTest = 0.5;
  return m;
}
