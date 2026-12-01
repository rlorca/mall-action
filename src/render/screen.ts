// The monitor: 3D views are drawn into one buffer, the 2D layer is laid over
// them, and the whole picture goes through an optional CRT pass.
import * as THREE from 'three';
import { UI_H, UI_W } from '../core/constants';
import './kit';
import type { View3D } from './view';

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Curvature only ever bends the picture inwards from the corners and samples
// are clamped to the edge, so nothing is blanked or covered.
const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D tScene;
uniform sampler2D tUi;
uniform float crt;
uniform float time;
uniform float lines;
uniform vec2 resolution;
varying vec2 vUv;

vec3 picture(vec2 uv) {
  uv = clamp(uv, vec2(0.0), vec2(1.0));
  vec3 scene = texture2D(tScene, uv).rgb;
  vec4 ui = texture2D(tUi, uv);
  return mix(scene, ui.rgb, ui.a);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  if (crt < 0.5) {
    gl_FragColor = vec4(picture(vUv), 1.0);
    return;
  }
  vec2 c = vUv * 2.0 - 1.0;
  // Barrel curvature: edge midpoints stay put, corners pull in.
  vec2 bent = c * (1.0 + vec2(0.022, 0.034) * (c.yx * c.yx));
  vec2 uv = bent * 0.5 + 0.5;
  float split = 0.55 / resolution.x + 0.00025 * abs(c.x);
  vec3 col;
  col.r = picture(uv + vec2(split, 0.0)).r;
  col.g = picture(uv).g;
  col.b = picture(uv - vec2(split, 0.0)).b;
  // A little bloom from neighbouring pixels.
  vec3 near = picture(uv + vec2(2.0 / resolution.x, 0.0)) + picture(uv - vec2(2.0 / resolution.x, 0.0));
  col += max(near * 0.5 - 0.55, 0.0) * 0.18;
  // Scanlines and a faint aperture mask.
  float beam = 0.5 + 0.5 * cos(uv.y * lines * 6.2831853);
  col *= 0.76 + 0.34 * beam;
  float mask = mod(floor(gl_FragCoord.x), 3.0);
  col *= mix(vec3(1.0), mask < 1.0 ? vec3(1.07, 0.96, 0.96) : mask < 2.0 ? vec3(0.96, 1.07, 0.96) : vec3(0.96, 0.96, 1.07), 0.7);
  // Vignette, with a soft shadow where the tube curves away.
  float vignette = 1.0 - 0.2 * pow(dot(c * vec2(0.74, 0.82), c * vec2(0.74, 0.82)), 1.6);
  vec2 over = max(abs(bent) - 1.0, 0.0);
  vignette *= 1.0 - clamp((over.x + over.y) * 7.0, 0.0, 0.55);
  col *= clamp(vignette, 0.35, 1.0);
  // Noise and a slow rolling bar.
  col += (hash(floor(uv * vec2(lines * 1.333, lines)) + fract(time * 0.137) * 91.7) - 0.5) * 0.045;
  col *= 1.0 + 0.014 * sin(uv.y * 9.0 - time * 0.045);
  gl_FragColor = vec4(col * 1.07, 1.0);
}
`;

export class Screen {
  readonly renderer: THREE.WebGLRenderer;
  readonly ui: HTMLCanvasElement;
  readonly uiContext: CanvasRenderingContext2D;
  private target: THREE.WebGLRenderTarget;
  private uiTexture: THREE.CanvasTexture;
  private readonly quad = new THREE.Scene();
  private readonly quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly material: THREE.ShaderMaterial;
  private width = UI_W;
  private height = UI_H;
  private scale = 0;

  /** Throws when WebGL cannot start. */
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.setPixelRatio(1);
    this.ui = document.createElement('canvas');
    const context = this.ui.getContext('2d');
    if (!context) throw new Error('2D canvas unavailable');
    this.uiContext = context;
    this.target = new THREE.WebGLRenderTarget(UI_W, UI_H, { samples: 4 });
    this.uiTexture = this.makeUiTexture();
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        tScene: { value: this.target.texture },
        tUi: { value: this.uiTexture },
        crt: { value: 1 },
        time: { value: 0 },
        lines: { value: 240 },
        resolution: { value: new THREE.Vector2(UI_W, UI_H) },
      },
      depthTest: false,
      depthWrite: false,
    });
    this.quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material));
    this.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
  }

  private makeUiTexture(): THREE.CanvasTexture {
    const texture = new THREE.CanvasTexture(this.ui);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.colorSpace = THREE.NoColorSpace;
    return texture;
  }

  /** Fit a 4:3 picture into the window, letterboxed. */
  resize(windowW: number, windowH: number, ratio: number): void {
    const cssW = Math.max(160, Math.floor(Math.min(windowW, (windowH * 4) / 3)));
    const cssH = Math.floor((cssW * 3) / 4);
    const density = Math.min(ratio, 1440 / cssH);
    this.width = Math.max(1, Math.round(cssW * density));
    this.height = Math.max(1, Math.round(cssH * density));
    this.renderer.setSize(this.width, this.height, false);
    const canvas = this.renderer.domElement;
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    this.target.setSize(this.width, this.height);
    const scale = Math.max(1, Math.min(3, Math.round(this.height / UI_H)));
    if (scale !== this.scale) {
      this.scale = scale;
      this.ui.width = UI_W * scale;
      this.ui.height = UI_H * scale;
      this.uiTexture.dispose();
      this.uiTexture = this.makeUiTexture();
      this.material.uniforms.tUi.value = this.uiTexture;
    }
    this.uiContext.setTransform(scale, 0, 0, scale, 0, 0);
    this.uiContext.imageSmoothingEnabled = false;
    this.material.uniforms.resolution.value.set(this.width, this.height);
    // At least three device pixels per scanline, so the lines stay even.
    this.material.uniforms.lines.value = Math.max(90, Math.min(240, Math.floor(this.height / 3)));
  }

  render(views: readonly View3D[], crt: boolean, time: number): void {
    const r = this.renderer;
    const sx = this.width / UI_W;
    const sy = this.height / UI_H;
    this.target.viewport.set(0, 0, this.width, this.height);
    this.target.scissorTest = false;
    r.setRenderTarget(this.target);
    r.setClearColor(0x000000, 1);
    r.clear();
    for (const view of views) {
      const { x, y, w, h } = view.rect;
      const px = Math.round(x * sx);
      const py = Math.round(this.height - (y + h) * sy);
      this.target.viewport.set(px, py, Math.round(w * sx), Math.round(h * sy));
      this.target.scissor.copy(this.target.viewport);
      this.target.scissorTest = true;
      r.setRenderTarget(this.target);
      r.render(view.scene, view.camera);
    }
    this.uiTexture.needsUpdate = true;
    this.material.uniforms.crt.value = crt ? 1 : 0;
    this.material.uniforms.time.value = time;
    r.setRenderTarget(null);
    r.render(this.quad, this.quadCamera);
  }
}
