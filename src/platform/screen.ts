import { PALETTE } from '../core/palette';
import type { Surface } from '../core/surface';

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = vec2(p.x, -p.y) * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

/** Texel centres only: with a whole-number scale this is exact nearest-neighbour. */
const PLAIN = `
precision mediump float;
uniform sampler2D tex;
varying vec2 uv;
void main() { gl_FragColor = vec4(texture2D(tex, (floor(uv * vec2(256.0, 240.0)) + 0.5) / vec2(256.0, 240.0)).rgb, 1.0); }`;

/**
 * Arcade monitor. The barrel warp keeps the middle of every edge in place and only pulls the corners in, so
 * nothing is cropped except the rounded corners a tube would hide anyway.
 */
const CRT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tex;
uniform float scale;
uniform float time;
varying vec2 uv;
const vec2 SIZE = vec2(256.0, 240.0);
vec3 texel(vec2 p) {
  // Hard-edged pixels with one output pixel of smoothing, so the curve does not shimmer.
  vec2 i = floor(p - 0.5);
  vec2 f = clamp((p - 0.5 - i - 0.5) * scale + 0.5, 0.0, 1.0);
  return texture2D(tex, (i + 0.5 + f) / SIZE).rgb;
}
void main() {
  vec2 c = uv * 2.0 - 1.0;
  c *= 1.0 + c.yx * c.yx * vec2(0.022, 0.032);
  vec2 q = c * 0.5 + 0.5;
  vec2 p = q * SIZE;
  vec3 col = texel(p);
  vec3 glow = texture2D(tex, (p + vec2(1.4, 0.0)) / SIZE).rgb + texture2D(tex, (p - vec2(1.4, 0.0)) / SIZE).rgb
            + texture2D(tex, (p + vec2(0.0, 1.4)) / SIZE).rgb + texture2D(tex, (p - vec2(0.0, 1.4)) / SIZE).rgb;
  col += glow * 0.055;
  float beam = 0.5 + 0.5 * cos((fract(p.y) - 0.5) * 6.28318);
  float lum = dot(col, vec3(0.3, 0.59, 0.11));
  col *= mix(mix(0.5, 0.74, lum), 1.12, beam);
  float m = mod(gl_FragCoord.x, 3.0);
  col *= m < 1.0 ? vec3(1.06, 0.95, 0.95) : m < 2.0 ? vec3(0.95, 1.06, 0.95) : vec3(0.95, 0.95, 1.06);
  col *= 1.0 - 0.26 * pow(dot(c, c) * 0.5, 1.6);
  float n = fract(sin(dot(gl_FragCoord.xy + mod(time, 61.0) * 17.0, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) * 0.045;
  vec2 edge = smoothstep(vec2(0.0), vec2(1.5) / (SIZE * scale), 1.0 - abs(c));
  gl_FragColor = vec4(col * 1.06 * edge.x * edge.y, 1.0);
}`;

interface Program { id: WebGLProgram; scale: WebGLUniformLocation | null; time: WebGLUniformLocation | null }

/** Largest whole-number scale that fits; never below 1. */
export const fitScale = (w: number, h: number): number => Math.max(1, Math.floor(Math.min(w / 256, h / 240)));

export class Screen {
  crt = true;
  private gl: WebGLRenderingContext;
  private plain!: Program;
  private tube: Program | null = null;
  private rgba = new Uint8Array(256 * 240 * 4);
  private lut = new Uint32Array(PALETTE.length);
  private scale = 1;
  private lost = false;
  private size = '';

  /** Throws when WebGL is not available. */
  constructor(private readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL is not available');
    this.gl = gl;
    const out = new Uint8Array(this.lut.buffer);
    PALETTE.forEach((c, i) => out.set([c >> 16, (c >> 8) & 255, c & 255, 255], i * 4));
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.lost = true;
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.lost = false;
      this.setup();
    });
    this.setup();
  }
  private setup(): void {
    const { gl } = this;
    this.plain = this.program(PLAIN);
    try {
      this.tube = this.program(CRT);
    } catch (e) {
      // A driver that rejects the effect still gets a perfect plain picture.
      console.warn('CRT effect unavailable', e);
      this.tube = null;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 240, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.rgba);
  }
  private program(frag: string): Program {
    const { gl } = this;
    const id = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader error');
      gl.attachShader(id, s);
    }
    gl.bindAttribLocation(id, 0, 'p');
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(id) ?? 'link error');
    return { id, scale: gl.getUniformLocation(id, 'scale'), time: gl.getUniformLocation(id, 'time') };
  }
  /** Follows the window and the display's pixel ratio; works in device pixels so nothing is resampled. */
  private fit(): void {
    const dpr = window.devicePixelRatio || 1;
    const key = window.innerWidth + 'x' + window.innerHeight + '@' + dpr;
    if (key === this.size) return;
    this.size = key;
    const [W, H] = [Math.floor(window.innerWidth * dpr), Math.floor(window.innerHeight * dpr)];
    this.scale = fitScale(W, H);
    this.canvas.width = 256 * this.scale;
    this.canvas.height = 240 * this.scale;
    const st = this.canvas.style;
    st.width = this.canvas.width / dpr + 'px';
    st.height = this.canvas.height / dpr + 'px';
    st.left = Math.floor(Math.max(0, W - this.canvas.width) / 2) / dpr + 'px';
    st.top = Math.floor(Math.max(0, H - this.canvas.height) / 2) / dpr + 'px';
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
  present(s: Surface, time: number): void {
    if (this.lost) return;
    this.fit();
    const { gl } = this;
    const px = new Uint32Array(this.rgba.buffer);
    for (let i = 0; i < px.length; i++) px[i] = this.lut[s.pix[i]!]!;
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 240, gl.RGBA, gl.UNSIGNED_BYTE, this.rgba);
    const p = this.crt && this.tube ? this.tube : this.plain;
    gl.useProgram(p.id);
    if (p.scale) gl.uniform1f(p.scale, this.scale);
    if (p.time) gl.uniform1f(p.time, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
