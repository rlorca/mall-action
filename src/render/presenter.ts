/**
 * Puts the 256x240 frame on screen: largest whole-number scale, nearest-neighbour,
 * black letterbox, and an optional arcade-monitor (CRT) effect in a shader.
 */
const VERTEX = `
attribute vec2 pos;
varying vec2 uv;
void main() {
  uv = vec2(pos.x * 0.5 + 0.5, 0.5 - pos.y * 0.5);
  gl_Position = vec4(pos, 0.0, 1.0);
}`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D tex;
uniform float crt;
uniform float time;
uniform float scale;
varying vec2 uv;
const vec2 SRC = vec2(256.0, 240.0);

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 p = uv;
  if (crt > 0.5) {
    // Gentle barrel curve: the whole picture stays on screen.
    vec2 c = p * 2.0 - 1.0;
    c *= 1.0 + vec2(c.y * c.y * 0.022, c.x * c.x * 0.032);
    p = c * 0.5 + 0.5;
    if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }
  }
  vec3 col = texture2D(tex, (floor(p * SRC) + 0.5) / SRC).rgb;
  if (crt > 0.5) {
    if (scale >= 2.0) {
      float row = fract(p.y * SRC.y);
      col *= mix(0.62, 1.12, sin(row * 3.14159265));
      // A faint phosphor mask.
      float m = mod(gl_FragCoord.x, 3.0);
      col *= m < 1.0 ? vec3(1.08, 0.95, 0.95) : m < 2.0 ? vec3(0.95, 1.08, 0.95) : vec3(0.95, 0.95, 1.08);
    }
    vec2 v = p * (1.0 - p.yx);
    col *= clamp(pow(v.x * v.y * 18.0, 0.18), 0.0, 1.0);
    col += (hash(gl_FragCoord.xy + fract(time) * 100.0) - 0.5) * 0.05;
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export class Presenter {
  private gl!: WebGLRenderingContext;
  private uCrt!: WebGLUniformLocation;
  private uTime!: WebGLUniformLocation;
  private uScale!: WebGLUniformLocation;
  scale = 1;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    this.setup();
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => this.setup());
    this.resize();
  }

  private setup(): void {
    const gl = this.gl;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        throw new Error('shader: ' + gl.getShaderInfoLog(shader));
      }
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error('link: ' + gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'pos');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.uCrt = gl.getUniformLocation(program, 'crt')!;
    this.uTime = gl.getUniformLocation(program, 'time')!;
    this.uScale = gl.getUniformLocation(program, 'scale')!;
  }

  /** Fit the window at a whole number of device pixels per game pixel. */
  resize(): void {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth * dpr;
    const height = window.innerHeight * dpr;
    this.scale = Math.max(1, Math.floor(Math.min(width / 256, height / 240) + 1e-6));
    const w = 256 * this.scale;
    const h = 240 * this.scale;
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
    this.canvas.style.width = w / dpr + 'px';
    this.canvas.style.height = h / dpr + 'px';
    this.canvas.style.left = Math.max(0, Math.floor((width - w) / 2)) / dpr + 'px';
    this.canvas.style.top = Math.max(0, Math.floor((height - h) / 2)) / dpr + 'px';
    this.gl.viewport(0, 0, w, h);
  }

  draw(frame: HTMLCanvasElement, crt: boolean, timeMs: number): void {
    const gl = this.gl;
    if (gl.isContextLost()) return;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, frame);
    gl.uniform1f(this.uCrt, crt ? 1 : 0);
    gl.uniform1f(this.uTime, (timeMs / 1000) % 97);
    gl.uniform1f(this.uScale, this.scale);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
}
