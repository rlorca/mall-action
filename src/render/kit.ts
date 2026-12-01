// A small kit for building low-poly models from boxes, cylinders and spheres,
// plus pixel-font textures and static-geometry baking.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ADVANCE, GLYPH_H, eachPixel } from '../ui/font';

// Colours are used exactly as authored.
THREE.ColorManagement.enabled = false;

const materials = new Map<string, THREE.MeshLambertMaterial>();
const glows = new Map<string, THREE.MeshBasicMaterial>();
const geometries = new Map<string, THREE.BufferGeometry>();

export interface MatOptions {
  emissive?: number;
  opacity?: number;
  double?: boolean;
}

/** A shared lit material. */
export function mat(color: number, options: MatOptions = {}): THREE.MeshLambertMaterial {
  const key = `${color}/${options.emissive ?? 0}/${options.opacity ?? 1}/${options.double ? 1 : 0}`;
  let m = materials.get(key);
  if (!m) {
    m = new THREE.MeshLambertMaterial({
      color,
      emissive: options.emissive ?? 0,
      transparent: (options.opacity ?? 1) < 1,
      opacity: options.opacity ?? 1,
      side: options.double ? THREE.DoubleSide : THREE.FrontSide,
    });
    materials.set(key, m);
  }
  return m;
}

/** A shared unlit material for neon, screens and lamps. */
export function glow(color: number, opacity = 1): THREE.MeshBasicMaterial {
  const key = `${color}/${opacity}`;
  let m = glows.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
    glows.set(key, m);
  }
  return m;
}

export type Paint = number | THREE.Material;

const resolve = (paint: Paint): THREE.Material => (typeof paint === 'number' ? mat(paint) : paint);

function geometry(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geometries.get(key);
  if (!g) {
    g = make();
    geometries.set(key, g);
  }
  return g;
}

function mesh(g: THREE.BufferGeometry, paint: Paint, x: number, y: number, z: number): THREE.Mesh {
  const m = new THREE.Mesh(g, resolve(paint));
  m.position.set(x, y, z);
  return m;
}

export const box = (w: number, h: number, d: number, paint: Paint, x = 0, y = 0, z = 0): THREE.Mesh =>
  mesh(geometry(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), paint, x, y, z);

export const cylinder = (
  top: number, bottom: number, h: number, paint: Paint, x = 0, y = 0, z = 0, segments = 10,
): THREE.Mesh =>
  mesh(geometry(`c${top},${bottom},${h},${segments}`,
    () => new THREE.CylinderGeometry(top, bottom, h, segments)), paint, x, y, z);

export const ball = (r: number, paint: Paint, x = 0, y = 0, z = 0, segments = 10): THREE.Mesh =>
  mesh(geometry(`s${r},${segments}`,
    () => new THREE.SphereGeometry(r, segments, Math.max(6, Math.round(segments * 0.75)))), paint, x, y, z);

export const torus = (r: number, tube: number, paint: Paint, x = 0, y = 0, z = 0): THREE.Mesh =>
  mesh(geometry(`t${r},${tube}`, () => new THREE.TorusGeometry(r, tube, 6, 16)), paint, x, y, z);

export const plane = (w: number, h: number, paint: Paint, x = 0, y = 0, z = 0): THREE.Mesh =>
  mesh(geometry(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)), paint, x, y, z);

export const ring = (inner: number, outer: number, paint: Paint): THREE.Mesh =>
  mesh(geometry(`r${inner},${outer}`, () => new THREE.RingGeometry(inner, outer, 20)), paint, 0, 0, 0);

export function group(name: string, ...children: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  if (children.length) g.add(...children);
  return g;
}

/** A group positioned at a point (used as a joint pivot). */
export function pivot(name: string, x: number, y: number, z: number, ...children: THREE.Object3D[]): THREE.Group {
  const g = group(name, ...children);
  g.position.set(x, y, z);
  return g;
}

export const rotated = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0): T => {
  o.rotation.set(x, y, z);
  return o;
};

// ---- pixel textures -------------------------------------------------------------

/** A texture from RGBA pixels; row 0 of the painter is the top of the image. */
export function pixelTexture(
  w: number, h: number, paint: (x: number, y: number) => [number, number], nearest = true,
): THREE.DataTexture {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [color, alpha] = paint(x, y);
      const i = ((h - 1 - y) * w + x) * 4;
      data[i] = (color >> 16) & 255;
      data[i + 1] = (color >> 8) & 255;
      data[i + 2] = color & 255;
      data[i + 3] = alpha;
    }
  }
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  t.magFilter = nearest ? THREE.NearestFilter : THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

export interface TextOptions {
  color: number;
  background?: number;
  /** Padding around the text in font pixels. */
  pad?: number;
}

export interface TextImage {
  texture: THREE.DataTexture;
  /** Size in font pixels. */
  width: number;
  height: number;
}

const textCache = new Map<string, TextImage>();

/** Render lines of pixel-font text into a texture. */
export function textImage(lines: readonly string[], options: TextOptions): TextImage {
  const pad = options.pad ?? 1;
  const key = `${lines.join('\n')}/${options.color}/${options.background ?? -1}/${pad}`;
  const cached = textCache.get(key);
  if (cached) return cached;
  const longest = Math.max(1, ...lines.map((l) => l.length));
  const width = longest * ADVANCE - 1 + pad * 2;
  const height = lines.length * (GLYPH_H + 2) - 2 + pad * 2;
  const lit = new Set<number>();
  lines.forEach((line, row) => {
    const offset = pad + Math.floor(((longest - line.length) * ADVANCE) / 2);
    eachPixel(line, (x, y) => lit.add((pad + row * (GLYPH_H + 2) + y) * width + offset + x));
  });
  const SCALE = 6;
  const texture = pixelTexture(width * SCALE, height * SCALE, (x, y) => {
    const on = lit.has(Math.floor(y / SCALE) * width + Math.floor(x / SCALE));
    if (on) return [options.color, 255];
    return options.background === undefined ? [options.color, 0] : [options.background, 255];
  }, false);
  const image = { texture, width, height };
  textCache.set(key, image);
  return image;
}

const textMaterials = new Map<TextImage, THREE.MeshBasicMaterial>();

/** A flat sign: text on a plane scaled to fit inside maxW x maxH world units. */
export function textPlane(
  lines: string | readonly string[], maxW: number, maxH: number, options: TextOptions,
): THREE.Mesh {
  const image = textImage(typeof lines === 'string' ? [lines] : lines, options);
  const unit = Math.min(maxW / image.width, maxH / image.height);
  let material = textMaterials.get(image);
  if (!material) {
    material = new THREE.MeshBasicMaterial({
      map: image.texture, transparent: options.background === undefined, alphaTest: 0.05,
    });
    textMaterials.set(image, material);
  }
  const m = plane(image.width * unit, image.height * unit, material);
  m.name = 'text';
  return m;
}

// ---- baking ----------------------------------------------------------------------

/**
 * Merge a static group's meshes into one mesh per material, to keep draw calls
 * low. Transparent and textured meshes are kept as they are.
 */
export function bake(source: THREE.Object3D): THREE.Group {
  source.updateMatrixWorld(true);
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const keep: THREE.Mesh[] = [];
  source.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.visible) return;
    const material = o.material as THREE.Material & { map?: unknown };
    if (material.transparent || material.map) {
      keep.push(o);
      return;
    }
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    let list = buckets.get(material);
    if (!list) buckets.set(material, (list = []));
    list.push(g);
  });
  const out = group(source.name);
  for (const [material, list] of buckets) {
    const merged = mergeGeometries(list, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, material);
    mesh.userData.baked = true;
    out.add(mesh);
    for (const g of list) g.dispose();
  }
  for (const m of keep) {
    const world = m.matrixWorld.clone();
    const copy = new THREE.Mesh(m.geometry, m.material);
    copy.name = m.name;
    world.decompose(copy.position, copy.quaternion, copy.scale);
    out.add(copy);
  }
  return out;
}

/** A soft dark disc to ground a character. */
export function contactShadow(radius = 0.42): THREE.Mesh {
  const m = new THREE.Mesh(
    geometry(`d${radius}`, () => new THREE.CircleGeometry(radius, 16)),
    glow(0x000000, 0.42),
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.y = 0.6;
  m.name = 'shadow';
  return m;
}

/** The lighting shared by every 3D view: bright tops, medium fronts, dark sides. */
export function addLights(scene: THREE.Scene): { sky: THREE.HemisphereLight; sun: THREE.DirectionalLight } {
  const sky = new THREE.HemisphereLight(0xfff4e8, 0x4a3a78, 2.0);
  const sun = new THREE.DirectionalLight(0xffffff, 1.55);
  sun.position.set(-0.35, 1, 0.75);
  scene.add(sky, sun);
  return { sky, sun };
}
