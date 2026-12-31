// The light of the Day | Night sweep (theme-show.ts): a burning edge that
// crosses the page, dusk colours going into the night and sunrise colours
// coming out of it, with stars or embers behind it. Drawn with WebGL on a
// canvas above the page. Without WebGL the sweep still runs, unlit.

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (lo: number, hi: number, v: number) => {
  const k = clamp((v - lo) / (hi - lo));
  return k * k * (3 - 2 * k);
};

/** The edge is an arc around a point off the screen, `r` away from it. */
export type Edge = { x: number; y: number; r: number };

/** The edge's ripple at an angle, in pixels. The shader has the same line. */
export const ripple = (a: number, t: number, seed: number) =>
  16 * Math.sin(15 * a + seed + t * 2.1) + 10 * Math.sin(37 * a - seed * 2 - t * 3) + 6 * Math.sin(83 * a + seed * 3 + t * 4.3);

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

// Distances are CSS pixels. `s` is the distance outside the edge. Compiled
// once per direction, with NIGHT 1 or 0, so a press only waits for its half.
const FRAG = `
precision highp float;
uniform sampler2D uNoise;
uniform vec2 uRes, uC;
uniform float uScale, uR, uT, uIn, uTail, uSeed;
vec3 col = vec3(0.);
float al = 0.;

void over(vec3 c, float a) { a = clamp(a, 0., 1.); col = mix(col, c, a); al = mix(al, 1., a); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float fbm(vec2 p) { return texture2D(uNoise, p / 16.).r; }
float ripple(float a) {
  return 16. * sin(15. * a + uSeed + uT * 2.1) + 10. * sin(37. * a - uSeed * 2. - uT * 3.) + 6. * sin(83. * a + uSeed * 3. + uT * 4.3);
}
// A point of light with four thin spikes.
float glint(vec2 v, float size, float arm) {
  float g = exp(-dot(v, v) / (size * size));
  vec2 q = abs(v);
  return g + .7 * (exp(-q.x / .8 - q.y / arm) + exp(-q.y / .8 - q.x / arm));
}
float stars(vec2 P, float cell, float keep, float size, float arm) {
  vec2 g = floor(P / cell), f = (fract(P / cell) - .5) * cell;
  float h = hash(g + uSeed);
  if (h > keep) return 0.;
  vec2 o = (vec2(hash(g + 17.1), hash(g + 41.7)) - .5) * cell * .5;
  float tw = .55 + .45 * sin(uT * (5. + 60. * h) + h * 400.);
  return tw * glint(f - o, size, arm);
}
float meteor(vec2 P, vec2 from, float start, float len) {
  float k = (uT - start) / .55;
  if (k < 0. || k > 1.) return 0.;
  vec2 dir = normalize(vec2(-1., .42));
  vec2 v = P - (from + dir * k * 720.);
  float along = dot(v, -dir), side = abs(dot(v, vec2(-dir.y, dir.x)));
  if (along < -6.) return 0.;
  float tail = clamp(1. - along / len, 0., 1.);
  return sin(k * 3.1416) * tail * tail * exp(-side / (.6 + 1.6 * tail));
}

void main() {
  vec2 P = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale;
  vec2 view = uRes / uScale;
  vec2 v = P - uC;
  float d = length(v), a = atan(v.y, v.x);
  vec2 n = v / max(d, .001);
  float s = d - uR - ripple(a);

  // Streamers: noise that is steady along each ray and drifts slowly.
  float warp = fbm(P * .006 + vec2(0., -uT * .5));
  float ray = smoothstep(.22, .8, fbm(n * 72. + warp * 1.6 - uSeed - uT * .3));
  float reach = clamp(length(view) * .3, 240., 470.);

  if (s > 0.) {
#if NIGHT
    // Dusk rides ahead of the edge, and the day dims a little under it.
    over(vec3(.10, .055, .20), .34 * uIn * exp(-s / (reach * 1.3)));
    float x = s / (reach * (.3 + 1.15 * ray));
    vec3 c = mix(vec3(1., .95, .80), vec3(1., .70, .26), smoothstep(0., .14, x));
    c = mix(c, vec3(.96, .33, .20), smoothstep(.12, .38, x));
    c = mix(c, vec3(.62, .17, .58), smoothstep(.34, .68, x));
    c = mix(c, vec3(.22, .13, .50), smoothstep(.62, 1., x));
    over(c, uIn * pow(clamp(1. - x, 0., 1.), 1.35));
#else
    // Sunrise over a dark page: light adds up.
    float x = s / (reach * 1.4 * (.3 + 1.1 * ray));
    vec3 c = mix(vec3(1., .93, .72), vec3(1., .64, .20), smoothstep(0., .22, x));
    c = mix(c, vec3(.93, .27, .22), smoothstep(.2, .55, x));
    c = mix(c, vec3(.30, .16, .52), smoothstep(.5, 1., x));
    over(c, uIn * .92 * pow(clamp(1. - x, 0., 1.), 1.6));
    col += uIn * vec3(.95, .50, .20) * .3 * exp(-s / reach);
#endif
  } else {
    float in_ = -s;
#if NIGHT
    col += uIn * vec3(.30, .46, 1.) * .75 * exp(-in_ / 80.);
    // Stars catch fire as the edge passes them.
    float st = stars(P, 46., .42, 1.05, 1.5) * .75 + stars(P + 31., 118., .5, 1.5, 7.) + stars(P + 77., 290., .55, 2.3, 24.) * 1.3;
    st *= 1. + 2.6 * exp(-in_ / 110.);
    st += 1.5 * meteor(P, view * vec2(.86, .10), .75, 260.) + 1.1 * meteor(P, view * vec2(.52, .04), 1.3, 190.);
    st *= uTail;
    col += mix(vec3(.70, .82, 1.), vec3(1., .90, .74), hash(floor(P / 118.))) * st;
    al = max(al, min(st, 1.) * .6);
    // A breath of aurora behind the edge.
    float au = fbm(vec2(P.x * .006 + warp * 1.4, P.y * .0016 - uT * .35));
    col += uTail * smoothstep(.45, .85, au) * exp(-in_ / 420.) * mix(vec3(.10, .55, .48), vec3(.34, .22, .78), warp) * .55;
#else
    over(vec3(1., .74, .30), .85 * uIn * exp(-in_ / 120.) * (.55 + .45 * ray));
    // Embers drift up from where it burned.
    vec2 Q = P + vec2(sin(uT * 1.4 + P.y * .01) * 8., uT * 46.);
    float em = stars(Q, 74., .4, 1.7, 4.) + stars(Q * 1.02 + 51., 190., .5, 2.6, 15.);
    over(mix(vec3(.93, .47, .06), vec3(1., .72, .16), hash(floor(Q / 74.))), em * uTail * (.55 + 1.6 * exp(-in_ / 200.)));
#endif
  }

  // The edge itself, white hot, with a little colour split on either side.
  float w = 3.6;
  over(vec3(1., .985, .94), uIn * exp(-abs(s) / w));
  col += uIn * (NIGHT == 1 ? .5 : .15) * vec3(exp(-abs(s - w * 2.4) / w), exp(-abs(s) / w) * .3, exp(-abs(s + w * 2.4) / w));

  gl_FragColor = vec4(col, al);
}`;

const UNIFORMS = ['uRes', 'uC', 'uScale', 'uR', 'uT', 'uIn', 'uTail', 'uSeed'] as const;
type Uniforms = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
type Program = { prog: WebGLProgram; u?: Uniforms; ok?: boolean };
type Stage = {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  parallel: { COMPLETION_STATUS_KHR: number } | null;
  programs: { night?: Program; day?: Program };
};

let stage: Stage | null | undefined; // undefined: not tried yet; null: no WebGL

/** Four octaves of value noise that tile, so the shader reads one texel
 *  where it would have to compute (and compile) all of them. */
function noiseTexture(size = 256, cells = 16): Uint8Array {
  const out = new Uint8Array(size * size);
  const sum = new Float32Array(size * size);
  for (let o = 0, amp = 0.5; o < 4; o++, amp /= 2) {
    const n = cells << o;
    const grid = Float32Array.from({ length: n * n }, () => Math.random());
    const step = n / size;
    for (let y = 0; y < size; y++) {
      const gy = Math.floor(y * step);
      const fy = smooth(0, 1, y * step - gy);
      const r0 = gy * n;
      const r1 = ((gy + 1) % n) * n;
      for (let x = 0; x < size; x++) {
        const gx = Math.floor(x * step);
        const fx = smooth(0, 1, x * step - gx);
        const g1 = (gx + 1) % n;
        const top = mix(grid[r0 + gx]!, grid[r0 + g1]!, fx);
        const bottom = mix(grid[r1 + gx]!, grid[r1 + g1]!, fx);
        sum[y * size + x]! += amp * mix(top, bottom, fy);
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = sum[i]! * 255;
  return out;
}

function openStage(): Stage | null {
  if (stage !== undefined) return stage;
  stage = null;
  const canvas = document.createElement('canvas');
  canvas.className = 'theme-fx';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, noiseTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  canvas.addEventListener('webglcontextlost', () => {
    canvas.remove();
    stage = undefined;
  });
  stage = { canvas, gl, parallel: gl.getExtension('KHR_parallel_shader_compile'), programs: {} };
  return stage;
}

/** Start compiling one direction's shader. Returns at once: nothing here
 *  waits for the compiler. Called when a press looks likely. */
export function warmLight(night: boolean): void {
  const s = openStage();
  const key = night ? 'night' : 'day';
  if (!s || s.programs[key]) return;
  const { gl } = s;
  const prog = gl.createProgram();
  const sources = [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, `#define NIGHT ${night ? 1 : 0}\n${FRAG}`],
  ] as const;
  for (const [type, src] of sources) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.bindAttribLocation(prog, 0, 'p');
  gl.linkProgram(prog);
  s.programs[key] = { prog };
}

/** Resolves when the shader is ready, or after `limit` ms without it. */
export async function lightReady(night: boolean, limit = 900): Promise<void> {
  warmLight(night);
  const program = stage?.programs[night ? 'night' : 'day'];
  if (!stage?.parallel || !program) return;
  const { gl, parallel } = stage;
  const start = performance.now();
  while (!gl.getProgramParameter(program.prog, parallel.COMPLETION_STATUS_KHR)) {
    if (performance.now() - start > limit) return;
    await new Promise((r) => setTimeout(r, 10));
  }
}

/** The compiled shader, or null if it failed or isn't ready yet. */
function useProgram(night: boolean): Uniforms | null {
  const program = stage?.programs[night ? 'night' : 'day'];
  if (!stage || !program) return null;
  const { gl, parallel } = stage;
  if (program.ok === undefined) {
    if (parallel && !gl.getProgramParameter(program.prog, parallel.COMPLETION_STATUS_KHR)) return null;
    program.ok = Boolean(gl.getProgramParameter(program.prog, gl.LINK_STATUS));
    if (program.ok) {
      program.u = {} as Uniforms;
      for (const name of UNIFORMS) program.u[name] = gl.getUniformLocation(program.prog, name);
    }
  }
  if (!program.ok) return null;
  gl.useProgram(program.prog);
  return program.u!;
}

const TAIL = { night: 1900, day: 1000 }; // stars, or embers, linger this long
let run = 0; // a newer light stops the one before it

export class Light {
  private readonly id = ++run;
  private readonly w = window.innerWidth;
  private readonly h = window.innerHeight;
  private quality = 1;
  private lit = false;

  private constructor(
    private readonly stage: Stage,
    private readonly u: Uniforms,
    private readonly night: boolean,
    private readonly seed: number,
  ) {}

  /** Null without WebGL. Also puts out any light still burning. */
  static make(night: boolean, seed: number): Light | null {
    const u = useProgram(night);
    if (!u) run++;
    return u ? new Light(stage!, u, night, seed) : null;
  }

  mount(): void {
    this.resize();
    document.body.append(this.stage.canvas);
  }

  /** For a sweep that was cut short before it could light up. */
  drop(): void {
    if (this.id === run && !this.lit) this.stage.canvas.remove();
  }

  /** Follow the sweep's clock, then linger. */
  burn(sweep: Animation, length: number, edge: (ms: number) => Edge): void {
    this.lit = true;
    const { canvas } = this.stage;
    const end = length + (this.night ? TAIL.night : TAIL.day);
    let after = 0;
    let last = 0;
    let slow = 0;
    const frame = (now: number) => {
      if (this.id !== run) return;
      let ms = Number(sweep.currentTime ?? length);
      if (ms >= length) {
        after ||= now;
        ms = length + now - after;
      }
      if (ms >= end || !canvas.isConnected) {
        canvas.remove();
        warmLight(!this.night); // the next press goes the other way
        return;
      }
      // A slow GPU gets a coarser picture rather than a choppy one.
      slow = last && now - last > 26 ? slow + 1 : 0;
      last = now;
      if (slow >= 3 && this.quality > 0.5) {
        this.quality *= 0.7;
        slow = 0;
        this.resize();
      }
      this.draw(edge(ms), ms, 1 - smooth(length * 0.9, end, ms));
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  private resize(): void {
    const { canvas, gl } = this.stage;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2.6e6 / (this.w * this.h))) * this.quality;
    canvas.width = Math.round(document.documentElement.clientWidth * scale);
    canvas.height = Math.round(this.h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  private draw(e: Edge, ms: number, tail: number): void {
    const { canvas, gl } = this.stage;
    const u = this.u;
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform2f(u.uC, e.x, e.y);
    gl.uniform1f(u.uScale, canvas.height / this.h);
    gl.uniform1f(u.uR, e.r);
    gl.uniform1f(u.uT, ms / 1000);
    gl.uniform1f(u.uIn, smooth(0, 220, ms));
    gl.uniform1f(u.uTail, tail);
    gl.uniform1f(u.uSeed, this.seed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
