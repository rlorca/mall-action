/**
 * Renderer: the isometric 3D view renders into a 256x240 target; the 2D overlay (HUD/text) is a 256x240
 * canvas texture; a final full-screen pass composites both, scales by the largest whole factor that fits
 * the window (nearest neighbour, black letterbox) and applies the optional CRT effect.
 */
import * as THREE from 'three';
import type { GameState } from '../game/types';
import { WAGON, floorY, PARKING } from '../game/layout';
import { HUD_H, VIEW_H, VIEW_W, makeCamera, projectToView } from './iso';
import { MallView, mallPoint } from './mallView';
import { RoomView, roomPoint } from './roomView';
import * as O from './overlay';

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uWorld;
uniform sampler2D uOverlay;
uniform vec2 uRes;      // 256x240
uniform vec2 uOut;      // output size in pixels (scaled game area)
uniform float uCrt;
uniform float uTime;
uniform float uBright;
varying vec2 vUv;

vec2 curve(vec2 uv) {
  vec2 c = uv - 0.5;
  float r2 = dot(c, c);
  return 0.5 + c * (1.0 + 0.10 * r2 + 0.035 * r2 * r2);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 sampleGame(vec2 uv) {
  vec2 px = (floor(uv * uRes) + 0.5) / uRes;
  vec3 w = texture2D(uWorld, px).rgb;
  vec4 o = texture2D(uOverlay, vec2(px.x, 1.0 - px.y));
  return mix(w, o.rgb, step(0.5, o.a));
}

void main() {
  vec2 uv = vUv;
  if (uCrt < 0.5) {
    gl_FragColor = vec4(sampleGame(uv) * uBright, 1.0);
    return;
  }
  vec2 cuv = curve(uv);
  if (cuv.x < 0.0 || cuv.x > 1.0 || cuv.y < 0.0 || cuv.y > 1.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  // slight horizontal bleed between neighbouring game pixels
  float dx = 0.35 / uRes.x;
  vec3 col = sampleGame(cuv) * 0.8 + sampleGame(cuv + vec2(dx, 0.0)) * 0.1 + sampleGame(cuv - vec2(dx, 0.0)) * 0.1;
  // scanlines: darken the gap between game lines
  float line = fract(cuv.y * uRes.y);
  float scan = 0.72 + 0.28 * smoothstep(0.0, 0.35, line) * smoothstep(1.0, 0.65, line);
  col *= scan;
  // aperture-ish column mask
  float colm = mod(floor(gl_FragCoord.x), 3.0);
  col *= colm == 0.0 ? vec3(1.06, 0.97, 0.97) : colm == 1.0 ? vec3(0.97, 1.06, 0.97) : vec3(0.97, 0.97, 1.06);
  // vignette
  vec2 v = cuv - 0.5;
  col *= clamp(1.0 - dot(v, v) * 0.9, 0.0, 1.0);
  // noise
  col += (hash(cuv * uRes + uTime) - 0.5) * 0.045;
  col *= 1.12;
  gl_FragColor = vec4(col * uBright, 1.0);
}
`;

export class Renderer {
  readonly gl: THREE.WebGLRenderer;
  readonly camera = makeCamera();
  readonly mall: MallView;
  readonly room: RoomView;
  private rt: THREE.WebGLRenderTarget;
  private overlayCanvas: HTMLCanvasElement;
  readonly octx: CanvasRenderingContext2D;
  private overlayTex: THREE.CanvasTexture;
  private quadScene = new THREE.Scene();
  private quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private mat: THREE.ShaderMaterial;
  crt = true;
  toast: O.ShellToast | null = null;
  private blank = new THREE.Scene();

  constructor(private canvas: HTMLCanvasElement) {
    THREE.ColorManagement.enabled = false;
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.gl.setPixelRatio(1);
    this.gl.autoClear = true;
    this.rt = new THREE.WebGLRenderTarget(VIEW_W, VIEW_H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, generateMipmaps: false });
    this.rt.texture.colorSpace = THREE.NoColorSpace;
    this.overlayCanvas = document.createElement('canvas');
    this.overlayCanvas.width = VIEW_W;
    this.overlayCanvas.height = VIEW_H;
    this.octx = this.overlayCanvas.getContext('2d')!;
    this.octx.imageSmoothingEnabled = false;
    this.overlayTex = new THREE.CanvasTexture(this.overlayCanvas);
    this.overlayTex.minFilter = THREE.NearestFilter;
    this.overlayTex.magFilter = THREE.NearestFilter;
    this.overlayTex.generateMipmaps = false;
    this.overlayTex.flipY = false;
    this.overlayTex.colorSpace = THREE.NoColorSpace;
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uWorld: { value: this.rt.texture },
        uOverlay: { value: this.overlayTex },
        uRes: { value: new THREE.Vector2(VIEW_W, VIEW_H) },
        uOut: { value: new THREE.Vector2(VIEW_W, VIEW_H) },
        uCrt: { value: 1 },
        uTime: { value: 0 },
        uBright: { value: 1 },
      },
      depthTest: false,
      depthWrite: false,
    });
    this.quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat));
    this.mall = new MallView(this.camera);
    this.room = new RoomView(this.camera);
    const bg = skyBackground();
    this.mall.scene.background = bg;
    this.room.scene.background = new THREE.Color(0, 0, 0);
    this.blank.background = new THREE.Color(0, 0, 0);
    this.resize();
  }

  resize(): void {
    const w = window.innerWidth, h = window.innerHeight;
    this.gl.setSize(w, h, false);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
  }

  /** Largest whole-number scale that fits the window. */
  scale(): number {
    return Math.max(1, Math.floor(Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H)));
  }

  project = (scene: 'mall' | 'store', x: number, y: number): { x: number; y: number } => {
    const p = scene === 'mall' ? mallPoint(x, y) : roomPoint(x, y, 0);
    return projectToView(this.camera, p);
  };

  render(g: GameState, t: number, gallery = false): void {
    const ctx = this.octx;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    let scene: THREE.Scene = this.blank;
    let bright = 1;

    if (gallery) {
      scene = this.blank;
    } else if (g.mode === 'splash') {
      O.drawSplashScreen(ctx, g);
    } else if (g.mode === 'title') {
      scene = this.mall.scene;
      this.mall.update(null, null, t, mallPoint(120 + ((t * 0.35) % 520), floorY(3) - 60));
      O.drawTitle(ctx, g, t);
    } else if (g.mode === 'levelclear') {
      scene = this.mall.scene;
      const c = g.clear!;
      if (c.phase === 'drive') this.mall.drawClearScene(c.t);
      else this.mall.update(g, g.level, t, mallPoint(WAGON.x + 100, floorY(PARKING) - 24));
      O.drawHUD(ctx, g, t);
      O.drawLevelClear(ctx, g, t);
    } else if (g.level) {
      const l = g.level;
      if (g.scene === 'store' && l.room) {
        scene = this.room.scene;
        this.room.update(g, l.room, t);
      } else {
        scene = this.mall.scene;
        this.mall.resetWagon();
        this.mall.update(g, l, t);
      }
      O.drawHUD(ctx, g, t);
      if (g.mode === 'play' && !g.overlay) {
        O.drawBubbles(ctx, g, this.project);
        if (g.scene === 'store') O.drawStoreStrip(ctx, g, t, this.project);
        O.drawKioskPanel(ctx, g, t);
        O.drawBanner(ctx, g, t);
        O.drawPhotoStrip(ctx, g, t);
        O.drawArrivalCard(ctx, g);
      }
      if (g.overlay === 'map') O.drawMap(ctx, g, t);
      if (g.overlay === 'pause') O.drawPause(ctx, t);
      if (g.mode === 'continue') O.drawContinue(ctx, g, t);
      if (g.mode === 'gameover') O.drawGameOver(ctx, g, t);
      if (g.fade) {
        const f = g.fade;
        const k = f.t < f.dur ? f.t / f.dur : 1 - (f.t - f.dur) / f.dur;
        bright = 1 - Math.round(Math.min(1, Math.max(0, k)) * 4) / 4;
      }
      if (g.fx.flash > 0) {
        ctx.fillStyle = '#fcfcfc';
        ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
      }
    }
    O.drawToast(ctx, this.toast);
    if (this.toast && --this.toast.t <= 0) this.toast = null;

    // 3D view -> render target
    this.gl.setRenderTarget(this.rt);
    this.gl.setViewport(0, 0, VIEW_W, VIEW_H);
    this.gl.render(scene, this.camera);
    this.gl.setRenderTarget(null);

    // composite to the screen, integer-scaled and letterboxed
    this.overlayTex.needsUpdate = true;
    const k = this.scale();
    const ow = VIEW_W * k, oh = VIEW_H * k;
    const W = window.innerWidth, H = window.innerHeight;
    const ox = Math.floor((W - ow) / 2), oy = Math.floor((H - oh) / 2);
    this.gl.setScissorTest(false);
    this.gl.setViewport(0, 0, W, H);
    this.gl.setClearColor(0x000000, 1);
    this.gl.clear(true, true, true);
    this.gl.setViewport(ox, oy, ow, oh);
    const u = this.mat.uniforms;
    u.uCrt.value = this.crt ? 1 : 0;
    u.uTime.value = t % 1000;
    u.uBright.value = bright;
    u.uOut.value.set(ow, oh);
    this.gl.autoClear = false;
    this.gl.render(this.quadScene, this.quadCam);
    this.gl.autoClear = true;
  }

  /** Expose the overlay context for the sprite gallery. */
  get overlay(): CanvasRenderingContext2D {
    return this.octx;
  }
}

function skyBackground(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 240;
  const ctx = c.getContext('2d')!;
  const cols = ['#000000', '#0000bc', '#000000'];
  for (let y = 0; y < 240; y++) {
    ctx.fillStyle = y < 80 ? cols[0] : y < 160 ? '#0000bc' : '#000000';
    if (y >= 60 && y < 80 && y % 2 === 0) ctx.fillStyle = '#0000bc';
    if (y >= 160 && y < 180 && y % 2 === 1) ctx.fillStyle = '#0000bc';
    ctx.fillRect(0, y, 16, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.NoColorSpace;
  return t;
}
